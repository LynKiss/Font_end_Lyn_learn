'use client';

import { useEffect, useMemo, useState } from 'react';
import { writingApi, type WritingSubmission } from '@/features/writing/api';
import { Alert, Button, Card, Spinner } from '@/components/ui';
import { ApiError } from '@/lib/api-client';
import { useI18n } from '@/i18n';

const rubricKeys = ['overallScore', 'grammarScore', 'vocabularyScore', 'coherenceScore'] as const;

export default function WritingPage() {
  const { t } = useI18n();
  const [prompt, setPrompt] = useState(t.writing.templates[0]);
  const [content, setContent] = useState('');
  const [items, setItems] = useState<WritingSubmission[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPrompt((current) => (current ? current : t.writing.templates[0]));
  }, [t.writing.templates]);

  async function refresh() {
    const data = await writingApi.mine();
    setItems(data);
    setSelectedId((current) => current ?? data[0]?.id ?? null);
  }

  useEffect(() => {
    refresh()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const saved = await writingApi.submit({ prompt, content });
      setContent('');
      await refresh();
      setSelectedId(saved.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.writing.failed);
    } finally {
      setBusy(false);
    }
  }

  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content],
  );
  const selected = items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Web_Lyn Lab
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">
            {t.writing.title}
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600">{t.writing.subtitle}</p>

          <Card className="mt-6">
            <div className="flex flex-wrap gap-2">
              {t.writing.templates.map((template) => (
                <button
                  key={template}
                  onClick={() => setPrompt(template)}
                  className={`rounded-md border px-3 py-2 text-left text-xs font-semibold transition ${
                    prompt === template
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {template}
                </button>
              ))}
            </div>

            <label className="mt-5 block text-sm font-semibold text-slate-800">
              {t.writing.prompt}
            </label>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
            />

            <div className="mt-4 flex items-center justify-between gap-3">
              <label className="block text-sm font-semibold text-slate-800">
                {t.writing.content}
              </label>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                {wordCount} {t.writing.wordCount}
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={12}
              placeholder={t.writing.placeholder}
              className="mt-1 w-full resize-y rounded-md border border-slate-300 px-3 py-2 text-sm leading-6 outline-none focus:border-blue-600"
            />

            {error && (
              <div className="mt-3">
                <Alert tone="error">{error}</Alert>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button disabled={busy || content.trim().length < 10} onClick={submit}>
                {busy ? t.writing.submitting : t.writing.submit}
              </Button>
              <span className="text-xs text-slate-500">
                {t.writing.rubric}: overall, grammar, vocabulary, coherence.
              </span>
            </div>
          </Card>
        </section>

        <aside className="space-y-4">
          <Card>
            <h2 className="font-semibold text-slate-950">{t.writing.history}</h2>
            {loading ? (
              <div className="mt-4">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">{t.writing.empty}</p>
            ) : (
              <div className="mt-3 space-y-2">
                {items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`block w-full rounded-md border px-3 py-2 text-left transition ${
                      selected?.id === item.id
                        ? 'border-blue-700 bg-blue-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                      {item.prompt}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.feedback
                        ? `${t.common.score}: ${item.feedback.overallScore}/10`
                        : item.status === 'failed'
                          ? t.writing.failed
                          : t.writing.processing}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Card>

          {selected && (
            <Card className="bg-slate-950 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
                {t.writing.rubric}
              </p>
              <h2 className="mt-2 line-clamp-2 font-semibold">{selected.prompt}</h2>
              {selected.feedback ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {rubricKeys.map((key) => (
                      <div key={key} className="rounded-md bg-white/10 p-3">
                        <p className="text-[11px] uppercase text-slate-300">
                          {key.replace('Score', '')}
                        </p>
                        <p className="mt-1 text-2xl font-bold">
                          {selected.feedback?.[key] ?? 0}/10
                        </p>
                      </div>
                    ))}
                  </div>
                  {selected.feedback.correctedText && (
                    <div className="mt-4 rounded-md bg-white/10 p-3">
                      <p className="text-xs font-semibold text-slate-200">
                        {t.writing.correctedText}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-100">
                        {selected.feedback.correctedText}
                      </p>
                    </div>
                  )}
                  <FeedbackDetail value={selected.feedback.feedback} t={t} />
                </>
              ) : (
                <p className="mt-4 text-sm text-slate-300">
                  {selected.status === 'failed' ? t.writing.failed : t.writing.processing}
                </p>
              )}
            </Card>
          )}
        </aside>
      </div>
    </main>
  );
}

function FeedbackDetail({
  value,
  t,
}: {
  value: unknown;
  t: ReturnType<typeof useI18n>['t'];
}) {
  if (!value) return null;
  const obj =
    value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  const errors = (Array.isArray(obj?.feedback)
    ? obj!.feedback
    : Array.isArray(obj?.errors)
      ? obj!.errors
      : []) as unknown[];
  const nextSteps = (Array.isArray(obj?.nextSteps) ? obj!.nextSteps : []) as unknown[];

  // Không nhận diện được cấu trúc → hiển thị dạng văn bản gọn.
  if (errors.length === 0 && nextSteps.length === 0) {
    const raw = (obj?.rawFeedback as string) ?? (typeof value === 'string' ? value : null);
    if (!raw) return null;
    return (
      <div className="mt-4 rounded-md bg-white/10 p-3 text-sm leading-6 text-slate-100">
        {raw}
      </div>
    );
  }

  return (
    <>
      {errors.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            {t.writing.errorsTitle}
          </p>
          <div className="mt-2 space-y-2">
            {errors.map((e, i) => {
              const it = (e && typeof e === 'object' ? e : {}) as Record<string, unknown>;
              const original = String(it.original ?? it.wrong ?? '');
              const suggestion = String(it.suggestion ?? it.correct ?? '');
              const explanation = String(it.explanation ?? it.note ?? (typeof e === 'string' ? e : ''));
              return (
                <div key={i} className="rounded-md bg-white/10 p-3 text-sm">
                  {original && (
                    <p className="text-red-300 line-through">{original}</p>
                  )}
                  {suggestion && (
                    <p className="font-semibold text-emerald-300">{suggestion}</p>
                  )}
                  {explanation && <p className="mt-1 text-slate-200">{explanation}</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {nextSteps.length > 0 && (
        <div className="mt-4 rounded-md bg-white/10 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            {t.writing.nextSteps}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-100">
            {nextSteps.map((s, i) => (
              <li key={i}>{String(s)}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
