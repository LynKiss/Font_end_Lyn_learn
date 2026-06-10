'use client';

import dynamic from 'next/dynamic';

const HeroScene = dynamic(() => import('./hero-scene'), {
  ssr: false,
  loading: () => null,
});

// Fallback CSS phía sau: nếu WebGL chậm/lỗi, stage vẫn có chiều sâu (không blank).
function StageFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
      <div className="absolute h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="absolute h-72 w-72 rounded-full border border-blue-200/70" />
      <div className="absolute h-52 w-52 rounded-full border border-teal-200/70" />
      <div className="absolute h-32 w-32 rounded-full border border-amber-200/70" />
      <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-600 shadow-lg" />
    </div>
  );
}

export function HeroCanvas() {
  return (
    <>
      <StageFallback />
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <HeroScene />
      </div>
    </>
  );
}
