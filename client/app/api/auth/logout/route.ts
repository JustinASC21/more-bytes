import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    // Get the token from cookies
    const cookie = request.headers.get('cookie') || '';

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/logout`,
      {
        method: 'POST',
        headers: {
          'Cookie': cookie,
        },
      }
    );

    const data = await response.json();

    // Clear the cookie
    const headers: HeadersInit = {
      'Set-Cookie': 'token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT'
    };

    return NextResponse.json(data, { 
      status: response.status,
      headers 
    });
  } catch (err) {
    console.error('Logout API route error:', err);
    return NextResponse.json(
      { status: 'error', message: 'Logout failed' },
      { status: 500 }
    );
  }
}
