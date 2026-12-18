import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loginUser } from '../api/auth.api';
import { CURRENT_USER_KEY } from './use-current-user';

// Manage the login request lifecycle
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginUser,
    retry: false,

    onSuccess: (response) => {
      // Store authenticated user data in the query cache
      queryClient.setQueryData(CURRENT_USER_KEY, response.data.user);
    }
  });
};
