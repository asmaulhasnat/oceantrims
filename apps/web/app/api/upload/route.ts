import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);

export async function POST(request: Request) {
  // Verify the caller has an active staff session via the backend API.
  const cookie = request.headers.get('cookie') || '';
  const apiUrl = process.env.API_URL || 'http://127.0.0.1:3001';
  const me = await fetch(`${apiUrl}/api/auth/me`, { headers: { cookie }, cache: 'no-store' });
  if (!me.ok) return NextResponse.json({ message: 'Please sign in to upload images' }, { status: 401 });

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ message: 'Image file is required' }, { status: 400 });
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ message: 'Image must be under 5 MB' }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase() || '.jpg';
  if (!ALLOWED_EXT.has(ext)) {
    return NextResponse.json({ message: 'Supported formats: JPG, PNG, WebP, SVG' }, { status: 400 });
  }

  const base = path.basename(file.name, path.extname(file.name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'product';
  const rawFolder = String(form.get('folder') || 'products').toLowerCase();
  const folder = rawFolder === 'site' ? 'site' : 'products';
  const filename = `${base}-${Date.now().toString(36)}${ext}`;
  const outDir = path.join(process.cwd(), 'public', 'images', folder);
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ imageUrl: `/images/${folder}/${filename}` });
}
