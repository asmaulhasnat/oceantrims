import fs from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const imageRoot = path.resolve(process.cwd(), 'public', 'images');
const allowedFolders = new Set(['products', 'site']);
const contentTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

async function respond(pathSegments: string[]) {
  if (pathSegments.length < 2 || !allowedFolders.has(pathSegments[0])) {
    return new Response('Image not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  const filePath = path.resolve(imageRoot, ...pathSegments);
  if (!filePath.startsWith(`${imageRoot}${path.sep}`)) {
    return new Response('Image not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  try {
    const extension = path.extname(filePath).toLowerCase();
    const contentType = contentTypes[extension];
    if (!contentType) return new Response('Image not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

    const image = await fs.readFile(filePath);
    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(image.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return new Response('Image not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }
    throw error;
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: pathSegments } = await params;
  return respond(pathSegments);
}
