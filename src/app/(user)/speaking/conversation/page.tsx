'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, RotateCcw, Sparkles, MessageSquare } from 'lucide-react';
import {
  conversationApi,
  type ConversationSession,
  type TurnFeedback,
} from '@/features/conversation/api';
import { Button, Card, SpeakButton } from '@/components/ui';
import { useI18n } from '@/i18n';

const SCENARIOS = ['cafe', 'travel', 'interview', 'business', 'daily'] as const;

export default function ConversationPage() {
  const { t } = useI18n();
  const scenarios = t.conversation.scenarios as Record<string, string>;
  const metrics = t.conversation.metrics as Record<string, string>;
  const [session, setSession] = useState<ConversationSession | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  async function start(scenario: string) {
    setBusy(true);
    try {
      setSession(await conversationApi.create(scenario));
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (!session || !text.trim()) return;
    const value = text.trim();
    setText('');
    setBusy(true);
    try {
      const res = await conversationApi.addTurn(session.id, value);
      setSession((prev) =>
        prev
          ? {
              ...prev,
              turns: [
                ...prev.turns,
                { ...res.userTurn, feedback: res.feedback },
                res.assistantTurn,
              ],
            }
          : prev,
      );
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (!session) return;
    setBusy(true);
    try {
      setSession(await conversationApi.finish(session.id));
    } finally {
      setBusy(false);
    }
  }

  // ----- Chọn tình huống -----
  if (!session) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
          Speaking
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">{t.conversation.title}</h1>
        <p className="mt-2 text-slate-600">{t.conversation.subtitle}</p>

        <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t.conversation.chooseScenario}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {SCENARIOS.map((s) => (
            <button
              key={s}
              disabled={busy}
              onClick={() => start(s)}
              className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md disabled:opacity-60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                <MessageSquare className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-semibold text-slate-900">{scenarios[s] ?? s}</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  const finished = session.status === 'finished';

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            {scenarios[session.scenario] ?? session.scenario}
          </p>
          <h1 className="text-2xl font-bold text-slate-950">{t.conversation.title}</h1>
        </div>
        <Button variant="secondary" onClick={() => setSession(null)}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          {t.conversation.newConversation}
        </Button>
      </div>

      {/* Chat */}
      <div className="mt-6 space-y-4">
        {session.turns.map((turn) => (
          <motion.div
            key={turn.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className={turn.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div className="max-w-[85%]">
              <div
                className={`flex items-start gap-2 rounded-2xl px-4 py-2.5 text-sm leading-6 ${
                  turn.role === 'user'
                    ? 'rounded-br-sm bg-blue-700 text-white'
                    : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800 shadow-sm'
                }`}
              >
                <span className="min-w-0">{turn.text}</span>
                {turn.role === 'assistant' && (
                  <SpeakButton text={turn.text} className="mt-0.5 shrink-0" />
                )}
              </div>
              {turn.feedback && <TurnFeedbackCard feedback={turn.feedback} metrics={metrics} t={t} />}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary khi kết thúc */}
      {finished && session.summary && (
        <Card className="mt-6 border-teal-200 bg-teal-50/40">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-700" aria-hidden />
            <h2 className="font-semibold text-slate-950">{t.conversation.summary}</h2>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {(
              [
                'pronunciation',
                'fluency',
                'grammar',
                'vocabulary',
                'naturalness',
                'taskCompletion',
              ] as const
            ).map((k) => (
              <div key={k} className="rounded-md border border-slate-200 bg-white p-2 text-center">
                <p className="text-[11px] text-slate-500">{metrics[k]}</p>
                <p className="text-lg font-bold text-slate-950">{session.summary![k]}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-600">
            {t.conversation.mistakes}: <span className="font-semibold">{session.summary.mistakes}</span>
          </p>
        </Card>
      )}

      {/* Input */}
      {!finished && (
        <div className="sticky bottom-4 mt-6 rounded-lg border border-slate-200 bg-white p-2 shadow-md">
          <div className="flex items-end gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder={t.conversation.yourTurn}
              className="min-h-10 flex-1 resize-none rounded-md px-3 py-2 text-sm outline-none"
            />
            <Button onClick={send} loading={busy} disabled={!text.trim()}>
              <Send className="h-4 w-4" aria-hidden />
              {t.conversation.send}
            </Button>
          </div>
          <div className="mt-2 flex justify-end">
            <Button variant="ghost" onClick={finish} disabled={busy}>
              {t.conversation.finish}
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

function TurnFeedbackCard({
  feedback,
  metrics,
  t,
}: {
  feedback: TurnFeedback;
  metrics: Record<string, string>;
  t: ReturnType<typeof useI18n>['t'];
}) {
  const corrections = feedback.corrections ?? [];
  return (
    <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {t.conversation.feedback}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {(
          ['pronunciation', 'fluency', 'grammar', 'vocabulary', 'naturalness'] as const
        ).map((k) => {
          const score = feedback[`${k}Score` as keyof TurnFeedback] as number;
          return (
            <span
              key={k}
              className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                score >= 7
                  ? 'bg-emerald-50 text-emerald-700'
                  : score >= 5
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-red-50 text-red-700'
              }`}
            >
              {metrics[k]} {score}
            </span>
          );
        })}
      </div>
      {corrections.length > 0 && (
        <div className="mt-2 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {t.conversation.corrections}
          </p>
          {corrections.map((c, i) => (
            <div key={i} className="text-xs">
              <span className="text-red-600 line-through">{c.original}</span>{' '}
              <span className="font-semibold text-emerald-700">→ {c.suggestion}</span>
              {c.explanation && <p className="text-slate-500">{c.explanation}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
