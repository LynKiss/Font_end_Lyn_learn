'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { srsApi, type SavedVocabulary } from '@/features/srs/api';
import { Button, Card, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';

type Rating = 'again' | 'hard' | 'good' | 'easy';

export default function VocabularyPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<SavedVocabulary[]>([]);
  const [due, setDue] = useState<SavedVocabulary[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  async function refresh() {
    const [mine, dueCards] = await Promise.all([srsApi.mine(), srsApi.due()]);
    setItems(mine);
    setDue(dueCards);
    setIndex(0);
    setFlipped(false);
  }

  useEffect(() => {
    refresh()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function review(id: string, rating: Rating) {
    await srsApi.review(id, rating);
    await refresh();
  }

  const current = due[index] ?? null;
  const learned = useMemo(() => items.filter((item) => item.intervalDays > 0).length, [items]);
  const newCards = Math.max(items.length - learned, 0);

  if (loading) return <Spinner />;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            SRS
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">
            {t.vocabulary.title}
          </h1>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:w-[420px]">
          <Stat label={t.vocabulary.dueToday} value={due.length} />
          <Stat label={t.vocabulary.learned} value={learned} />
          <Stat label={t.vocabulary.newCards} value={newCards} />
        </div>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="min-h-[430px]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold text-slate-950">
              {t.vocabulary.dueToday} ({due.length})
            </h2>
            {current && (
              <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                {index + 1}/{due.length}
              </span>
            )}
          </div>

          {!current ? (
            <div className="mt-16 rounded-lg border border-dashed border-slate-300 p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">{t.vocabulary.noDue}</p>
            </div>
          ) : (
            <div className="mt-6">
              <motion.button
                key={`${current.id}-${flipped}`}
                onClick={() => setFlipped((v) => !v)}
                initial={{ rotateY: flipped ? -12 : 12, opacity: 0.75 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.28 }}
                className="min-h-72 w-full rounded-lg border border-slate-200 bg-gradient-to-br from-white to-blue-50 p-8 text-left shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                  {flipped ? t.vocabulary.flip : t.lesson.vocabulary}
                </p>
                <p className="mt-6 text-4xl font-black text-slate-950">
                  {current.vocabulary.word}
                </p>
                {current.vocabulary.phonetic && (
                  <p className="mt-2 text-slate-500">{current.vocabulary.phonetic}</p>
                )}
                {flipped && (
                  <div className="mt-6 space-y-3">
                    <p className="text-xl font-semibold text-slate-800">
                      {current.vocabulary.meaning}
                    </p>
                    {current.vocabulary.example && (
                      <p className="rounded-md bg-white/80 p-3 text-sm italic text-slate-600">
                        {current.vocabulary.example}
                      </p>
                    )}
                  </div>
                )}
              </motion.button>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ratingButtons(t).map((rating) => (
                  <button
                    key={rating.key}
                    onClick={() => review(current.id, rating.key)}
                    className={`rounded-md border px-3 py-2 text-sm font-semibold transition ${rating.cls}`}
                  >
                    {rating.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-950">
            {t.vocabulary.allSaved} ({items.length})
          </h2>
          {items.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">{t.vocabulary.noSaved}</p>
          ) : (
            <div className="mt-4 max-h-[560px] space-y-2 overflow-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.vocabulary.word}
                      </p>
                      <p className="text-sm text-slate-600">{item.vocabulary.meaning}</p>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                      {item.intervalDays}d
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {t.vocabulary.nextDue}:{' '}
                    {new Date(item.dueAt).toLocaleDateString(locale === 'zh' ? 'zh-CN' : locale === 'en' ? 'en-US' : 'vi-VN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-950">{value}</p>
    </div>
  );
}

function ratingButtons(t: ReturnType<typeof useI18n>['t']) {
  return [
    { key: 'again' as const, label: t.vocabulary.again, cls: 'border-red-300 text-red-700 hover:bg-red-50' },
    { key: 'hard' as const, label: t.vocabulary.hard, cls: 'border-amber-300 text-amber-700 hover:bg-amber-50' },
    { key: 'good' as const, label: t.vocabulary.good, cls: 'border-emerald-300 text-emerald-700 hover:bg-emerald-50' },
    { key: 'easy' as const, label: t.vocabulary.easy, cls: 'border-blue-300 text-blue-700 hover:bg-blue-50' },
  ];
}
