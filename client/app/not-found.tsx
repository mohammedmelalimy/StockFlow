import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-12 text-center">
      {/* StockFlow icon */}
      <Image
        src="/brand/icon-white.png"
        alt="StockFlow"
        width={128}
        height={128}
        className="mb-4 object-contain"
      />

      {/* Error code */}
      <h1 className="text-7xl font-black tracking-tight md:text-9xl">404</h1>

      {/* Error message */}
      <h2 className="mt-4 text-2xl font-extrabold md:text-3xl">Page not found</h2>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>

      {/* Navigation */}
      <Button asChild className="mt-8 h-11 gap-2 px-6">
        <Link href="/">
          <ArrowLeft className="size-4" />
          Back to home
        </Link>
      </Button>
    </main>
  );
}
