'use client';

import dynamic from 'next/dynamic';

const HeroScene = dynamic(() => import('./hero-scene'), {
  ssr: false,
  loading: () => null,
});

export function HeroCanvas() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] opacity-100">
      <HeroScene />
    </div>
  );
}
