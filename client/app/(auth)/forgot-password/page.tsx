import Link from 'next/link';
import PasswordRecoveryForm from '@/features/auth/components/password-recovery-form';

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-extrabold">Reset your password</h1>

        <p className="text-sm text-muted-foreground">Recover access to your StockFlow account.</p>
      </div>

      <PasswordRecoveryForm />

      <Link href="/login" className="block text-center text-sm hover:underline">
        Back to login
      </Link>
    </div>
  );
}
