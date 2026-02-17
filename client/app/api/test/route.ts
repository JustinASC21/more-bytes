import type { NextApiRequest, NextApiResponse } from 'next';
import { NextResponse } from 'next/server';


export async function GET(): Promise<any> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/`);
    const data = await response.json();
    return NextResponse.json(data);
}