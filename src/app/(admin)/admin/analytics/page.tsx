'use client';

import { useEffect, useState } from 'react';
import { Card, Spinner } from '@/components/ui';
import { adminApi } from '@/features/admin/api';
import type { AdminStats } from '@/features/admin/types';
import { useI18n } from '@/i18n';

export default function AdminAnalyticsPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    adminApi.stats().then(setStats).catch(() => {});
  }, []);

  if (!stats) return <Spinner />;

  const rows = [
    { label: t.admin.contentHealth, value: stats.totalCourses ? Math.round((stats.publishedCourses / stats.totalCourses) * 100) : 0, suffix: '%' },
    { label: t.admin.pipeline, value: stats.draftCourses, suffix: '' },
    { label: t.admin.learnerSignals, value: stats.totalEnrollments, suffix: '' },
  ];

  return (
    <main className="p-6 lg:p-8">
      <Card className="bg-slate-950 text-white">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">Analytics</p>
        <h1 className="mt-2 text-3xl font-black">{t.admin.analytics}</h1>
      </Card>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {rows.map((row) => (
          <Card key={row.label}>
            <p className="text-sm text-slate-500">{row.label}</p>
            <p className="mt-2 text-4xl font-black text-slate-950">
              {row.value}{row.suffix}
            </p>
          </Card>
        ))}
      </div>
    </main>
  );
}
