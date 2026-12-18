import Link from 'next/link';

import { UserRound, LockKeyhole, MonitorSmartphone, Bell, ChevronRight } from 'lucide-react';

const options = [
  {
    title: 'Profile',
    description: 'Manage your personal information.',
    icon: UserRound
  },
  {
    title: 'Change password',
    description: 'Update your account password.',
    icon: LockKeyhole,
    href: '/settings/change-password'
  },
  {
    title: 'Active sessions',
    description: 'Manage your signed-in devices.',
    icon: MonitorSmartphone
  },
  {
    title: 'Notifications',
    description: 'Manage your notification preferences.',
    icon: Bell
  }
];

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold">Settings</h1>

        <p className="text-sm text-muted-foreground">Manage your account and preferences.</p>
      </div>

      {/* Settings options */}
      <section className="divide-y overflow-hidden rounded-xl border bg-card">
        <div className="p-6">
          <h2 className="text-lg font-bold">Account</h2>
        </div>

        {options.map((option) => {
          const Icon = option.icon;

          const content = (
            <>
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border bg-secondary">
                <Icon className="size-5" />
              </div>

              <div className="flex-1 space-y-1">
                <p className="font-semibold">{option.title}</p>

                <p className="text-xs text-muted-foreground sm:text-sm">{option.description}</p>
              </div>

              {option.href ? (
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
              ) : (
                <span className="shrink-0 text-xs text-muted-foreground">Coming soon</span>
              )}
            </>
          );

          if (option.href) {
            return (
              <Link
                key={option.title}
                href={option.href}
                className="flex items-center gap-4 p-5 transition-colors hover:bg-accent"
              >
                {content}
              </Link>
            );
          }

          return (
            <div
              key={option.title}
              aria-disabled="true"
              className="flex cursor-not-allowed items-center gap-4 p-5 opacity-50"
            >
              {content}
            </div>
          );
        })}
      </section>
    </div>
  );
}
