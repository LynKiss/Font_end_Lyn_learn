'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import { sfx } from '@/lib/sfx';

interface Token {
  w: string;
  id: number;
}

export function ArrangeQuiz({
  sentences,
  onExit,
}: {
  sentences: string[];
  onExit: () => void;
}) {
  const { t } = useI18n();
  const items = useMemo(
    () =>
      sentences
        .map((s) => s.replace(/[.,!?；。，！？]/g, '').trim())
        .filter((s) => s.split(/\s+/).length >= 3),
    [sentences],
  );

  const [idx, setIdx] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const target = items[idx] ?? '';
  const tokens: Token[] = useMemo(() => {
    const ws = target.split(/\s+/);
    return ws.map((w, i) => ({ w, id: i })).sort(() => Math.random() - 0.5);
  }, [target]);

  function check() {
    const built = order.map((i) => tokens[i].w).join(' ');
    const good = built.toLowerCase() === target.toLowerCase();
    setOk(good);
    setChecked(true);
    if (good) setScore((s) => s + 1);
    if (good) sfx.correct(); else sfx.wrong();
  }

  function next() {
    if (idx + 1 < items.length) {
      setIdx((i) => i + 1);
      setOrder([]);
      setChecked(false);
    } else {
      sfx.complete();
      setDone(true);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <p className="text-slate-500">{t.common.notReady}</p>
        <Button className="mt-4" variant="secondary" onClick={onExit}>{t.player.back}</Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-5xl shadow-lg">🎉</div>
        <h1 className="mt-6 text-3xl font-black text-slate-950">{t.player.qResultTitle}</h1>
        <p className="mt-3 text-lg font-bold text-emerald-700">{t.player.qScore}: {score}/{items.length}</p>
        <Button className="mt-8" onClick={onExit}>✓ {t.player.markDone}</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-4">
        <button onClick={onExit} className="text-2xl text-slate-400 hover:text-slate-700">✕</button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.round((idx / items.length) * 100)}%` }} />
        </div>
        <span className="text-sm font-bold text-slate-500">{idx + 1}/{items.length}</span>
      </div>

      <p className="mt-6 text-sm font-semibold text-indigo-600">{t.player.qArrangePrompt}</p>

      {/* Dòng câu đang ghép */}
      <div className="mt-3 flex min-h-14 flex-wrap gap-2 rounded-xl border-2 border-dashed border-slate-300 p-3">
        {order.map((tid, pos) => (
          <button key={tid} disabled={checked} onClick={() => setOrder((o) => o.filter((_, p) => p !== pos))}
            className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-800">
            {tokens[tid].w}
          </button>
        ))}
      </div>

      {/* Kho từ */}
      <div className="mt-4 flex flex-wrap gap-2">
        {tokens.map((tk) => (
          <button key={tk.id} disabled={checked || order.includes(tk.id)} onClick={() => setOrder((o) => [...o, tk.id])}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-30">
            {tk.w}
          </button>
        ))}
      </div>

      {!checked ? (
        <Button className="mt-6" onClick={check} disabled={order.length !== tokens.length}>{t.player.qCheck}</Button>
      ) : (
        <div className={`mt-6 rounded-lg border p-3 text-sm ${ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          <p className="font-semibold">{ok ? `✓ ${t.exercise.correct}` : `✗ ${t.exercise.incorrect}`}</p>
          {!ok && <p className="mt-1">{t.player.qAnswer}: {target}</p>}
          <Button variant="success" className="mt-3" onClick={next}>{idx + 1 < items.length ? t.player.next : t.player.finish}</Button>
        </div>
      )}
    </div>
  );
}
