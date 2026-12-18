'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  ChevronRight
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { useLogout } from '@/features/auth/hooks/use-logout';

// Dashboard navigation items
const navigation = [
  { name: 'Overview', icon: LayoutDashboard, href: '/dashboard' },
  { name: 'Products', icon: Package },
  { name: 'Inventory', icon: Layers },
  { name: 'Orders', icon: ShoppingCart },
  { name: 'Employees', icon: Users },
  { name: 'Analytics', icon: ChartNoAxesCombined },
  { name: 'Settings', icon: Settings, href: '/settings' }
];

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const { data: user } = useCurrentUser();
  const { mutate: logout, isPending } = useLogout();

  if (!user) return null;

  // Generate user avatar initials
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar lg:flex">
        {/* Original StockFlow logo */}
        <div className="flex h-20 shrink-0 items-center px-6">
          <Link href="/dashboard">
            <Image
              src="/brand/logo-white.png"
              alt="StockFlow"
              width={180}
              height={42}
              className="h-auto w-[180px] object-contain"
            />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active =
              !!item.href && (pathname === item.href || pathname.startsWith(`${item.href}/`));
            // Disable modules that are not implemented yet
            if (!item.href) {
              return (
                <div
                  key={item.name}
                  aria-disabled="true"
                  title="Coming soon"
                  className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-3 text-sm text-muted-foreground/50"
                >
                  <Icon className="size-5 shrink-0" />
                  {item.name}
                </div>
              );
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors',
                  active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent'
                )}
              >
                <Icon className="size-5 shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User profile */}
        <div className="shrink-0 border-t p-4">
          <div className="flex items-center gap-3 rounded-xl p-2">
            {/* User avatar */}
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-bold">
              {initials}
            </div>

            {/* User information */}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>

              <p className="text-xs capitalize text-muted-foreground">{user.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="lg:ml-64">
        {/* Top header */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b bg-background/90 px-5 backdrop-blur-md md:px-8">
          {/* Mobile logo */}
          <Link href="/dashboard" className="shrink-0 lg:hidden">
            <Image
              src="/brand/logo-white.png"
              alt="StockFlow"
              width={140}
              height={33}
              className="h-auto w-[140px] object-contain"
            />
          </Link>

          {/* Desktop breadcrumb */}
          {/* Desktop breadcrumb */}
          <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-sm lg:flex">
            <Link
              href="/dashboard"
              aria-current={pathname === '/dashboard' ? 'page' : undefined}
              className={cn(
                'transition-colors hover:text-foreground',
                pathname === '/dashboard'
                  ? 'font-semibold text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              Overview
            </Link>

            {pathname.startsWith('/settings') && (
              <>
                <ChevronRight className="size-4 text-muted-foreground" />

                <Link
                  href="/settings"
                  aria-current={pathname === '/settings' ? 'page' : undefined}
                  className={cn(
                    'transition-colors hover:text-foreground',
                    pathname === '/settings'
                      ? 'font-semibold text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  Settings
                </Link>
              </>
            )}

            {pathname === '/settings/change-password' && (
              <>
                <ChevronRight className="size-4 text-muted-foreground" />

                <span aria-current="page" className="font-semibold text-foreground">
                  Change password
                </span>
              </>
            )}
          </nav>

          {/* Header actions */}
          {/* Header actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mobile settings button */}
            <Button asChild variant="outline" size="icon" className="lg:hidden">
              <Link href="/settings" aria-label="Settings">
                <Settings className="size-4" />
              </Link>
            </Button>

            {/* Logout button */}
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => logout()}
              className="gap-2"
            >
              <LogOut className="size-4" />

              {isPending ? 'Logging out...' : 'Logout'}
            </Button>
          </div>
        </header>

        {/* Protected page content */}
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
