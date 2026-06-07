'use client';

import Link from 'next/link';
import { HeroCanvas } from '@/components/three/hero-canvas';
import { Reveal, TiltCard, LanguageSwitcher } from '@/components/ui';
import { useI18n } from '@/i18n';

const featureTokens = ['SP', 'WR', 'SR', 'PT', 'XP', 'CM'];

export default function HomePage() {
  const { t } = useI18n();
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative isolate overflow-hidden px-6 py-8 lg:min-h-[92vh]">
        <div className="absolute right-6 top-6 z-20">
          <LanguageSwitcher />
        </div>
        <div className="mx-auto grid min-h-[86vh] max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)]">
          <div className="relative z-10 pt-16 lg:pt-0">
            <Reveal>
              <span className="inline-flex rounded-md border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-800">
                {t.landing.badge}
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-6 text-5xl font-black leading-[1.08] text-slate-950 sm:text-6xl">
                {t.landing.heroTitle}
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                {t.landing.heroSubtitle}
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="glow-hover rounded-md bg-blue-700 px-7 py-3.5 font-semibold text-white"
                >
                  {t.landing.start}
                </Link>
                <Link
                  href="/login"
                  className="rounded-md border border-slate-300 bg-white px-7 py-3.5 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.landing.signin}
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <HeroCanvas />
              <div className="absolute bottom-5 left-5 right-5 z-10 rounded-lg border border-slate-200 bg-white/88 p-4 shadow-sm backdrop-blur">
                <div className="grid grid-cols-3 gap-3 text-center">
                  {['AI', 'SRS', 'CMS'].map((label) => (
                    <div key={label} className="rounded-md bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500">{label}</p>
                      <p className="mt-1 text-lg font-black text-slate-950">Live</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <Reveal>
          <h2 className="text-center text-3xl font-bold text-slate-950 sm:text-4xl">
            {t.landing.featuresTitle}
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.landing.features.map(([title, desc], i) => (
            <Reveal key={title} delay={i * 0.04}>
              <TiltCard className="h-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-xs font-black text-blue-800">
                  {featureTokens[i]}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 pb-20">
        <Reveal>
          <h2 className="text-center text-3xl font-bold text-slate-950 sm:text-4xl">
            {t.landing.stepsTitle}
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {t.landing.steps.map(([title, desc], i) => (
            <Reveal key={title} delay={i * 0.08}>
              <div className="rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-slate-950 text-xl font-bold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-4 font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 pb-24">
        <Reveal>
          <div className="mx-auto max-w-4xl overflow-hidden rounded-lg bg-slate-950 px-8 py-16 text-center text-white">
            <h2 className="text-3xl font-bold sm:text-4xl">{t.landing.ctaTitle}</h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-300">{t.landing.ctaSubtitle}</p>
            <Link
              href="/register"
              className="mt-8 inline-block rounded-md bg-white px-8 py-3.5 font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              {t.landing.ctaButton}
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
