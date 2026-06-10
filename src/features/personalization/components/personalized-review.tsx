'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n';
import { Card } from '@/components/ui';
import { personalizationApi, type ReviewItem } from '../api';

export function PersonalizedReview() {
  const { t } = useI18n();
  const skills = t.personalization.skills as Record<string, string>;
  const mistakeTypes = t.personalization.mistakeTypes as Record<string, string>;
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    personalizationApi.reviewItems().then(setItems).catch(() => {});
  }, []);

  async function resolve(id: string) {
    setBusy(id);
    try {
      await personalizationApi.resolve(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-slate-950">{t.personalization.reviewQueue}</h2>
        {items.length > 0 && (
          <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800">
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{t.personalization.noReview}</p>
      ) : (
        <div className="mt-4 space-y-2">
          <AnimatePresence initial={false}>
            {items.map((it) => (
              <motion.div
                key={it.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {skills[it.skill] ?? it.skill}
                  </span>
                  {it.mistakeType && (
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
                      {mistakeTypes[it.mistakeType] ?? it.mistakeType}
                    </span>
                  )}
                  {it.due && (
                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
                      {t.personalization.reviewDue}
                    </span>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium text-slate-800">{it.prompt}</p>
                {it.correctAnswer && (
                  <p className="mt-1 text-xs text-slate-500">
                    {t.personalization.correctAnswer}:{' '}
                    <span className="font-semibold text-emerald-700">{it.correctAnswer}</span>
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  {it.lessonId && (
                    <Link
                      href={`/lessons/${it.lessonId}`}
                      className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800"
                    >
                      {t.personalization.practiceNow}
                    </Link>
                  )}
                  <button
                    onClick={() => resolve(it.id)}
                    disabled={busy === it.id}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    {t.personalization.resolve}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </Card>
  );
}
