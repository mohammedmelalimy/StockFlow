import { NextResponse } from 'next/server';
import { setAuthCookies } from '@/lib/server/auth-cookies';
export async function POST(request: Request) {
  // Protect against cross-origin requests
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return NextResponse.json({ success: false, message: 'Forbidden request' }, { status: 403 });
  }

  try {
    // Read login credentials
    const body = await request.json();

    // Forward credentials to Express
    const backendResponse = await fetch(`${process.env.BACKEND_API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });

    const result = await backendResponse.json();

    // Forward backend errors
    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message: result.message || 'Login failed',
          errors: result.errors
        },
        { status: backendResponse.status }
      );
    }

    // Extract tokens and user data
    const { accessToken, refreshToken, user } = result.data;

    // Return user data without exposing tokens
    const response = NextResponse.json(
      {
        success: true,
        message: result.message,
        data: { user }
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' }
      }
    );

    await setAuthCookies(accessToken, refreshToken);

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to complete login. Please try again.'
      },
      { status: 502 }
    );
  }
}
