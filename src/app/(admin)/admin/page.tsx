'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { adminApi, type ContentHealth } from '@/features/admin/api';
import { Card, Spinner } from '@/components/ui';
import type { AdminStats } from '@/features/admin/types';
import { useI18n } from '@/i18n';

const AdminOrbitScene = dynamic(() => import('@/components/three/admin-orbit-scene'), {
  ssr: false,
  loading: () => null,
});

export default function AdminOverviewPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [health, setHealth] = useState<ContentHealth | null>(null);

  useEffect(() => {
    adminApi.stats().then(setStats).catch(() => {});
    adminApi.contentHealth().then(setHealth).catch(() => {});
  }, []);

  const publishRate = useMemo(() => {
    if (!stats?.totalCourses) return 0;
    return Math.round((stats.publishedCourses / stats.totalCourses) * 100);
  }, [stats]);

  if (!stats) return <Spinner />;

  const cards = [
    { label: t.admin.users, value: stats.totalUsers, tone: 'from-blue-700 to-teal-500' },
    { label: t.courses.units, value: stats.totalCourses, tone: 'from-slate-800 to-blue-700' },
    { label: t.common.publish, value: stats.publishedCourses, tone: 'from-teal-700 to-emerald-500' },
    { label: t.common.preview, value: stats.draftCourses, tone: 'from-amber-600 to-orange-500' },
    { label: t.lesson.exercises, value: stats.totalLessons, tone: 'from-sky-700 to-cyan-500' },
    { label: t.dashboard.progress, value: stats.totalEnrollments, tone: 'from-blue-700 to-blue-500' },
  ];

  return (
    <main className="p-6 lg:p-8">
      <section className="relative overflow-hidden rounded-lg border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
        <div className="absolute right-0 top-0 h-full w-full opacity-70 lg:w-[52%]">
          <AdminOrbitScene />
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            {t.admin.console}
          </p>
          <h1 className="mt-3 text-3xl font-black text-slate-950 lg:text-4xl">
            {t.admin.contentOps}
          </h1>
          <p className="mt-3 text-slate-600">
            {t.admin.systemStats}: CMS, lesson quality, publishing flow, learner activity, SRS and AI review signals.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <Signal label={t.admin.contentHealth} value={`${publishRate}%`} />
            <Signal label={t.admin.pipeline} value={`${stats.draftCourses}`} />
            <Signal label={t.admin.learnerSignals} value={`${stats.totalEnrollments}`} />
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-lg bg-gradient-to-br ${card.tone} p-5 text-white shadow-sm`}
          >
            <p className="text-sm font-semibold text-white/75">{card.label}</p>
            <p className="mt-3 text-4xl font-black">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <h2 className="font-semibold text-slate-950">{t.admin.contentHealth}</h2>
          <div className="mt-4 h-2 rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-teal-600" style={{ width: `${publishRate}%` }} />
          </div>
          <p className="mt-3 text-sm text-slate-600">
            {stats.publishedCourses}/{stats.totalCourses} published courses.
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-950">{t.admin.pipeline}</h2>
          <div className="mt-4 space-y-2 text-sm">
            <PipelineRow label={t.common.publish} value={stats.publishedCourses} />
            <PipelineRow label={t.common.preview} value={stats.draftCourses} />
            <PipelineRow label={t.lesson.exercises} value={stats.totalLessons} />
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-950">{t.admin.learnerSignals}</h2>
          <div className="mt-4 space-y-2 text-sm">
            <PipelineRow label={t.admin.users} value={stats.totalUsers} />
            <PipelineRow label={t.dashboard.progress} value={stats.totalEnrollments} />
            <PipelineRow label={t.gamification.xp} value={Math.max(stats.totalEnrollments * 20, 0)} />
          </div>
        </Card>
      </div>

      {health && (
        <Card className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-950">{t.admin.contentHealth}</h2>
            <span
              className={`rounded-md px-2 py-1 text-xs font-bold ${
                health.totalIssues === 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {health.totalIssues} {t.admin.healthIssues}
            </span>
          </div>
          {health.checks.every((c) => c.count === 0) ? (
            <p className="mt-3 text-sm text-emerald-700">{t.admin.healthAllGood}</p>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {health.checks
                .filter((c) => c.count > 0)
                .sort((a, b) => sev(b.severity) - sev(a.severity))
                .map((c) => (
                  <div
                    key={c.key}
                    className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <span className={`h-2 w-2 rounded-full ${dot(c.severity)}`} />
                      {(t.admin.health as Record<string, string>)[c.key] ?? c.key}
                    </span>
                    <span className="font-bold text-slate-950">{c.count}</span>
                  </div>
                ))}
            </div>
          )}
        </Card>
      )}
    </main>
  );
}

function sev(s: string) {
  return s === 'high' ? 3 : s === 'medium' ? 2 : 1;
}
function dot(s: string) {
  return s === 'high' ? 'bg-red-500' : s === 'medium' ? 'bg-amber-500' : 'bg-slate-400';
}

function Signal({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/85 p-3 shadow-sm backdrop-blur">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function PipelineRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
      <span className="text-slate-600">{label}</span>
      <span className="font-bold text-slate-950">{value}</span>
    </div>
  );
}
