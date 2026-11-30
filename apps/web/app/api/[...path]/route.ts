import { NextRequest, NextResponse } from 'next/server';

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!['auth', 'admin', 'products', 'inquiries', 'site-content', 'health'].includes(path[0]) || path.some(part => !/^[a-zA-Z0-9-]+$/.test(part))) return NextResponse.json({ message: 'Not found' }, { status: 404 });
  const headers = new Headers();
  for (const name of ['content-type', 'origin']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const token = request.cookies.get('ocean_session')?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) headers.set('cookie', `ocean_session=${token}`);
  try {
    const upstream = await fetch(`${process.env.API_URL || 'http://127.0.0.1:3001'}/api/${path.join('/')}${request.nextUrl.search}`, {
      method: request.method, headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text(),
      cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15000),
    });
    const response = new NextResponse(await upstream.text(), { status: upstream.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    for (const cookie of upstream.headers.getSetCookie()) response.headers.append('Set-Cookie', cookie);
    return response;
  } catch {
    return NextResponse.json({ message: 'The workspace service is unavailable. Please try again shortly.' }, { status: 503 });
  }
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as DELETE };
