'use client';

import { useEffect, useState } from 'react';

import { Package, ShoppingCart, Layers, Construction } from 'lucide-react';

import { useCurrentUser } from '@/features/auth/hooks/use-current-user';

const message = 'The rest of StockFlow is under construction.';

const statistics = [
  { title: 'Total Products', icon: Package },
  { title: 'Total Orders', icon: ShoppingCart },
  { title: 'Low Stock Items', icon: Layers }
];

export default function DashboardPage() {
  const { data: user } = useCurrentUser();
  const [visibleCount, setVisibleCount] = useState(0);

  // Reveal the message character by character
  useEffect(() => {
    if (visibleCount >= message.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = setTimeout(
      () => {
        setVisibleCount((previous) => (reducedMotion ? message.length : previous + 1));
      },
      reducedMotion ? 0 : 45
    );

    return () => clearTimeout(timer);
  }, [visibleCount]);

  if (!user) return null;

  const canViewDashboard = user.role === 'owner' || user.role === 'admin';

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
          Welcome back, {user.name.split(' ')[0]}.
        </h1>

        <p className="text-sm text-muted-foreground">Here&apos;s your StockFlow workspace.</p>
      </div>

      {/* Future inventory overview */}
      {canViewDashboard && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="space-y-4 rounded-xl border bg-card p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">{item.title}</p>

                  <Icon className="size-5 text-muted-foreground" />
                </div>

                <p className="text-3xl font-extrabold">—</p>

                <p className="text-xs text-muted-foreground">Not available yet</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Under construction */}
      <section className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl border bg-card px-6 py-16 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.035),transparent_70%)]" />

        <div className="relative space-y-6">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border bg-secondary">
            <Construction className="size-8" strokeWidth={1.5} />
          </div>

          <h2 className="min-h-16 text-2xl font-extrabold tracking-tight md:text-3xl">
            <span className="sr-only">{message}</span>

            <span aria-hidden="true">
              {message.slice(0, visibleCount)}

              <span className="ml-1 inline-block animate-pulse text-muted-foreground motion-reduce:animate-none">
                |
              </span>
            </span>
          </h2>

          <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
            Authentication is live. Inventory management, orders, and more features are on the way.
          </p>
        </div>
      </section>
    </div>
  );
}
