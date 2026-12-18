'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import {
  forgotPasswordSchema,
  verifyOTPSchema,
  resetPasswordSchema,
  type ForgotPasswordFormData,
  type VerifyOTPFormData,
  type ResetPasswordFormData
} from '../schemas/auth.schema';

import { useForgotPassword, useVerifyOTP, useResetPassword } from '../hooks/use-password-recovery';

type Step = 'email' | 'otp' | 'reset';

export default function PasswordRecoveryForm() {
  const router = useRouter();

  // Store temporary recovery state
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const forgotMutation = useForgotPassword();
  const verifyMutation = useVerifyOTP();
  const resetMutation = useResetPassword();

  const isPending = forgotMutation.isPending || verifyMutation.isPending || resetMutation.isPending;

  // Initialize forms
  const emailForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' }
  });

  const otpForm = useForm<VerifyOTPFormData>({
    resolver: zodResolver(verifyOTPSchema),
    defaultValues: { otp: '' }
  });

  const passwordForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: ''
    }
  });

  // Handle resend cooldown
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  // Display API errors
  const handleError = (error: unknown) => {
    const message = isAxiosError<{ message?: string }>(error)
      ? error.response?.data?.message || 'Unable to complete request'
      : 'Something went wrong';

    toast.error(message);
  };

  // Step 1: Request OTP
  const sendOTP = async (data: ForgotPasswordFormData) => {
    if (isPending) return;

    try {
      const result = await forgotMutation.mutateAsync(data);

      setEmail(data.email);
      setResetToken('');
      setCooldown(60);
      otpForm.reset();
      setStep('otp');

      toast.success(result.message);
    } catch (error) {
      handleError(error);
    } finally {
      forgotMutation.reset();
    }
  };

  // Step 2: Verify OTP
  const onVerifyOTP = async (data: VerifyOTPFormData) => {
    if (isPending) return;

    try {
      const result = await verifyMutation.mutateAsync({
        email,
        otp: data.otp
      });

      setResetToken(result.data.resetToken);
      otpForm.reset();
      setStep('reset');

      toast.success('OTP verified successfully');
    } catch (error) {
      handleError(error);
    } finally {
      verifyMutation.reset();
    }
  };

  // Step 3: Reset password
  const onResetPassword = async (data: ResetPasswordFormData) => {
    if (isPending) return;

    try {
      await resetMutation.mutateAsync({
        resetToken,
        newPassword: data.newPassword
      });

      setResetToken('');
      passwordForm.reset();

      toast.success('Password reset successfully');
      router.replace('/login');
    } catch (error) {
      handleError(error);
    } finally {
      resetMutation.reset();
    }
  };

  // Restart the recovery process
  const restartRecovery = () => {
    setResetToken('');
    otpForm.reset();
    passwordForm.reset();
    setStep('email');
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Email */}
      {step === 'email' && (
        <form onSubmit={emailForm.handleSubmit(sendOTP)} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>

            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              autoComplete="email"
              disabled={isPending}
              {...emailForm.register('email')}
            />

            {emailForm.formState.errors.email && (
              <p className="text-xs text-destructive">{emailForm.formState.errors.email.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Sending...' : 'Send verification code'}
          </Button>
        </form>
      )}

      {/* Step 2: Verification code */}
      {step === 'otp' && (
        <form onSubmit={otpForm.handleSubmit(onVerifyOTP)} className="space-y-5" noValidate>
          <p className="text-sm text-muted-foreground">
            If an account exists, a code has been sent to {email}.
          </p>

          <div className="space-y-2">
            <Label htmlFor="otp">Verification code</Label>

            <Input
              id="otp"
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              disabled={isPending}
              className="text-center tracking-widest"
              {...otpForm.register('otp')}
            />

            {otpForm.formState.errors.otp && (
              <p className="text-xs text-destructive">{otpForm.formState.errors.otp.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Verifying...' : 'Verify code'}
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isPending || cooldown > 0}
            onClick={() => sendOTP({ email })}
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </Button>

          <Button
            type="button"
            variant="link"
            className="w-full"
            disabled={isPending}
            onClick={restartRecovery}
          >
            Change email
          </Button>
        </form>
      )}

      {/* Step 3: New password */}
      {step === 'reset' && (
        <form
          onSubmit={passwordForm.handleSubmit(onResetPassword)}
          className="space-y-5"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="newPassword">New password</Label>

            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              disabled={isPending}
              placeholder="Enter your new password"
              {...passwordForm.register('newPassword')}
            />

            <p className="text-xs text-destructive">
              {passwordForm.formState.errors.newPassword?.message}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>

            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              disabled={isPending}
              placeholder="Confirm your new password"
              {...passwordForm.register('confirmPassword')}
            />

            <p className="text-xs text-destructive">
              {passwordForm.formState.errors.confirmPassword?.message}
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Resetting...' : 'Reset password'}
          </Button>

          <Button
            type="button"
            variant="link"
            className="w-full"
            disabled={isPending}
            onClick={restartRecovery}
          >
            Start again
          </Button>
        </form>
      )}
    </div>
  );
}
