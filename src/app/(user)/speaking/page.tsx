'use client';

import { useEffect, useState } from 'react';
import { speakingApi, type SpeakingSubmission } from '@/features/speaking/api';
import { uploadsApi } from '@/features/uploads/api';
import { useAuth } from '@/features/auth/auth-context';
import {
  SpeechRecorder,
  type RecordedSpeech,
} from '@/features/speaking/components/speech-recorder';
import { Alert, Button, Card, Spinner } from '@/components/ui';
import { ApiError } from '@/lib/api-client';
import { useI18n } from '@/i18n';

const LANG_BCP47: Record<string, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
  vi: 'vi-VN',
};

export default function SpeakingPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [prompt, setPrompt] = useState(t.speaking.templates[0]);
  const [items, setItems] = useState<SpeakingSubmission[]>([]);
  const [recorded, setRecorded] = useState<RecordedSpeech | null>(null);
  const [transcript, setTranscript] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const lang = LANG_BCP47[user?.targetLanguage ?? 'en'] ?? 'en-US';

  useEffect(() => {
    setPrompt((current) => (current ? current : t.speaking.templates[0]));
  }, [t.speaking.templates]);

  async function refresh() {
    setItems(await speakingApi.mine());
  }

  useEffect(() => {
    refresh()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleRecorded(r: RecordedSpeech) {
    setRecorded(r);
    setTranscript(r.transcript);
  }

  async function submit() {
    if (!recorded) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded = await uploadsApi.upload(recorded.file);
      await speakingApi.submit({
        prompt,
        audioUrl: uploaded.url,
        mimeType: uploaded.mimeType,
        durationSeconds: recorded.durationSeconds,
        transcript: transcript.trim() || undefined,
        targetLanguage: user?.targetLanguage,
      });
      setRecorded(null);
      setTranscript('');
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.speaking.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            Web_Lyn Lab
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">
            {t.speaking.title}
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600">{t.speaking.subtitle}</p>

          <a
            href="/speaking/conversation"
            className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50 p-4 transition hover:border-teal-300 hover:bg-teal-100"
          >
            <span>
              <span className="block font-semibold text-teal-900">{t.conversation.title}</span>
              <span className="block text-sm text-teal-700">{t.conversation.subtitle}</span>
            </span>
            <span className="shrink-0 rounded-md bg-teal-700 px-3 py-1.5 text-sm font-semibold text-white">
              {t.conversation.start}
            </span>
          </a>

          <Card className="mt-6">
            <div className="flex flex-wrap gap-2">
              {t.speaking.templates.map((template) => (
                <button
                  key={template}
                  onClick={() => setPrompt(template)}
                  className={`rounded-md border px-3 py-2 text-left text-xs font-semibold transition ${
                    prompt === template
                      ? 'border-teal-700 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {template}
                </button>
              ))}
            </div>

            <label className="mt-5 block text-sm font-semibold text-slate-800">
              {t.speaking.prompt}
            </label>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />

            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <SpeechRecorder lang={lang} onRecorded={handleRecorded} />
            </div>

            {recorded && (
              <div className="mt-5 space-y-4 border-t border-slate-200 pt-5">
                <audio controls src={recorded.url} className="w-full" />
                <div className="grid gap-2">
                  <label className="block text-sm font-semibold text-slate-800">
                    {t.speaking.transcript}
                  </label>
                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    rows={4}
                    placeholder={t.speaking.transcriptHint}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm leading-6 outline-none focus:border-teal-600"
                  />
                </div>
                {error && <Alert tone="error">{error}</Alert>}
                <Button onClick={submit} disabled={busy || !transcript.trim()}>
                  {busy ? t.speaking.submitting : t.speaking.submit}
                </Button>
              </div>
            )}
          </Card>
        </section>

        <aside>
          <Card className="sticky top-24">
            <h2 className="font-semibold text-slate-950">{t.speaking.history}</h2>
            {loading ? (
              <div className="mt-4">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">{t.speaking.empty}</p>
            ) : (
              <div className="mt-3 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                        {item.prompt}
                      </p>
                      <StatusBadge status={item.status} />
                    </div>
                    {item.transcript && (
                      <p className="mt-2 rounded-md bg-slate-50 p-2 text-sm text-slate-600">
                        "{item.transcript}"
                      </p>
                    )}
                    {item.feedback && (
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                        <Score label={t.speaking.pronunciation} value={item.feedback.pronunciationScore} />
                        <Score label={t.speaking.fluency} value={item.feedback.fluencyScore} />
                        <Score label={t.speaking.accuracy} value={item.feedback.accuracyScore} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </aside>
      </div>
    </main>
  );

  function StatusBadge({ status }: { status: string }) {
    const map: Record<string, string> = {
      reviewed: 'bg-emerald-100 text-emerald-700',
      pending: 'bg-amber-100 text-amber-700',
      transcribing: 'bg-amber-100 text-amber-700',
      failed: 'bg-red-100 text-red-700',
    };
    const label: Record<string, string> = {
      reviewed: t.speaking.reviewed,
      pending: t.speaking.processing,
      transcribing: t.speaking.processing,
      failed: t.speaking.failed,
    };
    return (
      <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold ${map[status] ?? 'bg-slate-100 text-slate-600'}`}>
        {label[status] ?? status}
      </span>
    );
  }
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-slate-50 p-2">
      <p className="truncate text-slate-500">{label}</p>
      <p className="mt-1 font-bold text-slate-950">{value}/10</p>
    </div>
  );
}
