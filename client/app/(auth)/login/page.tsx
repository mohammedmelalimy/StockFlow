import Link from 'next/link';
import LoginForm from '@/features/auth/components/login-form';

export default function LoginPage() {
  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-extrabold">Welcome back</h1>

        <p className="text-sm text-muted-foreground">Sign in to manage your inventory.</p>
      </div>

      {/* Login form */}
      <LoginForm />

      {/* Register navigation */}
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="cursor-pointer font-semibold text-foreground hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
