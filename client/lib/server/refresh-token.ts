import 'server-only';

import { setAuthCookies, clearAuthCookies } from './auth-cookies';

type RefreshResult =
  | { success: true; accessToken: string }
  | { success: false; response: Response };

const refreshFailed = (message: string, status: number): RefreshResult => ({
  success: false,
  response: Response.json({ success: false, message }, { status })
});

export const refreshTokens = async (refreshToken?: string): Promise<RefreshResult> => {
  if (!refreshToken) {
    await clearAuthCookies();

    return refreshFailed('Session expired', 401);
  }

  try {
    const response = await fetch(`${process.env.BACKEND_API_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });

    // Handle expired, invalid or revoked sessions
    if (response.status === 401 || response.status === 403) {
      await clearAuthCookies();

      return refreshFailed('Session expired or revoked', 401);
    }

    // Preserve cookies on temporary backend failures
    if (!response.ok) {
      return refreshFailed('Unable to refresh session', response.status === 429 ? 429 : 502);
    }

    const result = await response.json();

    const { accessToken, refreshToken: newRefreshToken } = result.data;

    if (typeof accessToken !== 'string' || typeof newRefreshToken !== 'string') {
      throw new Error('Invalid refresh response');
    }

    // Store rotated tokens
    await setAuthCookies(accessToken, newRefreshToken);

    return {
      success: true,
      accessToken
    };
  } catch {
    return refreshFailed('Unable to refresh session', 502);
  }
};
