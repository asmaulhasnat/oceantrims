import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const apiDir = fileURLToPath(new URL('../apps/api/', import.meta.url));
const webDir = fileURLToPath(new URL('../apps/web/', import.meta.url));
const apiRequire = createRequire(new URL('../apps/api/package.json', import.meta.url));
const webRequire = createRequire(new URL('../apps/web/package.json', import.meta.url));
const children = new Set();
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => {
    for (const child of children) child.kill('SIGKILL');
  }, 10_000).unref();
}

process.on('SIGTERM', () => stop(0));
process.on('SIGINT', () => stop(0));

function launch(name, args, cwd, env = {}) {
  console.log(`Starting ${name}...`);
  const child = spawn(process.execPath, args, {
    cwd, env: { ...process.env, ...env }, stdio: 'inherit',
  });
  children.add(child);
  child.on('exit', () => children.delete(child));
  child.on('error', error => {
    children.delete(child);
    console.error(`${name} failed:`, error.message);
    stop(1);
  });
  return child;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to your PostgreSQL connection URL.');
  const origin = new URL(process.env.APP_ORIGIN || '');
  if (origin.protocol !== 'https:' || origin.origin !== process.env.APP_ORIGIN) {
    throw new Error('Set APP_ORIGIN to the exact HTTPS website origin, e.g. https://oceantrims.com (no trailing slash).');
  }
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535 || port === 3001) {
    throw new Error('PORT must be a valid website port different from the internal API port 3001.');
  }

  const migration = launch('database migrations', [apiRequire.resolve('prisma/build/index.js'), 'migrate', 'deploy'], apiDir);
  const result = await new Promise(resolve => {
    migration.once('exit', (code, signal) => resolve({ code, signal }));
    migration.once('error', () => resolve({ code: 1 }));
  });
  if (stopping) return;
  if (result.code !== 0) throw new Error('Database migrations failed; servers were not started.');

  const api = launch('API', ['apps/api/dist/main.js'], root, { PORT: '3001', NODE_ENV: 'production' });
  const web = launch('website', [webRequire.resolve('next/dist/bin/next'), 'start', '--hostname', '0.0.0.0', '--port', String(port)], webDir, {
    NODE_ENV: 'production', API_URL: 'http://127.0.0.1:3001',
  });
  for (const [name, child] of [['API', api], ['website', web]]) {
    child.once('exit', (code, signal) => {
      if (!stopping) {
        console.error(`${name} exited (${signal || code}); stopping the container.`);
        stop(code || 1);
      }
    });
  }
}

main().catch(error => {
  console.error(error.message);
  stop(1);
});
