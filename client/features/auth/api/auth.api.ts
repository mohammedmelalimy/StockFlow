import api from '@/lib/axios';

import type {
  LoginResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  CurrentUserResponse,
  User,
  ChangePasswordRequest
} from '../types/auth.types';

export const registerUser = async (data: RegisterRequest): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>('/auth/register', data);

  return response.data;
};

export const loginUser = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', data);

  return response.data;
};

// Fetch the currently authenticated user
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<CurrentUserResponse>('/auth/me');

  return response.data.data;
};

// Send logout request to the BFF
export const logoutUser = async () => {
  const response = await api.post<{
    success: true;
    message: string;
  }>('/auth/logout');

  return response.data;
};

import type {
  ForgotPasswordRequest,
  VerifyOTPRequest,
  ResetPasswordRequest,
  AuthActionResponse,
  VerifyOTPResponse
} from '../types/auth.types';

// Request a password reset OTP
export const forgotPassword = async (data: ForgotPasswordRequest) => {
  const response = await api.post<AuthActionResponse>('/auth/forgot-password', data);

  return response.data;
};

// Verify the OTP
export const verifyOTP = async (data: VerifyOTPRequest) => {
  const response = await api.post<VerifyOTPResponse>('/auth/verify-otp', data);

  return response.data;
};

// Reset the user password
export const resetPassword = async (data: ResetPasswordRequest) => {
  const response = await api.post<AuthActionResponse>('/auth/reset-password', data);

  return response.data;
};

// Change the authenticated user's password
export const changePassword = async (
  data: ChangePasswordRequest
) => {
  const response = await api.patch<AuthActionResponse>(
    '/auth/change-password',
    data
  );

  return response.data;
};