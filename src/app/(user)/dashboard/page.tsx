'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/auth-context';
import { useI18n } from '@/i18n';
import {
  gamificationApi,
  type Badge,
  type DailyQuest,
  type HeartsState,
} from '@/features/gamification/api';
import { learningPathApi, type LearningPath } from '@/features/learning-path/api';
import { srsApi, type SavedVocabulary } from '@/features/srs/api';
import { WeakSpots } from '@/features/personalization/components/weak-spots';
import { Reveal } from '@/components/ui';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [game, setGame] = useState<{
    profile: { totalXp: number; currentStreak: number; longestStreak: number };
    badges: Badge[];
  } | null>(null);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [due, setDue] = useState<SavedVocabulary[]>([]);
  const [daily, setDaily] = useState<DailyQuest[]>([]);
  const [hearts, setHearts] = useState<HeartsState | null>(null);

  useEffect(() => {
    gamificationApi.me().then(setGame).catch(() => {});
    learningPathApi.get().then(setPath).catch(() => {});
    srsApi.due().then(setDue).catch(() => {});
    gamificationApi.daily().then((d) => setDaily(d.quests)).catch(() => {});
    gamificationApi.hearts().then(setHearts).catch(() => {});
  }, []);

  const questLabel: Record<string, string> = {
    earnXp: t.daily.earnXp,
    completeLesson: t.daily.completeLesson,
    reviewCards: t.daily.reviewCards,
  };

  if (!user) return null;

  const nextItem =
    path?.items?.find((item) => item.status === 'available') ?? path?.items?.[0];

  const actions = [
    { href: '/learning-path', title: t.dashboard.continuePath, desc: t.dashboard.continuePathDesc },
    { href: '/vocabulary', title: t.dashboard.reviewSrs, desc: t.dashboard.reviewSrsDesc },
    { href: '/writing', title: t.dashboard.writingLab, desc: t.dashboard.writingLabDesc },
    { href: '/speaking', title: t.dashboard.speakingLab, desc: t.dashboard.speakingLabDesc },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
      <Reveal>
        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="surface rounded-lg p-6">
            <p className="text-sm font-semibold uppercase text-teal-700">
              {t.dashboard.eyebrow}
            </p>
            <h1 className="mt-2 text-4xl font-black text-slate-950">
              {t.dashboard.welcomeBack}, {user.displayName}
            </h1>
            <p className="mt-3 max-w-2xl text-slate-600">{t.dashboard.subtitle}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Metric label={t.dashboard.level} value={user.currentLevel ?? t.dashboard.placementNeeded} />
              <Metric label={t.dashboard.target} value={user.targetLanguage.toUpperCase()} />
              <Metric label={t.dashboard.dueCards} value={String(due.length)} />
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-950 p-6 text-white shadow-lg">
            <p className="text-sm font-semibold uppercase text-teal-300">
              {t.dashboard.progress}
            </p>
            <div className="mt-3 flex items-end justify-between">
              <p className="text-4xl font-black">{game?.profile.totalXp ?? 0} XP</p>
              {hearts && (
                <p className="text-lg font-bold text-rose-300">
                  ❤️ {hearts.hearts}/{hearts.max}
                  {hearts.hearts < hearts.max && hearts.nextRegenSeconds > 0 && (
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      ({t.daily.regenIn} ~{Math.ceil(hearts.nextRegenSeconds / 60)}′)
                    </span>
                  )}
                </p>
              )}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <DarkMetric label={t.dashboard.streak} value={`${game?.profile.currentStreak ?? 0} ${t.dashboard.days}`} />
              <DarkMetric label={t.dashboard.badges} value={`${game?.badges.length ?? 0}`} />
            </div>
          </div>
        </section>
      </Reveal>

      {daily.length > 0 && (
        <Reveal delay={0.05}>
          <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase text-slate-500">{t.daily.title}</p>
              {daily.every((q) => q.done) && (
                <span className="text-sm font-semibold text-emerald-600">{t.daily.allDone}</span>
              )}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {daily.map((q) => {
                const pct = Math.min(100, Math.round((q.current / q.target) * 100));
                return (
                  <div
                    key={q.key}
                    className={`rounded-lg border p-4 ${
                      q.done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-800">
                        {questLabel[q.key] ?? q.key}
                      </p>
                      {q.done && <span className="text-emerald-600">✓</span>}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {Math.min(q.current, q.target)}/{q.target}
                    </p>
                    <div className="mt-2 h-2 rounded-full bg-slate-200">
                      <div
                        className={`h-2 rounded-full ${q.done ? 'bg-emerald-500' : 'bg-blue-600'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </Reveal>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <Reveal delay={0.08}>
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase text-slate-500">
                  {t.dashboard.nextLesson}
                </p>
                <h2 className="mt-1 text-2xl font-black text-slate-950">
                  {nextItem?.lesson.title ?? t.dashboard.createPath}
                </h2>
              </div>
              <Link
                href={nextItem ? `/lessons/${nextItem.lesson.id}` : '/learning-path'}
                className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                {t.common.open}
              </Link>
            </div>
            <div className="mt-5 h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-teal-600"
                style={{
                  width: path?.items?.length
                    ? `${Math.round((path.items.filter((i) => i.status === 'completed').length / path.items.length) * 100)}%`
                    : '8%',
                }}
              />
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.12}>
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase text-slate-500">
              {t.dashboard.dailyFocus}
            </p>
            <div className="mt-4 space-y-3">
              {actions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="block rounded-md border border-slate-200 p-3 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <p className="font-semibold text-slate-900">{action.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{action.desc}</p>
                </Link>
              ))}
            </div>
          </section>
        </Reveal>
      </div>

      <Reveal delay={0.16}>
        <div className="mt-8">
          <WeakSpots />
        </div>
      </Reveal>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-black text-slate-950">{value}</p>
    </div>
  );
}

function DarkMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/10 p-3">
      <p className="text-xs font-semibold uppercase text-slate-300">{label}</p>
      <p className="mt-1 text-lg font-black">{value}</p>
    </div>
  );
}
