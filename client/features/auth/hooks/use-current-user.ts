'use client';

import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { getCurrentUser } from '../api/auth.api';

// Shared cache key for authenticated user data
export const CURRENT_USER_KEY = ['auth', 'me'] as const;

export const useCurrentUser = () => {
  return useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: getCurrentUser,
    staleTime: 60 * 1000,

    // Do not retry authentication or authorization errors
    retry: (failureCount, error) => {
      if (isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) {
        return false;
      }

      return failureCount < 2;
    }
  });
};
