import { publicAuthFetch } from '@/lib/server/public-auth-fetch';

export async function POST(request: Request) {
  return publicAuthFetch(request, 'forgot-password');
}
