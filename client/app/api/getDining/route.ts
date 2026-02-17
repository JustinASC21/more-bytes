import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const dineName = searchParams.get('dineName');

    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/getDiningArea?dineName=${dineName ?? ''}`
    );

    const data = await response.json();
    return NextResponse.json(data);
}