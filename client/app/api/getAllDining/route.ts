import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/getAllDiningArea`
  );

  const data = await response.json();
  return NextResponse.json(data);
}