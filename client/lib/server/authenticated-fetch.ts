import 'server-only';

import { getAuthCookies, getTokenExpiration, clearAuthCookies } from './auth-cookies';

import { refreshTokens } from './refresh-token';

const REFRESH_THRESHOLD = 60;

const shouldRefresh = (accessToken: string): boolean => {
  const expiration = getTokenExpiration(accessToken);

  if (expiration === null) return false;

  const now = Math.floor(Date.now() / 1000);

  return expiration - now <= REFRESH_THRESHOLD;
};

const getErrorMessage = async (response: Response): Promise<string | undefined> => {
  try {
    const data = await response.clone().json();

    return data.message;
  } catch {
    return undefined;
  }
};

type FetchOptions = Omit<RequestInit, 'body'> & {
  body?: string | null;
};

export const authenticatedFetch = async (
  endpoint: string,
  options: FetchOptions = {}
): Promise<Response> => {
  const tokens = await getAuthCookies();

  let accessToken = tokens.accessToken;
  let refreshed = false;

  // 1. Proactive Refresh
  if (!accessToken || shouldRefresh(accessToken)) {

    const result = await refreshTokens(tokens.refreshToken);

    if (!result.success) {
      return result.response;
    }

    accessToken = result.accessToken;
    refreshed = true;
  }

  // 2. Send authenticated request
  const sendRequest = (token: string) => {
    const headers = new Headers(options.headers);

    headers.set('Authorization', `Bearer ${token}`);

    return fetch(`${process.env.BACKEND_API_URL}${endpoint}`, {
      ...options,
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
  };

  let response = await sendRequest(accessToken);

  // 3. Reactive Refresh
  if (
    !refreshed &&
    response.status === 401 &&
    (await getErrorMessage(response)) === 'Token expired'
  ) {
    console.log('[AUTH] Reactive Refresh triggered');
    const result = await refreshTokens(tokens.refreshToken);

    if (!result.success) {
      return result.response;
    }

    // Retry original request only once
    response = await sendRequest(result.accessToken);
  }

  // 4. Handle invalid or revoked sessions
  if (response.status === 401) {
    const message = await getErrorMessage(response);

    if (
      message === 'Session expired or revoked' ||
      message === 'Invalid token' ||
      message === 'Invalid session' ||
      message === 'User no longer exists'
    ) {
      await clearAuthCookies();
    }
  }

  return response;
};
