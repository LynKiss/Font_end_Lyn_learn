'use client';

import { useMemo, useState } from 'react';
import { progressApi } from '@/features/progress/api';
import { ApiError } from '@/lib/api-client';
import type { AttemptResult } from '@/features/progress/types';
import { writingApi } from '@/features/writing/api';
import { speakingApi } from '@/features/speaking/api';
import { uploadsApi } from '@/features/uploads/api';
import { Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Exercise } from '../types';

export function ExerciseCard({
  exercise,
  canAnswer,
  onAnswered,
  compact = false,
}: {
  exercise: Exercise;
  canAnswer: boolean;
  // Báo cho trình học từng bước biết câu hỏi đã được trả lời (correct=null với bài AI chấm).
  onAnswered?: (correct: boolean | null) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [order, setOrder] = useState<string[]>([]);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const options = exercise.content?.options ?? [];
  const words = exercise.content?.words ?? [];
  const matchPairs = exercise.content?.pairs ?? [];
  const shuffledRights = useMemo(() => [...matchPairs].sort((a, b) => a.right.localeCompare(b.right)), [matchPairs]);
  const reorderTokens = useMemo(
    () =>
      words.map((item, index) => {
        if (typeof item === 'string') {
          return {
            id: `${index}:${item}`,
            text: item,
            originalIndex: index,
          };
        }
        const text = item.text ?? item.word ?? String(item.id ?? index);
        return {
          id: String(item.id ?? `${index}:${text}`),
          text,
          originalIndex: item.originalIndex ?? item.index ?? index,
        };
      }),
    [words],
  );
  const reorderTokenById = useMemo(
    () => new Map(reorderTokens.map((token) => [token.id, token])),
    [reorderTokens],
  );

  async function submitAnswer(answer: Record<string, unknown>, selectedIndex?: number) {
    if (selectedIndex !== undefined) setSelected(selectedIndex);
    setError(null);
    try {
      const r = await progressApi.submitAttempt(exercise.id, answer);
      setResult(r);
      onAnswered?.(r.isCorrect);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.common.noResult);
    }
  }

  async function submitWriting() {
    setError(null);
    setStatus(t.writing.submitting);
    try {
      const res = await writingApi.submit({
        exerciseId: exercise.id,
        prompt: exercise.prompt,
        content: text,
      });
      setStatus(res.status === 'reviewed' ? t.exercise.aiReviewedWriting : t.exercise.aiPending);
      onAnswered?.(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.writing.failed);
      setStatus(null);
    }
  }

  async function submitSpeakingFile(file: File) {
    setError(null);
    setStatus(t.speaking.submitting);
    try {
      const uploaded = await uploadsApi.upload(file);
      const res = await speakingApi.submit({
        exerciseId: exercise.id,
        prompt: exercise.prompt,
        audioUrl: uploaded.url,
        mimeType: uploaded.mimeType,
      });
      setStatus(res.status === 'reviewed' ? t.exercise.aiReviewedSpeaking : t.exercise.aiPending);
      onAnswered?.(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.speaking.failed);
      setStatus(null);
    }
  }

  function resetLocal() {
    setResult(null);
    setSelected(null);
    setText('');
    setOrder([]);
    setPairs({});
    setStatus(null);
    setError(null);
  }

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-600">
            {exercise.type.replaceAll('_', ' ')}
          </span>
          <p className="mt-3 font-semibold text-slate-950">{exercise.prompt}</p>
          {exercise.content?.passage && (
            <p className="mt-3 whitespace-pre-line rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">
              {exercise.content.passage}
            </p>
          )}
        </div>
        <span className="shrink-0 rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800">
          {exercise.points} pts
        </span>
      </div>

      {(exercise.type === 'mcq' || exercise.type === 'reading_comprehension') && (
        <div className="mt-4 grid gap-2">
          {options.map((option, index) => {
            const showState = result && selected === index;
            return (
              <button
                key={`${option}-${index}`}
                disabled={!canAnswer || !!result}
                onClick={() => submitAnswer({ selectedIndex: index }, index)}
                className={[
                  'w-full rounded-md border px-3 py-3 text-left text-sm transition',
                  showState
                    ? result!.isCorrect
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-red-500 bg-red-50'
                    : 'border-slate-300 hover:bg-slate-50',
                  !canAnswer ? 'cursor-not-allowed opacity-60' : '',
                ].join(' ')}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}

      {['fill_blank', 'dictation', 'translation', 'error_correction'].includes(exercise.type) && (
        <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <input
            value={text}
            disabled={!canAnswer || !!result}
            onChange={(event) => setText(event.target.value)}
            className="min-w-0 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
            placeholder={t.exercise.answerPlaceholder}
          />
          <Button disabled={!canAnswer || !!result || !text.trim()} onClick={() => submitAnswer({ text })}>
            {t.common.submit}
          </Button>
        </div>
      )}

      {exercise.type === 'reorder' && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {reorderTokens.map((token) => (
              <button
                key={token.id}
                disabled={!canAnswer || order.includes(token.id) || !!result}
                onClick={() => setOrder((prev) => [...prev, token.id])}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-40"
              >
                {token.text}
              </button>
            ))}
          </div>
          <div className="min-h-12 rounded-md bg-slate-50 p-3 text-sm text-slate-700">
            {order.map((id) => reorderTokenById.get(id)?.text).filter(Boolean).join(' ') || t.exercise.selectedWords}
          </div>
          <div className="flex gap-2">
            <Button
              disabled={!canAnswer || !!result || order.length === 0}
              onClick={() =>
                submitAnswer({
                  order: order
                    .map((id) => reorderTokenById.get(id)?.originalIndex)
                    .filter((index): index is number => typeof index === 'number'),
                })
              }
            >
              {t.exercise.submitOrder}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setOrder([])} disabled={!!result}>
              {t.common.retry}
            </Button>
          </div>
        </div>
      )}

      {exercise.type === 'matching' && (
        <div className="mt-4 space-y-2">
          {matchPairs.map((pair) => (
            <div key={pair.left} className="grid gap-2 sm:grid-cols-2">
              <span className="rounded-md bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                {pair.left}
              </span>
              <select
                disabled={!canAnswer || !!result}
                value={pairs[pair.left] ?? ''}
                onChange={(event) =>
                  setPairs((prev) => ({ ...prev, [pair.left]: event.target.value }))
                }
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">{t.exercise.chooseAnswer}</option>
                {shuffledRights.map((p) => (
                  <option key={p.right} value={p.right}>
                    {p.right}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <Button
            disabled={!canAnswer || !!result || Object.keys(pairs).length < matchPairs.length}
            onClick={() => submitAnswer({ pairs })}
          >
            {t.exercise.submitMatch}
          </Button>
        </div>
      )}

      {exercise.type === 'writing' && (
        <div className="mt-4 space-y-3">
          <textarea
            value={text}
            disabled={!canAnswer || !!status}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm leading-6 outline-none focus:border-blue-600"
            placeholder={t.writing.placeholder}
          />
          <Button disabled={!canAnswer || !!status || text.trim().length < 10} onClick={submitWriting}>
            {t.exercise.sendAiWriting}
          </Button>
        </div>
      )}

      {exercise.type === 'speaking' && (
        <div className="mt-4 space-y-3">
          <input
            type="file"
            accept="audio/*"
            disabled={!canAnswer || !!status}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) submitSpeakingFile(file);
            }}
            className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <p className="text-xs text-slate-500">{t.exercise.uploadAudioHint}</p>
        </div>
      )}

      {!canAnswer && (
        <p className="mt-3 text-xs font-semibold text-slate-400">{t.exercise.loginRequired}</p>
      )}
      {result && (
        <div
          className={`mt-4 rounded-md border p-3 text-sm ${
            result.isCorrect
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <p className="font-semibold">
            {result.isCorrect ? t.exercise.correct : t.exercise.incorrect} ({result.score}/{result.maxScore})
          </p>
          {!result.isCorrect && result.normalizedAnswer && (
            <p className="mt-1 text-xs">
              {t.exercise.answer}: <span className="font-semibold">{result.normalizedAnswer}</span>
            </p>
          )}
          {result.explanation && (
            <p className="mt-1 text-xs text-slate-600">{result.explanation}</p>
          )}
          {!compact && (
            <button onClick={resetLocal} className="mt-2 text-xs font-semibold underline">
              {t.common.retry}
            </button>
          )}
        </div>
      )}
      {status && <p className="mt-3 text-sm font-semibold text-blue-700">{status}</p>}
      {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
    </article>
  );
}
