import { z } from 'zod';

// Define the validation rules for registration
export const registerSchema = z.object({
  // Validate the user's full name
  name: z.string().trim().min(2).max(100),

  // Validate and normalize the email address
  email: z.string().trim().toLowerCase().email(),

  // Validate password length and bcrypt's byte limit
  password: z
    .string()
    .min(15, 'Password must be at least 15 characters')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
      message: 'Password must not exceed 72 bytes'
    }),

  // Validate the organization name
  companyName: z.string().trim().min(2).max(100)
});

export const loginSchema = z.object({
  // Validate and normalize the email address
  email: z.string().trim().toLowerCase().email(),

  // Validate password presence and bcrypt's byte limit
  password: z
    .string()
    .min(1, 'Password is required')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
      message: 'Password must not exceed 72 bytes'
    })
});

export const refreshSchema = z.object({
  refreshToken: z
    .string()
    .trim()
    .min(1, 'Refresh token is required')
    .max(4096, 'Invalid refresh token')
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address')
});

export const verifyOTPSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),

  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits')
});

export const resetPasswordSchema = z.object({
  resetToken: z.string().regex(/^[a-f0-9]{64}$/, 'Invalid reset token'),

  newPassword: z
    .string()
    .min(15, 'Password must be at least 15 characters')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'Password must not exceed 72 bytes'
    )
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Current password is required')
      .refine(
        (password) => Buffer.byteLength(password, 'utf8') <= 72,
        'Password must not exceed 72 bytes'
      ),

    newPassword: z
      .string()
      .min(15, 'Password must be at least 15 characters')
      .refine(
        (password) => Buffer.byteLength(password, 'utf8') <= 72,
        'Password must not exceed 72 bytes'
      )
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword']
  });