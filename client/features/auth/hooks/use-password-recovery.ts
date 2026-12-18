'use client';

import { useMutation } from '@tanstack/react-query';
import { forgotPassword, verifyOTP, resetPassword } from '../api/auth.api';

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: forgotPassword,
    retry: false,
    gcTime: 0
  });
};

export const useVerifyOTP = () => {
  return useMutation({
    mutationFn: verifyOTP,
    retry: false,
    gcTime: 0
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: resetPassword,
    retry: false,
    gcTime: 0
  });
};
