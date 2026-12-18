// Supported user roles
export type UserRole = 'owner' | 'admin' | 'staff';

// Registration request payload
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  companyName: string;
}
// Login request payload
export interface LoginRequest {
  email: string;
  password: string;
}

// Authenticated user data
export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
}

// Successful registration response
export interface RegisterResponse {
  success: true;
  message: string;
  data: User;
}
// Successful Login response
export interface LoginResponse {
  success: true;
  message: string;
  data: {
    user: User;
  };
}
// Successful current user response
export interface CurrentUserResponse {
  success: true;
  data: User;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
}

export interface AuthActionResponse {
  success: true;
  message: string;
}

export interface VerifyOTPResponse extends AuthActionResponse {
  data: {
    resetToken: string;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}