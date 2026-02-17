import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/postDiningArea`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    const text = await response.text();
    const data = text ? JSON.parse(text) : { status: 'ok' };

    return NextResponse.json(data, { status: response.status });
  } catch (err) {
    console.error('API route error:', err);
    return NextResponse.json(
      { status: 'error', message: 'Proxy failed' },
      { status: 500 }
    );
  }
}
