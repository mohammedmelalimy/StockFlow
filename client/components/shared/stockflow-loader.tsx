import Image from 'next/image';

export default function StockFlowLoader() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-background">
      <Image
        src="/brand/icon-white.png"
        alt=""
        width={128}
        height={128}
        className="animate-pulse object-contain motion-reduce:animate-none"
      />

      <span className="sr-only">Loading StockFlow...</span>
    </div>
  );
}
