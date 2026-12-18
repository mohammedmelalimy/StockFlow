'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

const headline = 'One workspace.';

export default function Home() {
  const [charIndex, setCharIndex] = useState(0);

  // Reveal the headline once
  useEffect(() => {
    if (charIndex >= headline.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = setTimeout(
      () => {
        setCharIndex((previous) => (reducedMotion ? headline.length : previous + 1));
      },
      reducedMotion ? 0 : 80
    );

    return () => clearTimeout(timer);
  }, [charIndex]);

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-black text-white [font-family:Arial,Helvetica,sans-serif]">
      {/* Warehouse background */}
      {/* Warehouse background */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image
          src="/brand/warehouse-hero.png"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover object-center grayscale brightness-125"
        />

        {/* Soft dark overlay */}
        <div className="absolute inset-0 bg-black/10" />

        {/* Subtle gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40" />
      </div>

      {/* Header */}
      <header className="relative z-20 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
        <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6 md:px-10">
          <Link href="/">
            <Image
              src="/brand/logo-white.png"
              alt="StockFlow"
              width={170}
              height={40}
              className="h-auto w-[140px] drop-shadow-lg md:w-[170px]"
            />
          </Link>

          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-md border border-white bg-transparent px-6 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white hover:text-black"
          >
            Sign in
          </Link>
        </div>
      </header>

      {/* Centered hero */}
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <section className="mx-auto w-full max-w-4xl text-center">
          <h1 className="text-[clamp(2.8rem,6vw,5rem)] font-medium leading-[1.1] tracking-[-0.045em]">
            <span className="block">Every item.</span>

            <span className="sr-only">One workspace.</span>

            {/* Typing headline */}
            <span aria-hidden="true" className="grid text-neutral-300">
              <span className="invisible col-start-1 row-start-1">{headline}</span>

              <span className="col-start-1 row-start-1">
                {headline.slice(0, charIndex)}

                {charIndex < headline.length && (
                  <span className="ml-1 inline-block h-[0.8em] w-px bg-white align-middle" />
                )}
              </span>
            </span>
          </h1>

          {/* Product description */}
          <p className="mx-auto mt-7 max-w-lg text-base leading-relaxed text-neutral-300 md:text-lg">
            A smarter approach to inventory and business operations.
          </p>

          {/* Primary action */}
          <div className="mt-9">
            <Button
              asChild
              className="h-12 gap-3 rounded-md bg-white px-7 font-medium text-black hover:bg-neutral-200"
            >
              <Link href="/register">
                Get started
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-gradient-to-t from-black/60 to-transparent px-6 py-7 text-center text-sm font-medium text-white">
        © {new Date().getFullYear()} StockFlow
      </footer>
    </div>
  );
}
