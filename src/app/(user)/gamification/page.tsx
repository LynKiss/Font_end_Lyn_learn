'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  gamificationApi,
  type Badge,
  type LeaderboardEntry,
} from '@/features/gamification/api';
import { Card } from '@/components/ui';
import { useI18n } from '@/i18n';

type Filter = 'weekly' | 'monthly' | 'allTime';

export default function GamificationPage() {
  const { t } = useI18n();
  const [me, setMe] = useState<{
    profile: { totalXp: number; currentStreak: number; longestStreak: number };
    badges: Badge[];
  } | null>(null);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [filter, setFilter] = useState<Filter>('allTime');

  useEffect(() => {
    gamificationApi.me().then(setMe).catch(() => {});
    gamificationApi.leaderboard().then(setLeaders).catch(() => {});
  }, []);

  const timeline = useMemo(() => {
    const total = me?.profile.totalXp ?? 0;
    return [0.18, 0.32, 0.48, 0.62, 0.76, 0.9].map((ratio, index) => ({
      day: index + 1,
      xp: Math.round(total * ratio),
    }));
  }, [me]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            XP System
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">
            {t.gamification.title}
          </h1>
        </div>
        <div className="inline-flex rounded-md border border-slate-300 bg-white p-1">
          {(['weekly', 'monthly', 'allTime'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition ${
                filter === key ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.gamification[key]}
            </button>
          ))}
        </div>
      </div>

      {me && (
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <Stat label={t.gamification.xp} value={me.profile.totalXp} />
          <Stat label={t.gamification.currentStreak} value={me.profile.currentStreak} suffix={` ${t.dashboard.days}`} />
          <Stat label={t.gamification.longestStreak} value={me.profile.longestStreak} suffix={` ${t.dashboard.days}`} />
          <Stat label={t.gamification.badges} value={me.badges.length} />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section className="space-y-6">
          <Card>
            <h2 className="font-semibold text-slate-950">{t.gamification.xpTimeline}</h2>
            <div className="mt-5 flex h-48 items-end gap-3">
              {timeline.map((point) => (
                <div key={point.day} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-blue-700 to-teal-400"
                    style={{ height: `${Math.max(12, point.xp ? (point.xp / Math.max(...timeline.map((p) => p.xp), 1)) * 100 : 12)}%` }}
                  />
                  <span className="text-xs font-semibold text-slate-500">{point.xp}</span>
                </div>
              ))}
            </div>
          </Card>

          {me && (
            <Card>
              <h2 className="font-semibold text-slate-950">{t.gamification.yourBadges}</h2>
              {me.badges.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">{t.common.notReady}</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {me.badges.map((badge) => (
                    <div key={badge.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-2xl">{badge.icon ?? '*'}</p>
                      <p className="mt-2 font-semibold text-slate-950">{badge.name}</p>
                      {badge.description && (
                        <p className="mt-1 text-sm text-slate-500">{badge.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </section>

        <aside>
          <Card className="sticky top-24">
            <h2 className="font-semibold text-slate-950">{t.gamification.leaderboard}</h2>
            <div className="mt-4 space-y-2">
              {leaders.map((person) => (
                <div
                  key={`${person.rank}-${person.displayName}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 font-bold text-slate-500">
                      {person.rank}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-900">
                        {person.displayName}
                      </span>
                      {person.currentLevel && (
                        <span className="text-xs text-slate-400">{person.currentLevel}</span>
                      )}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-slate-700">
                    {person.totalXp} XP
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}

function Stat({ label, value, suffix = '' }: { label: string; value: number; suffix?: string }) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-950">
        {value}
        {suffix}
      </p>
    </Card>
  );
}
