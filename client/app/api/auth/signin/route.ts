import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/signin`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    // Forward the Set-Cookie header if present
    const setCookie = response.headers.get('set-cookie');
    const headers: HeadersInit = {};
    if (setCookie) {
      headers['Set-Cookie'] = setCookie;
    }

    return NextResponse.json(data, { 
      status: response.status,
      headers 
    });
  } catch (err) {
    console.error('Signin API route error:', err);
    return NextResponse.json(
      { status: 'error', message: 'Signin failed' },
      { status: 500 }
    );
  }
}
