'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { logoutUser } from '../api/auth.api';

export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: logoutUser,
    retry: false,

    onSuccess: async () => {
      // Cancel active queries
      await queryClient.cancelQueries();

      // Clear cached application data
      queryClient.clear();

      toast.success('Logged out successfully');

      // Navigate to the login page
      router.replace('/login');
    },

    onError: (error) => {
      const message = isAxiosError(error)
        ? error.response?.data?.message || 'Logout failed'
        : 'Something went wrong';

      toast.error(message);
    }
  });
};
