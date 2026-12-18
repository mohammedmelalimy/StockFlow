import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { clearAuthCookies } from '@/lib/server/auth-cookies';

export async function POST(request: Request) {
  // Protect against cross-origin requests
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return NextResponse.json({ success: false, message: 'Forbidden request' }, { status: 403 });
  }

  try {
    // Read the refresh token from HttpOnly cookies
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;
    if (refreshToken) {
      // Revoke the backend session
      const backendResponse = await fetch(`${process.env.BACKEND_API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000)
      });

      const result = await backendResponse.json();

      // Handle backend errors
      if (!backendResponse.ok) {
        return NextResponse.json(result, {
          status: backendResponse.status
        });
      }
    }

    // Remove authentication cookies
    await clearAuthCookies();

    return NextResponse.json(
      {
        success: true,
        message: 'Logout successful'
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to complete logout. Please try again.'
      },
      { status: 502 }
    );
  }
}
