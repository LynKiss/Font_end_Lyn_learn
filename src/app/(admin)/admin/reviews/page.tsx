'use client';

import { Card } from '@/components/ui';
import { useI18n } from '@/i18n';

export default function AdminReviewsPage() {
  const { t } = useI18n();
  return (
    <main className="p-6 lg:p-8">
      <Card className="bg-slate-950 text-white">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
          Moderation
        </p>
        <h1 className="mt-2 text-3xl font-black">{t.admin.reviews}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Course review APIs are connected. This console is prepared for rating moderation,
          comment review, and quality signals per course.
        </p>
      </Card>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {['Pending moderation', 'Low rating alerts', 'Course quality signals'].map((label) => (
          <Card key={label}>
            <p className="text-sm font-semibold text-slate-950">{label}</p>
            <p className="mt-2 text-3xl font-black text-blue-700">0</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
