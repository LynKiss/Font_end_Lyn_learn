'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import { sfx } from '@/lib/sfx';

export function MatchQuiz({
  pairs,
  onExit,
}: {
  pairs: { word: string; meaning: string }[];
  onExit: () => void;
}) {
  const { t } = useI18n();
  const round = useMemo(() => pairs.slice(0, 6), [pairs]);
  const meanings = useMemo(
    () => round.map((p, i) => ({ meaning: p.meaning, i })).sort(() => Math.random() - 0.5),
    [round],
  );

  const [selWord, setSelWord] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<number | null>(null);

  const allDone = matched.size === round.length && round.length > 0;

  function clickMeaning(wordIdx: number) {
    if (selWord === null || matched.has(selWord)) return;
    if (selWord === wordIdx) {
      setMatched((m) => new Set(m).add(selWord));
      setSelWord(null);
      sfx.correct();
    } else {
      setWrong(wordIdx);
      sfx.wrong();
      setTimeout(() => setWrong(null), 500);
    }
  }

  if (allDone) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-5xl shadow-lg">🎉</div>
        <h1 className="mt-6 text-3xl font-black text-slate-950">{t.player.qResultTitle}</h1>
        <p className="mt-3 text-lg font-bold text-emerald-700">{t.player.qScore}: {round.length}/{round.length}</p>
        <Button className="mt-8" onClick={onExit}>✓ {t.player.markDone}</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-4">
        <button onClick={onExit} className="text-2xl text-slate-400 hover:text-slate-700">✕</button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-violet-500" style={{ width: `${Math.round((matched.size / round.length) * 100)}%` }} />
        </div>
        <span className="text-sm font-bold text-slate-500">{matched.size}/{round.length}</span>
      </div>

      <p className="mt-6 text-sm font-semibold text-indigo-600">{t.player.qMatchPrompt}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {round.map((p, i) => {
            const isMatched = matched.has(i);
            return (
              <button key={`w-${i}`} disabled={isMatched} onClick={() => setSelWord(i)}
                className={`block w-full rounded-lg border px-3 py-3 font-semibold transition ${
                  isMatched ? 'border-emerald-300 bg-emerald-50 text-emerald-700 opacity-60'
                  : selWord === i ? 'border-indigo-500 bg-indigo-50'
                  : 'border-slate-300 hover:bg-slate-50'}`}>
                {p.word}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {meanings.map(({ meaning, i }) => {
            const isMatched = matched.has(i);
            return (
              <button key={`m-${i}`} disabled={isMatched} onClick={() => clickMeaning(i)}
                className={`block w-full rounded-lg border px-3 py-3 text-sm transition ${
                  isMatched ? 'border-emerald-300 bg-emerald-50 text-emerald-700 opacity-60'
                  : wrong === i ? 'border-red-500 bg-red-50'
                  : 'border-slate-300 hover:bg-slate-50'}`}>
                {meaning}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
