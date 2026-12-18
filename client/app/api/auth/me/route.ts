import { authenticatedFetch } from '@/lib/server/authenticated-fetch';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const response = await authenticatedFetch('/auth/me');

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
      headers: {
        'Cache-Control': 'no-store'
      }
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch user data'
      },
      { status: 502 }
    );
  }
}
