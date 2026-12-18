import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

import ChangePasswordForm from '@/features/auth/components/change-password-form';

export default function ChangePasswordPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Mobile back navigation */}
      <Link
        href="/settings"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:hidden"
      >
        <ArrowLeft className="size-4" />
        Back to settings
      </Link>

      {/* Page heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Change password</h1>

        <p className="text-sm text-muted-foreground">Manage your account credentials.</p>
      </div>

      {/* Security settings card */}
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="grid md:grid-cols-[1fr_1.6fr]">
          {/* Security information */}
          <div className="space-y-5 border-b bg-background/30 p-6 md:border-b-0 md:border-r md:p-8">
            <div className="flex size-12 items-center justify-center rounded-xl border bg-secondary">
              <ShieldCheck className="size-6" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold">Account security</h2>

              <p className="text-sm leading-relaxed text-muted-foreground">
                You will need to sign in again after changing your password.
              </p>
            </div>
          </div>

          {/* Password form */}
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}
