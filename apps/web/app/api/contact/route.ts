import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Please provide your name, email address, and project details.' },
        { status: 400 },
      );
    }

    const reference = `OT-${Date.now().toString(36).toUpperCase()}`;
    console.info('[Ocean Trims Inquiry]', {
      reference,
      name,
      company: body.company || '',
      email,
      phone: body.phone || '',
      topic: body.topic || 'General Inquiry',
      categories: body.categories || [],
    });

    return NextResponse.json({ ok: true, reference });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
