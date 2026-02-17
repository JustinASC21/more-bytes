import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    // Get the token from cookies
    const cookie = request.headers.get('cookie') || '';

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/me`,
      {
        method: 'GET',
        headers: {
          'Cookie': cookie,
        },
      }
    );

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (err) {
    console.error('Get user API route error:', err);
    return NextResponse.json(
      { status: 'error', message: 'Failed to get user' },
      { status: 500 }
    );
  }
}
