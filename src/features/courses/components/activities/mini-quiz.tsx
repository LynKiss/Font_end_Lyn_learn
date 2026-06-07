'use client';

import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import { sfx } from '@/lib/sfx';

export type Question =
  | { kind: 'choice'; id: string; prompt: ReactNode; options: string[]; correct: number }
  | { kind: 'boolean'; id: string; prompt: ReactNode; correct: boolean }
  | { kind: 'input'; id: string; prompt: ReactNode; accept: string[]; answer: string };

const norm = (s: string) => s.trim().toLowerCase();

export function MiniQuiz({
  title,
  questions,
  onExit,
}: {
  title: string;
  questions: Question[];
  onExit: () => void;
}) {
  const { t } = useI18n();
  const [idx, setIdx] = useState(0);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [text, setText] = useState('');
  const [pick, setPick] = useState<number | boolean | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[idx];

  function evaluate(ok: boolean) {
    setChecked(true);
    setIsCorrect(ok);
    if (ok) setScore((s) => s + 1);
    if (ok) sfx.correct(); else sfx.wrong();
  }

  function answerChoice(i: number) {
    if (checked || q.kind !== 'choice') return;
    setPick(i);
    evaluate(i === q.correct);
  }
  function answerBool(v: boolean) {
    if (checked || q.kind !== 'boolean') return;
    setPick(v);
    evaluate(v === q.correct);
  }
  function answerInput() {
    if (checked || q.kind !== 'input') return;
    evaluate(q.accept.map(norm).includes(norm(text)));
  }

  function next() {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setChecked(false);
      setPick(null);
      setText('');
    } else {
      sfx.complete();
      setDone(true);
    }
  }

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-5xl shadow-lg">
          {pct >= 60 ? '🎉' : '💪'}
        </div>
        <h1 className="mt-6 text-3xl font-black text-slate-950">{t.player.qResultTitle}</h1>
        <p className="mt-3 text-lg font-bold text-emerald-700">
          {t.player.qScore}: {score}/{questions.length} ({pct}%)
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Button onClick={onExit}>✓ {t.player.markDone}</Button>
          <Button
            variant="secondary"
            onClick={() => { setIdx(0); setChecked(false); setPick(null); setText(''); setScore(0); setDone(false); }}
          >
            {t.common.retry}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-4">
        <button onClick={onExit} className="text-2xl text-slate-400 hover:text-slate-700">✕</button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500" animate={{ width: `${Math.round((idx / questions.length) * 100)}%` }} />
        </div>
        <span className="text-sm font-bold text-slate-500">{idx + 1}/{questions.length}</span>
      </div>

      <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-indigo-600">{title}</p>

      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }} className="mt-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xl font-semibold text-slate-900">
            {q.prompt}
          </div>

          {q.kind === 'choice' && (
            <div className="mt-4 grid gap-2">
              {q.options.map((opt, i) => {
                const state = checked && (i === q.correct ? 'ok' : pick === i ? 'bad' : '');
                return (
                  <button key={`${opt}-${i}`} disabled={checked} onClick={() => answerChoice(i)}
                    className={`rounded-lg border px-4 py-3 text-left transition ${
                      state === 'ok' ? 'border-emerald-500 bg-emerald-50'
                      : state === 'bad' ? 'border-red-500 bg-red-50'
                      : 'border-slate-300 hover:bg-slate-50'}`}>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {q.kind === 'boolean' && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {([true, false] as const).map((v) => {
                const state = checked && (v === q.correct ? 'ok' : pick === v ? 'bad' : '');
                return (
                  <button key={String(v)} disabled={checked} onClick={() => answerBool(v)}
                    className={`rounded-lg border px-4 py-4 font-semibold transition ${
                      state === 'ok' ? 'border-emerald-500 bg-emerald-50'
                      : state === 'bad' ? 'border-red-500 bg-red-50'
                      : 'border-slate-300 hover:bg-slate-50'}`}>
                    {v ? `✓ ${t.player.qTrue}` : `✗ ${t.player.qFalse}`}
                  </button>
                );
              })}
            </div>
          )}

          {q.kind === 'input' && (
            <div className="mt-4 flex gap-2">
              <input value={text} disabled={checked} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && answerInput()}
                placeholder={t.player.qTypeHere}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500" />
              <Button onClick={answerInput} disabled={checked || !text.trim()}>{t.player.qCheck}</Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {checked && (
        <div className={`mt-4 rounded-lg border p-3 text-sm ${isCorrect ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          <p className="font-semibold">
            {isCorrect ? `✓ ${t.exercise.correct}` : `✗ ${t.exercise.incorrect}`}
            {q.kind === 'input' && !isCorrect && <span className="ml-1 font-normal">— {t.player.qAnswer}: {q.answer}</span>}
          </p>
          <Button variant="success" onClick={next} className="mt-3">
            {idx + 1 < questions.length ? t.player.next : t.player.finish}
          </Button>
        </div>
      )}
    </div>
  );
}
