import { z } from 'zod';

// Registration form validation rules
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),

  companyName: z.string().trim().min(2, 'Company name must be at least 2 characters').max(100),

  email: z.string().trim().toLowerCase().email('Invalid email address'),

  password: z
    .string()
    .min(15, 'Password must be at least 15 characters')
    .refine((password) => new TextEncoder().encode(password).length <= 72, {
      message: 'Password must not exceed 72 bytes'
    })
});
// Login form validation rules
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),

  password: z
    .string()
    .min(1, 'Password is required')
    .refine((password) => new TextEncoder().encode(password).length <= 72, {
      message: 'Password must not exceed 72 bytes'
    })
});

// Infer the registration form type from the schema
export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address')
});

export const verifyOTPSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits')
});

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(15, 'Password must be at least 15 characters')
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        'Password must not exceed 72 bytes'
      ),

    confirmPassword: z.string().min(1, 'Confirm your password')
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type VerifyOTPFormData = z.infer<typeof verifyOTPSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Current password is required')
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        'Password must not exceed 72 bytes'
      ),

    newPassword: z
      .string()
      .min(15, 'Password must be at least 15 characters')
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        'Password must not exceed 72 bytes'
      ),

    confirmPassword: z.string().min(1, 'Confirm your password')
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword']
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;