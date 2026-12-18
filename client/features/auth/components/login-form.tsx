'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { loginSchema,  type LoginFormData } from '../schemas/auth.schema';
import { useLogin } from '../hooks/use-login';

export default function LoginForm() {
  // Initialize form management and validation
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });
  const router = useRouter();
  // Initialize login mutation
  const { mutate, isPending, isSuccess } = useLogin();

  // Disable form during submission and after success
  const isDisabled = isPending || isSuccess;

  // Submit validated login data
  const onSubmit = (data: LoginFormData) => {
    if (isDisabled) return;

    mutate(data, {
      onSuccess: () => {
        reset();
        toast.success('Login successful!');
        router.replace('/dashboard');
      },

      onError: (error) => {
        // Handle backend and network errors
        const message = isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message ||
            (error.response
              ? 'Login failed. Please try again.'
              : 'Unable to connect to the server. Please try again.')
          : 'Something went wrong. Please try again.';

        // Display error notification
        toast.error(message);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate aria-busy={isPending}>
      {/* Email address */}
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>

        <Input
          id="email"
          type="email"
          placeholder="name@company.com"
          autoComplete="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          disabled={isDisabled}
          {...register('email')}
        />

        {errors.email && (
          <p id="email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>

        <Input
          id="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? 'password-error' : undefined}
          disabled={isDisabled}
          {...register('password')}
        />

        {errors.password && (
          <p id="password-error" className="text-xs text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>
      <div className="text-right">
        <Link href="/forgot-password" className="text-sm text-muted-foreground hover:underline">
          Forgot password?
        </Link>
      </div>
      {/* Submit button */}
      <Button type="submit" className="h-10 w-full" disabled={isDisabled}>
        {isPending ? 'Logging in...' : isSuccess ? 'Logged in' : 'Login'}
      </Button>
    </form>
  );
}
