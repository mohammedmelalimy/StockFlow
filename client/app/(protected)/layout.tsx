'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { Button } from '@/components/ui/button';
import DashboardShell from '@/components/dashboard/dashboard-shell';
import StockFlowLoader from '@/components/shared/stockflow-loader';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();

  const { data: user, isPending, isError, error, refetch } = useCurrentUser();

  // Check authentication errors
  const isUnauthorized = isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0);

  // Redirect unauthorized users
  useEffect(() => {
    if (isUnauthorized) {
      router.replace('/login');
    }
  }, [isUnauthorized, router]);

  // Wait until authentication is resolved
if (isPending || isUnauthorized) {
  return <StockFlowLoader />;
}

  // Handle temporary server or network errors
  if (isError || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>Unable to verify your session.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  // Render protected pages
  return <DashboardShell>{children}</DashboardShell>;
}
