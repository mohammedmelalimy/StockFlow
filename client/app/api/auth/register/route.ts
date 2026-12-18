import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return NextResponse.json(
      {
        success: false,
        message: 'Forbidden request'
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(`${process.env.BACKEND_API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        'Cache-Control': 'no-store'
      }
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to complete registration'
      },
      { status: 502 }
    );
  }
}
