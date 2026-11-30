const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { readFile, readdir } = require('node:fs/promises');
const path = require('node:path');
const net = require('node:net');
const { Client } = require('pg');
require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { hashPassword, verifyPassword } = require('../dist/auth/password');

const schema = `test_${randomUUID().replaceAll('-', '')}`;
const origin = 'http://localhost:3000';
let client, prisma, server, base, adminCookie, superCookie, testDatabaseUrl;
let output = '';

async function request(endpoint, { method = 'GET', cookie, body, requestOrigin = origin } = {}) {
  const response = await fetch(`${base}/${endpoint}`, {
    method, headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}), ...(requestOrigin ? { Origin: requestOrigin } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json(), cookie: response.headers.get('set-cookie') };
}

async function login(email, password = 'test-password-123') {
  const result = await request('auth/login', { method: 'POST', body: { email, password } });
  assert.equal(result.status, 200, JSON.stringify(result.body));
  return result.cookie.split(';')[0];
}

before(async () => {
  assert.ok(process.env.DATABASE_URL, 'Configure apps/api/.env before running database integration tests');
  client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query(`CREATE SCHEMA "${schema}"`);
  await client.query(`SET search_path TO "${schema}"`);
  for (const migration of (await readdir('prisma/migrations')).filter(name => /^\d+_/.test(name)).sort()) {
    await client.query(await readFile(path.resolve('prisma/migrations', migration, 'migration.sql'), 'utf8'));
  }
  const url = new URL(process.env.DATABASE_URL); url.searchParams.set('schema', schema);
  testDatabaseUrl = url.toString();
  prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.toString() }, { schema }) });
  const passwordHash = await hashPassword('test-password-123');
  await prisma.user.createMany({ data: [
    { name: 'Test Super Admin', email: 'super@example.test', role: 'SUPER_ADMIN', passwordHash },
    { name: 'Test Admin', email: 'admin@example.test', role: 'ADMIN', passwordHash },
  ] });
  const listener = net.createServer();
  const port = await new Promise(resolve => listener.listen(0, '127.0.0.1', () => { const port = listener.address().port; listener.close(() => resolve(port)); }));
  base = `http://127.0.0.1:${port}/api`;
  server = spawn(process.execPath, ['dist/main.js'], { env: { ...process.env, DATABASE_URL: url.toString(), PORT: String(port), NODE_ENV: 'test', APP_ORIGIN: origin, NEXT_PUBLIC_BASE_PATH: '/oceantrims' }, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', data => { output += data; }); server.stderr.on('data', data => { output += data; });
  let ready = false;
  for (let i = 0; i < 80; i++) { try { ready = (await request('health')).status === 200; if (ready) break; } catch {} await new Promise(resolve => setTimeout(resolve, 100)); }
  assert.ok(ready, output);
  adminCookie = await login('admin@example.test'); superCookie = await login('super@example.test');
}, { timeout: 30000 });

after(async () => {
  if (server && server.exitCode === null) { const closed = new Promise(resolve => server.once('exit', resolve)); server.kill(); await closed; }
  if (prisma) await prisma.$disconnect();
  if (client) { if (/^test_[a-f0-9]{32}$/.test(schema)) await client.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`); await client.end(); }
});

test('passwords are salted scrypt hashes and reject incorrect passwords', async () => {
  const first = await hashPassword('12345678'); const second = await hashPassword('12345678');
  assert.notEqual(first, second); assert.ok(await verifyPassword('12345678', first)); assert.equal(await verifyPassword('incorrect', first), false); assert.equal(await verifyPassword('12345678', 'malformed'), false);
});

test('sessions use HttpOnly cookies, store only hashes, and enforce authentication and roles', async () => {
  assert.equal((await request('admin/products')).status, 401);
  assert.equal((await request('admin/users', { cookie: adminCookie })).status, 403);
  const me = await request('auth/me', { cookie: adminCookie });
  assert.equal(me.status, 200); assert.equal(me.body.role, 'ADMIN'); assert.equal(me.body.passwordHash, undefined);
  const loginResult = await request('auth/login', { method: 'POST', body: { email: ' ADMIN@example.test ', password: 'test-password-123' } });
  assert.equal(loginResult.status, 200); assert.match(loginResult.cookie, /HttpOnly/i); assert.match(loginResult.cookie, /SameSite=Lax/i);
  const session = await prisma.session.findFirst();
  assert.equal(session.tokenHash.length, 64); assert.notEqual(session.tokenHash, adminCookie.split('=')[1]);
  const wrong = await request('auth/login', { method: 'POST', body: { email: 'admin@example.test', password: 'wrong' } });
  const missing = await request('auth/login', { method: 'POST', body: { email: 'absent@example.test', password: 'wrong' } });
  assert.equal(wrong.status, 401); assert.equal(missing.body.message, wrong.body.message);
});

test('cross-origin and missing-origin mutations are rejected before authentication', async () => {
  for (const requestOrigin of ['https://evil.example', null]) {
    assert.equal((await request('auth/login', { method: 'POST', requestOrigin, body: { email: 'admin@example.test', password: 'test-password-123' } })).status, 403);
  }
});

test('admin product CRUD validates input, keeps drafts private, and records activity', async () => {
  const body = { name: 'Test woven label', slug: 'test-woven-label', description: 'A cotton label for integration testing.', category: 'Labels', material: 'Cotton', published: false, kind: 'LABEL', productType: 'WOVEN' };
  const draft = await request('admin/products', { method: 'POST', cookie: adminCookie, body });
  assert.equal(draft.status, 201); assert.equal((await request('products')).body.length, 0);
  assert.equal(draft.body.code, 'LABL+WOVEN+0001');
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body })).status, 409);
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'INVALID SLUG' } })).status, 400);
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'another', injected: true } })).status, 400);
  assert.equal((await request(`admin/products/${draft.body.id}`, { method: 'PUT', cookie: adminCookie, body: { ...body, published: true } })).status, 200);
  const published = await request('products'); assert.equal(published.body.length, 1); assert.equal(published.body[0].material, 'Cotton');
  assert.equal((await request(`admin/products/${draft.body.id}`, { method: 'DELETE', cookie: adminCookie })).status, 200);
  assert.equal((await request('products')).body.length, 0);
  assert.equal(await prisma.auditLog.count({ where: { targetId: draft.body.id } }), 3);
});

test('product codes are unique under concurrency, type-specific, immutable, and never reused', async () => {
  const body = { name: 'Test button', slug: 'code-test', description: 'A product for testing code allocation.', kind: 'BUTTON', productType: 'FOURHOLE', published: false };
  const results = await Promise.all(Array.from({ length: 8 }, (_, i) => request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: `code-test-${i}` } })));
  for (const result of results) assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.deepEqual(results.map(result => result.body.code).sort(), Array.from({ length: 8 }, (_, i) => `BUTTFOURHOLE${String(i + 1).padStart(4, '0')}`));
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'code-test-0' } })).status, 409);
  const first = results[0].body;
  assert.equal((await request(`admin/products/${first.id}`, { method: 'PUT', cookie: adminCookie, body: { ...body, slug: first.slug, productType: 'SHANK' } })).status, 400);
  assert.equal((await request(`admin/products/${first.id}`, { method: 'PUT', cookie: adminCookie, body: { ...body, slug: first.slug, name: 'Renamed test button' } })).body.code, first.code);
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'fake-code', code: 'BUTTFOURHOLE0001' } })).status, 400);
  await request(`admin/products/${first.id}`, { method: 'DELETE', cookie: adminCookie });
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'code-test-next' } })).body.code, 'BUTTFOURHOLE0009');
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'code-test-shank', productType: 'shank' } })).body.code, 'BUTTSHANK0001');
  assert.equal((await request('admin/products', { method: 'POST', cookie: adminCookie, body: { ...body, slug: 'code-test-zip', kind: 'ZIPPER', productType: 'METAL' } })).body.code, 'ZIPMETAL0001');
});

test('sample seeding is repeatable, clearly marked and preserves existing catalogue edits', async () => {
  const runSeed = () => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['dist/seed-products.js'], { env: { ...process.env, DATABASE_URL: testDatabaseUrl }, stdio: ['ignore', 'pipe', 'pipe'] });
    let errors = ''; child.stderr.on('data', data => { errors += data; });
    child.once('exit', code => code === 0 ? resolve() : reject(new Error(errors)));
  });
  await runSeed();
  const sample = await prisma.product.findUnique({ where: { slug: 'sample-navy-four-hole-button' } });
  assert.ok(sample.isSample); assert.match(sample.code, /^BUTTFOURHOLE\d{4,}$/);
  await prisma.product.update({ where: { id: sample.id }, data: { name: 'Owner edited sample name' } });
  const before = await prisma.product.count();
  await runSeed();
  assert.equal(await prisma.product.count(), before);
  assert.equal(await prisma.product.count({ where: { isSample: true } }), 12);
  assert.equal((await prisma.product.findUnique({ where: { id: sample.id } })).name, 'Owner edited sample name');
  const published = (await request('products')).body;
  assert.ok(published.every(product => product.code && product.isSample));
});

test('only super admins manage staff; deactivation and role changes revoke sessions', async () => {
  const body = { name: 'Test Staff', email: 'staff@example.test', password: '12345678', role: 'ADMIN' };
  assert.equal((await request('admin/users', { method: 'POST', cookie: adminCookie, body })).status, 403);
  const staff = await request('admin/users', { method: 'POST', cookie: superCookie, body });
  assert.equal(staff.status, 201); assert.equal(staff.body.passwordHash, undefined);
  const cookie = await login('staff@example.test', '12345678');
  assert.equal((await request(`admin/users/${staff.body.id}`, { method: 'PUT', cookie: superCookie, body: { role: 'ADMIN', isActive: false } })).status, 200);
  assert.equal((await request('auth/me', { cookie })).status, 401);
  assert.equal((await request('auth/login', { method: 'POST', body: { email: body.email, password: body.password } })).status, 401);
  const self = (await request('auth/me', { cookie: superCookie })).body;
  assert.equal((await request(`admin/users/${self.id}`, { method: 'PUT', cookie: superCookie, body: { role: 'ADMIN', isActive: false } })).status, 400);
  assert.equal((await request(`admin/users/${staff.body.id}`, { method: 'PUT', cookie: superCookie, body: { role: 'SUPER_ADMIN', isActive: true } })).status, 200);
  const promoted = await login('staff@example.test', '12345678');
  assert.equal((await request('admin/users', { cookie: promoted })).status, 200);
  assert.equal((await request(`admin/users/${staff.body.id}`, { method: 'DELETE', cookie: adminCookie })).status, 403);
  assert.equal((await request(`admin/users/${self.id}`, { method: 'DELETE', cookie: superCookie })).status, 400);
  assert.equal((await request(`admin/users/${staff.body.id}`, { method: 'DELETE', cookie: superCookie })).status, 200);
  assert.equal((await request('auth/me', { cookie: promoted })).status, 401);
});

test('changing passwords invalidates all existing sessions and logout revokes the token', async () => {
  const changed = await request('auth/password', { method: 'POST', cookie: adminCookie, body: { currentPassword: 'test-password-123', newPassword: 'new-password-123' } });
  assert.equal(changed.status, 200); assert.equal((await request('auth/me', { cookie: adminCookie })).status, 401);
  const newCookie = await login('admin@example.test', 'new-password-123');
  assert.equal((await request('auth/logout', { method: 'POST', cookie: newCookie })).status, 200);
  assert.equal((await request('auth/me', { cookie: newCookie })).status, 401);
});

test('subpath deployment supports database health, scoped login and persisted inquiries', async () => {
  assert.equal((await request('health')).status, 200);
  const signedIn = await request('auth/login', { method: 'POST', body: { email: 'super@example.test', password: 'test-password-123' } });
  assert.equal(signedIn.status, 200);
  assert.match(signedIn.cookie, /Path=\/oceantrims(?:;|$)/);
  const inquiry = await request('inquiries', { method: 'POST', body: { name: 'Deployment Test', email: 'visitor@example.test', message: 'Please send details about your apparel accessories.' } });
  assert.equal(inquiry.status, 201, JSON.stringify(inquiry.body));
  assert.equal(inquiry.body.ok, true);
  assert.ok(await prisma.contactInquiry.findUnique({ where: { id: inquiry.body.id } }));
  assert.equal(await prisma.siteSetting.count(), 0);

 });

test('expired sessions fail closed and repeated login attempts are rate limited', async () => {
  const superUser = await prisma.user.findUnique({ where: { email: 'super@example.test' } });
  await prisma.session.updateMany({ where: { userId: superUser.id }, data: { expiresAt: new Date(0) } });
  assert.equal((await request('auth/me', { cookie: superCookie })).status, 401);
  let result;
  for (let i = 0; i < 11; i++) { result = await request('auth/login', { method: 'POST', body: { email: 'missing@example.test', password: 'wrong' } }); if (result.status === 429) break; }
  assert.equal(result.status, 429);
});



