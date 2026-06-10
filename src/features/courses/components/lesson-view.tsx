'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '@/features/auth/auth-context';
import { progressApi } from '@/features/progress/api';
import { srsApi } from '@/features/srs/api';
import { gamificationApi } from '@/features/gamification/api';
import { Button, Card, Spinner, SpeakButton } from '@/components/ui';
import { useI18n } from '@/i18n';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/tts';
import { coursesApi } from '../api';
import type { Lesson } from '../types';
import { ExerciseCard } from './exercise-card';
import { FlashcardDeck } from './flashcard-deck';
import { MiniQuiz } from './activities/mini-quiz';
import { ArrangeQuiz } from './activities/arrange-quiz';
import { MatchQuiz } from './activities/match-quiz';
import {
  genTrueFalse,
  genTfSentence,
  genListen,
  genFill,
  genTranslate,
  genComprehensive,
  genDialogueComplete,
} from './activities/generators';

type View =
  | 'hub'
  | 'vocab'
  | 'quick'
  | 'grammar'
  | 'dialogue'
  | 'reading'
  | 'flashcard'
  | 'practice'
  | 'truefalse'
  | 'tfsentence'
  | 'fill'
  | 'listen'
  | 'match'
  | 'arrange'
  | 'translate'
  | 'test'
  | 'dialogueq'
  | 'readingq'
  | 'done';

export function LessonView({ lessonId }: { lessonId: string }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [view, setView] = useState<View>('hub');
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [savedWords, setSavedWords] = useState<Record<string, boolean>>({});
  const [showTranscript, setShowTranscript] = useState(false);

  // Trạng thái luyện tập
  const [step, setStep] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [graded, setGraded] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [nextRegen, setNextRegen] = useState(0);
  const [combo, setCombo] = useState(0);
  const [failed, setFailed] = useState(false);
  const xpStartRef = useRef(0);

  useEffect(() => {
    coursesApi.getLesson(lessonId).then((loaded) => {
      setLesson(loaded);
      if (user) {
        progressApi.startLesson(lessonId).catch(() => {});
        gamificationApi.me().then((me) => { xpStartRef.current = me.profile?.totalXp ?? 0; }).catch(() => {});
        gamificationApi.hearts().then((s) => { setHearts(s.hearts); setNextRegen(s.nextRegenSeconds); }).catch(() => {});
      }
    });
  }, [lessonId, user]);

  function markVisited(key: string) {
    setVisited((prev) => new Set(prev).add(key));
  }

  async function saveWord(id: string) {
    try {
      await srsApi.save(id);
      setSavedWords((prev) => ({ ...prev, [id]: true }));
    } catch { /* bỏ qua */ }
  }

  function handleAnswered(isCorrect: boolean | null) {
    setAnswered(true);
    if (isCorrect === true) { setCorrect((c) => c + 1); setGraded((g) => g + 1); setCombo((c) => c + 1); sfx.correct(); }
    else if (isCorrect === false) {
      setGraded((g) => g + 1); setCombo(0); setHearts((h) => Math.max(0, h - 1)); sfx.wrong();
      gamificationApi.loseHeart().then((s) => { setHearts(s.hearts); setNextRegen(s.nextRegenSeconds); }).catch(() => {});
    } else { sfx.neutral(); }
  }

  function nextStep() {
    const exercises = lesson?.exercises ?? [];
    if (hearts <= 0) { void finish(true); return; }
    if (step + 1 < exercises.length) { setStep((s) => s + 1); setAnswered(false); }
    else void finish(false);
  }

  async function finish(isFailed: boolean) {
    setFailed(isFailed);
    setCompleting(true);
    const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : 100;
    try {
      if (user && !isFailed) {
        await progressApi.completeLesson(lessonId, accuracy);
        const me = await gamificationApi.me().catch(() => null);
        if (me) setXpEarned(Math.max(0, (me.profile?.totalXp ?? 0) - xpStartRef.current));
      }
    } catch { /* vẫn hiển thị kết quả */ }
    finally {
      if (isFailed) sfx.wrong(); else sfx.complete();
      setCompleting(false);
      setView('done');
    }
  }

  function startPractice() {
    setStep(0); setAnswered(false); setCorrect(0); setGraded(0); setCombo(0); setFailed(false);
    setView('practice');
    if (user) gamificationApi.hearts().then((s) => { setHearts(s.hearts); setNextRegen(s.nextRegenSeconds); }).catch(() => {});
  }

  if (!lesson) return <Spinner />;
  const content = lesson.content as Record<string, unknown> | null;
  const c = (content ?? {}) as {
    intro?: string; objectives?: string[]; blocks?: { type?: string; title?: string; text: string }[];
    grammarNotes?: { title: string; explanation: string; examples?: string[] }[];
    dialogues?: { speaker: string; text: string; translation?: string }[];
    readingPassages?: { title: string; body: string }[];
    transcript?: string | null; audio?: { url: string; title?: string };
    commonMistakes?: { wrong: string; correct: string; note?: string }[];
  };
  const exercises = lesson.exercises ?? [];
  const vocab = lesson.vocabulary ?? [];

  // ----- Danh sách hoạt động (Đợt 1-3) -----
  const withExample = vocab.filter((w) => w.example);
  const arrangeable = vocab.filter(
    (w) => w.example && w.example.replace(/[.,!?]/g, '').trim().split(/\s+/).length >= 3,
  );
  const activities = [
    { key: 'vocab', phase: 'learn', icon: '📖', label: t.player.actVocab, available: vocab.length > 0 },
    { key: 'quick', phase: 'learn', icon: '⚡', label: t.player.actQuickMemorize, available: vocab.length > 0 },
    { key: 'flashcard', phase: 'learn', icon: '📇', label: t.player.actFlashcard, available: vocab.length > 0 },
    { key: 'grammar', phase: 'learn', icon: '📘', label: t.player.actGrammar, available: (c.grammarNotes?.length ?? 0) > 0 || (c.commonMistakes?.length ?? 0) > 0 },
    { key: 'dialogue', phase: 'learn', icon: '💬', label: t.player.actDialogue, available: (c.dialogues?.length ?? 0) > 0 },
    { key: 'reading', phase: 'learn', icon: '📰', label: t.player.actReading, available: (c.readingPassages?.length ?? 0) > 0 || (c.blocks?.length ?? 0) > 0 },
    { key: 'listen', phase: 'practice', icon: '🎧', label: t.player.actListen, available: vocab.length >= 3 },
    { key: 'truefalse', phase: 'practice', icon: '⚖️', label: t.player.actTrueFalse, available: vocab.length >= 2 },
    { key: 'tfsentence', phase: 'practice', icon: '📝', label: t.player.actTfSentence, available: withExample.length >= 2 },
    { key: 'fill', phase: 'practice', icon: '✏️', label: t.player.actFill, available: withExample.length >= 2 },
    { key: 'match', phase: 'practice', icon: '🔗', label: t.player.actMatch, available: vocab.length >= 2 },
    { key: 'arrange', phase: 'practice', icon: '🧩', label: t.player.actArrange, available: arrangeable.length >= 1 },
    { key: 'translate', phase: 'practice', icon: '🌐', label: t.player.actTranslate, available: vocab.length > 0 },
    { key: 'practice', phase: 'practice', icon: '🎯', label: t.player.actPractice, available: exercises.length > 0 },
    { key: 'test', phase: 'review', icon: '🏆', label: t.player.actTest, available: vocab.length >= 3 },
  ].filter((a) => a.available);

  const phases: { id: string; label: string; desc: string; tone: string }[] = [
    { id: 'learn', label: t.player.stepLearn, desc: t.player.stepLearnDesc, tone: 'bg-blue-700' },
    { id: 'practice', label: t.player.stepPractice, desc: t.player.stepPracticeDesc, tone: 'bg-teal-700' },
    { id: 'review', label: t.player.stepReview, desc: t.player.stepReviewDesc, tone: 'bg-amber-600' },
  ];

  // ===== Màn hoàn thành luyện tập =====
  if (view === 'done') {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="mx-auto max-w-md py-10 text-center">
        <motion.div initial={{ rotate: -10, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br text-5xl shadow-lg ${failed ? 'from-red-400 to-red-500' : 'from-emerald-400 to-teal-500'}`}>
          {failed ? '😵' : '🎉'}
        </motion.div>
        <h1 className="mt-6 text-3xl font-black text-slate-950">{failed ? t.player.outOfHeartsTitle : t.player.finishTitle}</h1>
        <p className="mt-2 text-slate-600">{failed ? t.player.outOfHearts : t.player.greatJob}</p>
        {!failed && (
          <div className="mt-8 grid grid-cols-3 gap-3">
            <ResultStat label={t.player.xpEarned} value={`+${xpEarned}`} tone="amber" />
            <ResultStat label={t.player.accuracy} value={`${graded > 0 ? Math.round((correct / graded) * 100) : 100}%`} tone="emerald" />
            <ResultStat label={t.player.correctCount} value={`${correct}/${graded || exercises.length}`} tone="blue" />
          </div>
        )}
        <div className="mt-8 flex flex-col gap-3">
          {failed ? (
            <Button onClick={startPractice}>{t.player.retryLesson}</Button>
          ) : (
            <>
              <Button onClick={() => router.push('/learning-path')}>{t.player.backToCourse}</Button>
              <Button variant="secondary" onClick={() => { markVisited('practice'); setView('hub'); }}>{t.player.back}</Button>
            </>
          )}
        </div>
      </motion.div>
    );
  }

  // ===== Flashcard =====
  if (view === 'flashcard' && vocab.length > 0) {
    return <FlashcardDeck vocabulary={vocab} lang="en" onExit={() => { markVisited('flashcard'); setView('hub'); }} />;
  }

  // ===== Luyện tập từng bước =====
  if (view === 'practice') {
    const exercise = exercises[step];
    const progressPct = exercises.length > 0 ? Math.round(((step + (answered ? 1 : 0)) / exercises.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('hub')} aria-label={t.player.back} className="text-2xl text-slate-400 hover:text-slate-700">✕</button>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500" animate={{ width: `${progressPct}%` }} transition={{ duration: 0.4 }} />
          </div>
          <span className="flex items-center gap-1 text-lg font-bold text-red-500">❤️ <span className="text-sm text-slate-600">{hearts}</span></span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-400">{step + 1}/{exercises.length}</span>
          <AnimatePresence>
            {combo >= 2 && (
              <motion.span key={combo} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">🔥 {combo} {t.player.combo}</motion.span>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={exercise.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} className="mt-8">
            <ExerciseCard exercise={exercise} canAnswer={!!user} compact onAnswered={handleAnswered} />
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex justify-between">
          <Button variant="ghost" onClick={nextStep}>{t.player.skip}</Button>
          {answered && (
            <Button variant="success" onClick={nextStep} disabled={completing}>
              {completing ? t.player.saving : step + 1 < exercises.length ? t.player.next : t.player.finish}
            </Button>
          )}
        </div>
      </div>
    );
  }

  // ===== Drill tự sinh (Đợt 2-3) =====
  if (view === 'truefalse') {
    return <MiniQuiz title={`⚖️ ${t.player.actTrueFalse}`} questions={genTrueFalse(vocab)} onExit={() => { markVisited('truefalse'); setView('hub'); }} />;
  }
  if (view === 'tfsentence') {
    return <MiniQuiz title={`📝 ${t.player.actTfSentence}`} questions={genTfSentence(vocab)} onExit={() => { markVisited('tfsentence'); setView('hub'); }} />;
  }
  if (view === 'listen') {
    return <MiniQuiz title={`🎧 ${t.player.actListen}`} questions={genListen(vocab, 'en')} onExit={() => { markVisited('listen'); setView('hub'); }} />;
  }
  if (view === 'fill') {
    return <MiniQuiz title={`✏️ ${t.player.actFill}`} questions={genFill(vocab)} onExit={() => { markVisited('fill'); setView('hub'); }} />;
  }
  if (view === 'translate') {
    return <MiniQuiz title={`🌐 ${t.player.actTranslate}`} questions={genTranslate(vocab)} onExit={() => { markVisited('translate'); setView('hub'); }} />;
  }
  if (view === 'match') {
    return <MatchQuiz pairs={vocab.map((w) => ({ word: w.word, meaning: w.meaning }))} onExit={() => { markVisited('match'); setView('hub'); }} />;
  }
  if (view === 'arrange') {
    return <ArrangeQuiz sentences={vocab.map((w) => w.example).filter((e): e is string => !!e)} onExit={() => { markVisited('arrange'); setView('hub'); }} />;
  }
  if (view === 'test') {
    return <MiniQuiz title={`🏆 ${t.player.actTest}`} questions={genComprehensive(vocab, 'en')} onExit={() => { markVisited('test'); setView('hub'); }} />;
  }
  if (view === 'dialogueq') {
    return <MiniQuiz title={`💬 ${t.player.dialoguePractice}`} questions={genDialogueComplete(c.dialogues ?? [])} onExit={() => setView('dialogue')} />;
  }
  if (view === 'readingq') {
    return <MiniQuiz title={`📰 ${t.player.readingQuestions}`} questions={genComprehensive(vocab, 'en')} onExit={() => setView('reading')} />;
  }

  // ===== Nhớ nhanh từ =====
  if (view === 'quick' && vocab.length > 0) {
    return <QuickMemorize vocab={vocab} onExit={() => { markVisited('quick'); setView('hub'); }} t={t} />;
  }

  // ===== Các hoạt động nội dung (vocab / grammar / dialogue / reading) =====
  if (view !== 'hub') {
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => setView('hub')} className="text-sm font-semibold text-blue-700 hover:underline">← {t.player.back}</button>

        {view === 'vocab' && (
          <section className="mt-4">
            <h2 className="text-2xl font-bold text-slate-950">{t.player.actVocab}</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {vocab.map((w) => (
                <Card key={w.id} className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-semibold text-slate-950">{w.word}</span>
                    <SpeakButton text={w.word} lang="en" />
                    {w.phonetic && <span className="text-sm text-slate-400">{w.phonetic}</span>}
                    {w.partOfSpeech && <span className="text-xs text-slate-400">({w.partOfSpeech})</span>}
                  </div>
                  <p className="mt-1 text-slate-700">{w.meaning}</p>
                  {w.example && <p className="mt-1 text-sm italic text-slate-500">{w.example}</p>}
                  {user && (
                    <button onClick={() => saveWord(w.id)} disabled={savedWords[w.id]} className="mt-3 rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 disabled:opacity-50">
                      {savedWords[w.id] ? t.lesson.saved : t.lesson.saveWord}
                    </button>
                  )}
                </Card>
              ))}
            </div>
          </section>
        )}

        {view === 'grammar' && (
          <section className="mt-4 space-y-4">
            <h2 className="text-2xl font-bold text-slate-950">{t.player.actGrammar}</h2>
            {c.grammarNotes?.map((note) => (
              <Card key={note.title}>
                <h3 className="font-semibold text-slate-950">{note.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{note.explanation}</p>
                {note.examples && (
                  <ul className="mt-3 space-y-1 text-sm text-slate-600">
                    {note.examples.map((ex) => (
                      <li key={ex} className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2">
                        <SpeakButton text={ex} lang="en" /> {ex}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ))}
            {c.commonMistakes && c.commonMistakes.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-950">{t.lesson.commonMistakes}</h3>
                {c.commonMistakes.map((m) => (
                  <div key={m.wrong} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                    <p><span className="font-semibold text-red-600">✗</span> {m.wrong}</p>
                    <p><span className="font-semibold text-emerald-700">✓</span> {m.correct}</p>
                    {m.note && <p className="mt-1 text-amber-800">{m.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {view === 'dialogue' && (
          <section className="mt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-950">{t.player.actDialogue}</h2>
              {(c.dialogues?.length ?? 0) >= 2 && (
                <Button onClick={() => setView('dialogueq')}>▶ {t.player.dialoguePractice}</Button>
              )}
            </div>
            {c.audio?.url && <audio controls className="mt-3 w-full" src={c.audio.url} />}
            <div className="mt-4 space-y-2">
              {c.dialogues?.map((line, i) => (
                <div key={`${line.speaker}-${i}`} className={`flex ${i % 2 ? 'justify-end' : 'justify-start'}`}>
                  <div className="max-w-[80%] rounded-2xl border border-slate-200 bg-white p-3">
                    <p className="text-xs font-semibold text-blue-700">{line.speaker}</p>
                    <p className="flex items-center gap-2 text-slate-800">{line.text} <SpeakButton text={line.text} lang="en" /></p>
                    {line.translation && <p className="text-sm text-slate-400">{line.translation}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {view === 'reading' && (
          <section className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold text-slate-950">{t.player.actReading}</h2>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() =>
                    speak(
                      [
                        ...(c.readingPassages?.map((p) => p.body) ?? []),
                        ...(c.blocks?.map((b) => b.text) ?? []),
                      ].join('. '),
                      'en',
                    )
                  }
                >
                  🔊 {t.player.listenAll}
                </Button>
                {vocab.length >= 3 && (
                  <Button onClick={() => setView('readingq')}>❓ {t.player.readingQuestions}</Button>
                )}
              </div>
            </div>
            {c.objectives && c.objectives.length > 0 && (
              <Card className="border-blue-100 bg-blue-50">
                <h3 className="font-semibold text-blue-950">{t.lesson.objectives}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-blue-950">
                  {c.objectives.map((o) => <li key={o}>{o}</li>)}
                </ul>
              </Card>
            )}
            {c.blocks?.map((b, i) => (
              <Card key={`${b.title}-${i}`}>
                {b.title && <h3 className="font-semibold text-slate-950">{b.title}</h3>}
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{b.text}</p>
              </Card>
            ))}
            {c.readingPassages?.map((p) => (
              <Card key={p.title}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-950">{p.title}</h3>
                  <SpeakButton text={p.body} lang="en" />
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{p.body}</p>
              </Card>
            ))}
            {c.transcript && (
              <Card>
                <button onClick={() => setShowTranscript((v) => !v)} className="font-semibold text-blue-700">
                  {showTranscript ? t.lesson.hideTranscript : t.lesson.showTranscript}
                </button>
                {showTranscript && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{c.transcript}</p>}
              </Card>
            )}
          </section>
        )}

        <div className="mt-6">
          <Button variant="success" onClick={() => { markVisited(view); setView('hub'); }}>✓ {t.player.markDone}</Button>
        </div>
      </div>
    );
  }

  // ===== HUB =====
  return (
    <div className="mx-auto max-w-3xl">
      <header className="overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 to-teal-700 p-6 text-white shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">{lesson.lessonType}</p>
        <h1 className="mt-2 text-3xl font-black">{lesson.title}</h1>
        {(lesson.description || c.intro) && <p className="mt-2 text-blue-50">{lesson.description ?? c.intro}</p>}
        {user && (
          <p className="mt-3 text-sm font-semibold text-rose-100">
            ❤️ {hearts}/5
            {hearts < 5 && nextRegen > 0 && <span className="ml-1 font-normal text-blue-100">({t.daily.regenIn} ~{Math.ceil(nextRegen / 60)}′)</span>}
          </p>
        )}
      </header>

      <div className="mt-6 space-y-7">
        {phases.map((ph, pi) => {
          const items = activities.filter((a) => a.phase === ph.id);
          if (items.length === 0) return null;
          const doneCount = items.filter((a) => visited.has(a.key)).length;
          return (
            <section key={ph.id}>
              <div className="flex items-center gap-3">
                <span className={`flex h-8 w-8 items-center justify-center rounded-md text-sm font-black text-white ${ph.tone}`}>
                  {pi + 1}
                </span>
                <div className="min-w-0">
                  <h2 className="font-bold text-slate-950">{ph.label}</h2>
                  <p className="text-xs text-slate-500">{ph.desc}</p>
                </div>
                <span className="ml-auto text-xs font-semibold text-slate-400">
                  {doneCount}/{items.length}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {items.map((a) => {
                  const done = visited.has(a.key);
                  return (
                    <button
                      key={a.key}
                      onClick={() => (a.key === 'practice' ? startPractice() : setView(a.key as View))}
                      className={`group flex items-center gap-4 rounded-lg border p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md ${
                        done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xl">{a.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-slate-900">{a.label}</span>
                        {done && <span className="text-xs font-semibold text-emerald-600">✓ {t.player.activityDone}</span>}
                      </span>
                      <span className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500">›</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Bài học không có bài tập: cho phép đánh dấu hoàn thành */}
      {user && exercises.length === 0 && (
        <div className="mt-6">
          <Button variant="success" onClick={() => void finish(false)} disabled={completing}>
            {completing ? t.player.saving : t.lesson.completeLesson}
          </Button>
        </div>
      )}
    </div>
  );
}

function QuickMemorize({
  vocab,
  onExit,
  t,
}: {
  vocab: Lesson['vocabulary'];
  onExit: () => void;
  t: ReturnType<typeof useI18n>['t'];
}) {
  const list = vocab ?? [];
  const [i, setI] = useState(0);
  const w = list[i];
  useEffect(() => { if (w) speak(w.word, 'en'); }, [i, w]);
  if (!w) return null;
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-4">
        <button onClick={onExit} className="text-2xl text-slate-400 hover:text-slate-700">✕</button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.round((i / list.length) * 100)}%` }} />
        </div>
        <span className="text-sm font-bold text-slate-500">{i + 1}/{list.length}</span>
      </div>
      <Card className="mt-8 p-8 text-center">
        <p className="text-4xl font-black text-slate-950">{w.word}</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          {w.phonetic && <span className="text-lg text-blue-600">{w.phonetic}</span>}
          <SpeakButton text={w.word} lang="en" className="text-xl" />
        </div>
        <p className="mt-4 text-xl font-semibold text-slate-800">{w.meaning}</p>
        {w.example && <p className="mt-3 italic text-slate-500">{w.example}</p>}
      </Card>
      <div className="mt-6 flex justify-between">
        <Button variant="secondary" disabled={i === 0} onClick={() => setI((v) => v - 1)}>←</Button>
        {i + 1 < list.length ? (
          <Button onClick={() => setI((v) => v + 1)}>{t.player.next}</Button>
        ) : (
          <Button variant="success" onClick={onExit}>✓ {t.player.markDone}</Button>
        )}
      </div>
    </div>
  );
}

function ResultStat({ label, value, tone }: { label: string; value: string; tone: 'amber' | 'emerald' | 'blue' }) {
  const tones = {
    amber: 'border-amber-300 bg-amber-50 text-amber-700',
    emerald: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    blue: 'border-blue-300 bg-blue-50 text-blue-700',
  };
  return (
    <div className={`rounded-xl border-2 p-4 ${tones[tone]}`}>
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-1 text-xs font-semibold">{label}</p>
    </div>
  );
}
