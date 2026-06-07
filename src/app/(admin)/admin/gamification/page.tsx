'use client';

import { useEffect, useState } from 'react';
import { Card, Spinner } from '@/components/ui';
import { gamificationApi, type Badge, type LeaderboardEntry } from '@/features/gamification/api';
import { useI18n } from '@/i18n';

export default function AdminGamificationPage() {
  const { t } = useI18n();
  const [badges, setBadges] = useState<Badge[] | null>(null);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    gamificationApi.badges().then(setBadges).catch(() => setBadges([]));
    gamificationApi.leaderboard().then(setLeaders).catch(() => {});
  }, []);

  if (!badges) return <Spinner />;

  return (
    <main className="p-6 lg:p-8">
      <Card className="bg-slate-950 text-white">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">XP Ops</p>
        <h1 className="mt-2 text-3xl font-black">{t.admin.gamification}</h1>
      </Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-slate-950">{t.gamification.badges}</h2>
          <div className="mt-4 space-y-2">
            {badges.map((badge) => (
              <div key={badge.id} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm">
                <span className="font-semibold">{badge.name}</span>
                <span>{badge.xpThreshold} XP</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-950">{t.gamification.leaderboard}</h2>
          <div className="mt-4 space-y-2">
            {leaders.slice(0, 10).map((leader) => (
              <div key={`${leader.rank}-${leader.displayName}`} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm">
                <span>{leader.rank}. {leader.displayName}</span>
                <span className="font-semibold">{leader.totalXp} XP</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </main>
  );
}
