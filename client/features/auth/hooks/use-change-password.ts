'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { changePassword } from '../api/auth.api';

export const useChangePassword = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: changePassword,
    retry: false,
    gcTime: 0,

    onSuccess: async () => {
      await queryClient.cancelQueries();

      queryClient.clear();

      toast.success('Password changed. Please sign in again.');

      router.replace('/login');
    }
  });
};
