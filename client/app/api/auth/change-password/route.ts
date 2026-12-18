import { NextResponse } from 'next/server';
import { authenticatedFetch } from '@/lib/server/authenticated-fetch';
import { clearAuthCookies } from '@/lib/server/auth-cookies';

export async function PATCH(request: Request) {
  // Protect against cross-origin requests
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return NextResponse.json({ success: false, message: 'Forbidden request' }, { status: 403 });
  }

  try {
    const body = await request.json();

    // Send authenticated request to Express
    const response = await authenticatedFetch('/auth/change-password', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const result = await response.json();

    // Clear cookies after successful password change
    if (response.ok) {
      await clearAuthCookies();
    }

    return NextResponse.json(result, {
      status: response.status,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to change password. Please try again.'
      },
      { status: 502 }
    );
  }
}
