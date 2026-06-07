'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { learningPathApi, type LearningPath } from '@/features/learning-path/api';
import { Button, Card, Badge } from '@/components/ui';
import { useI18n } from '@/i18n';

const languages = [
  { code: 'en', name: 'English', scale: 'CEFR', weak: ['Grammar', 'Speaking', 'Listening'] },
  { code: 'zh', name: '中文', scale: 'HSK', weak: ['Tones', 'Characters', 'Listening'] },
  { code: 'ja', name: '日本語', scale: 'JLPT', weak: ['Kana/Kanji', 'Particles', 'Speaking'] },
];

export default function LearningPathPage() {
  const { t } = useI18n();
  const [path, setPath] = useState<LearningPath | null>(null);
  const [languageCode, setLanguageCode] = useState('en');
  const [levelScale, setLevelScale] = useState('CEFR');
  const [score, setScore] = useState(50);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    learningPathApi.get().then(setPath).catch(() => {});
  }, []);

  async function placement() {
    setBusy(true);
    try {
      const res = await learningPathApi.submitPlacement({ languageCode, levelScale, score });
      setPath(res.path);
    } finally {
      setBusy(false);
    }
  }

  const completed = path?.items?.filter((item) => item.status === 'completed').length ?? 0;
  const total = path?.items?.length ?? 0;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const weakSkills = useMemo(
    () => languages.find((lang) => lang.code === languageCode)?.weak ?? [],
    [languageCode],
  );

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)]">
        <aside>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Placement
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">{t.path.title}</h1>
          <p className="mt-2 text-slate-600">{t.path.subtitle}</p>

          <Card className="mt-6">
            <p className="text-sm font-semibold text-slate-950">{t.path.placement}</p>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1 text-sm font-semibold text-slate-700">
                {t.path.language}
                <select
                  value={languageCode}
                  onChange={(event) => {
                    const next = languages.find((lang) => lang.code === event.target.value);
                    setLanguageCode(event.target.value);
                    setLevelScale(next?.scale ?? 'CEFR');
                  }}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold text-slate-700">
                {t.path.levelScale}
                <select
                  value={levelScale}
                  onChange={(event) => setLevelScale(event.target.value)}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="CEFR">CEFR</option>
                  <option value="HSK">HSK</option>
                  <option value="JLPT">JLPT</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold text-slate-700">
                {t.path.score}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={score}
                  onChange={(event) => setScore(Number(event.target.value))}
                  className="accent-blue-700"
                />
                <span className="rounded-md bg-slate-100 px-2 py-1 text-center text-sm">
                  {score}/100
                </span>
              </label>
              <Button onClick={placement} disabled={busy}>
                {busy ? t.path.creating : t.path.create}
              </Button>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">{t.path.hint}</p>
          </Card>

          <Card className="mt-4">
            <p className="text-sm font-semibold text-slate-950">{t.path.weakSkills}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {weakSkills.map((skill) => (
                <span key={skill} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800">
                  {skill}
                </span>
              ))}
            </div>
          </Card>
        </aside>

        <section>
          {path ? (
            <>
              <Card className="bg-slate-950 text-white">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <Badge>{path.levelScale} {path.targetLevel}</Badge>
                    <h2 className="mt-3 text-2xl font-bold">{path.title}</h2>
                    <p className="mt-1 text-sm text-slate-300">
                      {completed}/{total} lessons
                    </p>
                  </div>
                  <p className="text-4xl font-black">{percent}%</p>
                </div>
                <div className="mt-5 h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-teal-400" style={{ width: `${percent}%` }} />
                </div>
              </Card>

              <div className="mt-5 space-y-3">
                {path.items?.map((item, i) => (
                  <Link
                    key={item.id}
                    href={`/lessons/${item.lesson.id}`}
                    className={`group grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:grid-cols-[48px_minmax(0,1fr)_auto] ${
                      item.status === 'locked' ? 'opacity-65' : ''
                    }`}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-100 text-sm font-bold text-slate-600">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-950">
                        {item.lesson.title}
                      </span>
                      <span className="mt-1 block text-sm text-slate-500">
                        {item.recommendedReason ?? t.dashboard.continuePathDesc}
                      </span>
                    </span>
                    <Badge>{statusLabel(t, item.status)}</Badge>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <Card className="flex min-h-[420px] items-center justify-center border-dashed text-center">
              <div>
                <p className="text-lg font-semibold text-slate-900">{t.path.placement}</p>
                <p className="mt-2 text-sm text-slate-500">{t.path.subtitle}</p>
              </div>
            </Card>
          )}
        </section>
      </div>
    </main>
  );
}

function statusLabel(t: ReturnType<typeof useI18n>['t'], status: string) {
  if (status === 'available') return t.path.available;
  if (status === 'locked') return t.path.locked;
  if (status === 'completed') return t.path.completed;
  return status;
}
