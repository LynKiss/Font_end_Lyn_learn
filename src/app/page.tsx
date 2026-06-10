'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Mic,
  PenLine,
  Layers,
  Route,
  FolderTree,
  FileText,
  ListChecks,
  Flame,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { HeroCanvas } from '@/components/three/hero-canvas';
import { Navbar } from '@/layouts/navbar';
import { Reveal, TiltCard } from '@/components/ui';
import { useI18n } from '@/i18n';

const bandIcons = [Mic, PenLine, Layers, Route];

export default function HomePage() {
  const { t } = useI18n();

  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col">
        {/* ===== HERO ===== */}
        <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(440px,1.05fr)] lg:py-24">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                {t.landing.badge}
              </span>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="mt-6 text-[2.5rem] font-black leading-[1.1] text-slate-950 sm:text-5xl lg:text-6xl">
                {t.landing.heroTitle}
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                {t.landing.heroSubtitle}
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-800"
                >
                  {t.landing.start}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href="/courses"
                  className="rounded-md border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {t.landing.viewCourses}
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.24}>
              <dl className="mt-10 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-4">
                {t.landing.metrics.map(([value, label]) => (
                  <div key={label} className="bg-white px-4 py-3">
                    <dt className="text-lg font-black text-slate-950">{value}</dt>
                    <dd className="mt-0.5 text-xs leading-4 text-slate-500">{label}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {/* 3D stage + floating panels */}
          <Reveal delay={0.1}>
            <div className="hero-stage relative min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 shadow-sm sm:min-h-[480px] lg:min-h-[560px]">
              <HeroCanvas />

              <FloatPanel className="left-4 top-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {t.landing.panelPath}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {t.landing.panelPathValue}
                </p>
                <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-2/3 rounded-full bg-blue-600" />
                </div>
              </FloatPanel>

              <FloatPanel className="right-4 top-12">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {t.landing.panelScore}
                </p>
                <p className="mt-1 text-2xl font-black text-teal-700">
                  8.6<span className="text-sm font-bold text-slate-400">/10</span>
                </p>
              </FloatPanel>

              <FloatPanel className="bottom-5 left-6">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {t.landing.panelDue}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  18 <span className="font-normal text-slate-500">SRS</span>
                </p>
              </FloatPanel>
            </div>
          </Reveal>
        </section>

        {/* ===== LEARNING SYSTEM ===== */}
        <section id="features" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20">
          <SectionHead title={t.landing.systemTitle} subtitle={t.landing.systemSubtitle} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {t.landing.bands.map(([title, desc], i) => {
              const Icon = bandIcons[i] ?? Layers;
              return (
                <Reveal key={title} delay={i * 0.05}>
                  <TiltCard className="flex h-full items-start gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-slate-600">{desc}</p>
                    </div>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ===== HOW DAILY LEARNING WORKS ===== */}
        <section id="how" className="mx-auto w-full max-w-5xl scroll-mt-20 px-6 py-20">
          <SectionHead title={t.landing.flowTitle} />
          <div className="relative mt-12">
            <div className="absolute inset-x-8 top-5 hidden h-0.5 bg-gradient-to-r from-blue-200 via-teal-200 to-amber-200 sm:block" />
            <div className="grid gap-8 sm:grid-cols-4">
              {t.landing.flow.map(([title, desc], i) => (
                <Reveal key={title} delay={i * 0.08}>
                  <div className="relative text-center">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-blue-700 text-sm font-bold text-white ring-4 ring-slate-50">
                      {i + 1}
                    </div>
                    <h3 className="mt-4 font-semibold text-slate-950">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ===== FOR SERIOUS LEARNERS ===== */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <div>
                <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
                  {t.landing.learnersTitle}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
                  {t.landing.learnersSubtitle}
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="grid grid-cols-2 gap-3">
                  <PreviewStat icon={<Flame className="h-4 w-4 text-amber-500" />} label={t.dashboard.streak} value="12" />
                  <PreviewStat icon={<Trophy className="h-4 w-4 text-blue-600" />} label={t.gamification.xp} value="2,480" />
                </div>
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {t.dashboard.nextLesson}
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">HSK 1 · 你好 nǐ hǎo</p>
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {t.path.weakSkills}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {['Tones', 'Listening', 'Characters'].map((s) => (
                      <span key={s} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===== FOR CONTENT TEAMS ===== */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal delay={0.1} className="lg:order-2">
              <div>
                <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
                  {t.landing.adminTitle}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
                  {t.landing.adminSubtitle}
                </p>
              </div>
            </Reveal>
            <Reveal className="lg:order-1">
              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3">
                <CmsTile icon={<FolderTree className="h-5 w-5" />} label={t.landing.cmsCourseTree} />
                <CmsTile icon={<FileText className="h-5 w-5" />} label={t.landing.cmsLessonEditor} />
                <CmsTile icon={<ListChecks className="h-5 w-5" />} label={t.landing.cmsExercises} />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===== FINAL CTA ===== */}
        <section className="px-6 pb-24 pt-4">
          <Reveal>
            <div className="mx-auto max-w-4xl rounded-2xl bg-slate-950 px-8 py-16 text-center text-white">
              <h2 className="text-3xl font-bold sm:text-4xl">{t.landing.ctaTitle}</h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-300">{t.landing.ctaSubtitle}</p>
              <Link
                href="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-md bg-white px-8 py-3.5 font-semibold text-slate-950 transition hover:bg-slate-100"
              >
                {t.landing.ctaButton}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
    </>
  );
}

function FloatPanel({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className={`animate-floaty absolute z-10 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-2.5 shadow-md backdrop-blur ${className}`}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center">
      <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">{title}</h2>
      {subtitle && <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600">{subtitle}</p>}
    </div>
  );
}

function PreviewStat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function CmsTile({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-white text-blue-700 shadow-sm">
        {icon}
      </span>
      <p className="mt-3 text-sm font-semibold text-slate-800">{label}</p>
    </div>
  );
}
