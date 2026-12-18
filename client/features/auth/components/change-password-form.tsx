'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { changePasswordSchema, type ChangePasswordFormData } from '../schemas/auth.schema';

import { useChangePassword } from '../hooks/use-change-password';

const passwordFields = [
  {
    name: 'currentPassword',
    label: 'Current password',
    autoComplete: 'current-password'
  },
  {
    name: 'newPassword',
    label: 'New password',
    autoComplete: 'new-password'
  },
  {
    name: 'confirmPassword',
    label: 'Confirm new password',
    autoComplete: 'new-password'
  }
] as const;

export default function ChangePasswordForm() {
  const router = useRouter();

  // Manage password visibility independently
  const [visiblePasswords, setVisiblePasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  const mutation = useChangePassword();

  // Submit the validated password fields
  const onSubmit = async (data: ChangePasswordFormData) => {
    if (mutation.isPending) return;

    try {
      await mutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });

      reset();
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message || 'Unable to change password'
        : 'Something went wrong';

      toast.error(message);
    } finally {
      mutation.reset();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={mutation.isPending}>
      {/* Password fields */}
      <div className="space-y-6 p-6 md:p-8">
        {passwordFields.map((field) => {
          const isVisible = visiblePasswords[field.name];

          return (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>

              <div className="relative">
                <Input
                  id={field.name}
                  type={isVisible ? 'text' : 'password'}
                  placeholder="Enter password"
                  autoComplete={field.autoComplete}
                  disabled={mutation.isPending}
                  aria-invalid={!!errors[field.name]}
                  className="h-11 pr-11"
                  {...register(field.name)}
                />

                {/* Password visibility toggle */}
                <button
                  type="button"
                  disabled={mutation.isPending}
                  aria-label={`${isVisible ? 'Hide' : 'Show'} ${field.label.toLowerCase()}`}
                  aria-pressed={isVisible}
                  onClick={() =>
                    setVisiblePasswords((previous) => ({
                      ...previous,
                      [field.name]: !previous[field.name]
                    }))
                  }
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-ring"
                >
                  {isVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              {errors[field.name] && (
                <p className="text-xs text-destructive">{errors[field.name]?.message}</p>
              )}

              {field.name === 'newPassword' && !errors.newPassword && (
                <p className="text-xs text-muted-foreground">Must be at least 15 characters.</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Form actions */}
      <div className="flex flex-wrap justify-end gap-3 border-t px-6 py-4 md:px-8">
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => router.push('/settings')}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={mutation.isPending} className="min-w-36">
          {mutation.isPending ? 'Updating...' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}
