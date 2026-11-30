import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const response = await fetch(`${process.env.API_URL || 'http://127.0.0.1:3001'}/api/health`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    return NextResponse.json({ status: response.ok ? 'ok' : 'unavailable' }, { status: response.ok ? 200 : 503 });
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503 });
  }
}
