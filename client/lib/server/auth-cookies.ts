import 'server-only';
import { cookies } from 'next/headers';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/'
};

export const getTokenExpiration = (token: string): number | null => {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));

    return Number.isSafeInteger(payload.exp) ? payload.exp : null;
  } catch {
    return null;
  }
};

export const getAuthCookies = async () => {
  const cookieStore = await cookies();

  return {
    accessToken: cookieStore.get('accessToken')?.value,
    refreshToken: cookieStore.get('refreshToken')?.value
  };
};

export const setAuthCookies = async (accessToken: string, refreshToken: string) => {
  const accessExp = getTokenExpiration(accessToken);
  const refreshExp = getTokenExpiration(refreshToken);

  if (accessExp === null || refreshExp === null) {
    throw new Error('Invalid token expiration');
  }

  const cookieStore = await cookies();

  cookieStore.set('accessToken', accessToken, {
    ...cookieOptions,
    expires: new Date(accessExp * 1000)
  });

  cookieStore.set('refreshToken', refreshToken, {
    ...cookieOptions,
    expires: new Date(refreshExp * 1000)
  });
};

export const clearAuthCookies = async () => {
  const cookieStore = await cookies();

  cookieStore.set('accessToken', '', {
    ...cookieOptions,
    maxAge: 0
  });

  cookieStore.set('refreshToken', '', {
    ...cookieOptions,
    maxAge: 0
  });
};
