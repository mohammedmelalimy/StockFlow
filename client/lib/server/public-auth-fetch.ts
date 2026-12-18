import 'server-only';
import { NextResponse } from 'next/server';

type RecoveryEndpoint = 'forgot-password' | 'verify-otp' | 'reset-password';

export const publicAuthFetch = async (request: Request, endpoint: RecoveryEndpoint) => {
  // Protect against cross-origin requests
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return NextResponse.json({ success: false, message: 'Forbidden request' }, { status: 403 });
  }

  try {
    const body = await request.json();

    // Forward the request to Express
    const response = await fetch(`${process.env.BACKEND_API_URL}/auth/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000)
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to complete request. Please try again.'
      },
      { status: 502 }
    );
  }
};
