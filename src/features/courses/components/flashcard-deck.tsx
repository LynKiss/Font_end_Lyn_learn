'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, SpeakButton } from '@/components/ui';
import { useI18n } from '@/i18n';
import { speak } from '@/lib/tts';
import { sfx } from '@/lib/sfx';
import type { Vocabulary } from '../types';

export function FlashcardDeck({
  vocabulary,
  lang = 'en',
  onExit,
}: {
  vocabulary: Vocabulary[];
  lang?: string;
  onExit: () => void;
}) {
  const { t } = useI18n();
  const [cards, setCards] = useState<Vocabulary[]>(vocabulary);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [done, setDone] = useState(false);

  const card = cards[index];

  // Tự phát âm khi sang thẻ mới.
  useEffect(() => {
    if (card) speak(card.word, lang);
  }, [index, card, lang]);

  const progress = useMemo(
    () => Math.round((index / cards.length) * 100),
    [index, cards.length],
  );

  function next(isKnown: boolean) {
    if (isKnown) setKnown((k) => k + 1);
    if (index + 1 < cards.length) {
      setIndex((i) => i + 1);
      setFlipped(false);
    } else {
      sfx.complete();
      setDone(true);
    }
  }

  function shuffle() {
    setCards((prev) => [...prev].sort(() => Math.random() - 0.5));
    setIndex(0);
    setFlipped(false);
    setKnown(0);
    setDone(false);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 text-5xl shadow-lg">
          📇
        </div>
        <h1 className="mt-6 text-3xl font-black text-slate-950">{t.player.fcDoneTitle}</h1>
        <p className="mt-3 text-lg font-bold text-violet-700">
          {t.player.fcKnownLabel}: {known}/{cards.length}
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Button onClick={shuffle}>{t.player.shuffle}</Button>
          <Button variant="secondary" onClick={onExit}>
            {t.common.open}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-4">
        <button onClick={onExit} aria-label="✕" className="text-2xl text-slate-400 hover:text-slate-700">
          ✕
        </button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
            animate={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-sm font-bold text-slate-500">
          {index + 1}/{cards.length}
        </span>
      </div>

      <div className="mt-8 [perspective:1200px]">
        <AnimatePresence mode="wait">
          <motion.button
            key={card.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            onClick={() => setFlipped((f) => !f)}
            className="relative block min-h-72 w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg transition hover:shadow-xl"
          >
            <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.4 }} style={{ transformStyle: 'preserve-3d' }}>
              {!flipped ? (
                <div className="[backface-visibility:hidden]">
                  <p className="text-5xl font-black text-slate-950">{card.word}</p>
                  {card.phonetic && <p className="mt-3 text-xl text-violet-600">{card.phonetic}</p>}
                  <div className="mt-4">
                    <SpeakButton text={card.word} lang={lang} className="text-2xl" />
                  </div>
                  <p className="mt-6 text-sm text-slate-400">{t.player.tapToFlip}</p>
                </div>
              ) : (
                <div className="[transform:rotateY(180deg)] [backface-visibility:hidden]">
                  {card.partOfSpeech && (
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                      {card.partOfSpeech}
                    </span>
                  )}
                  <p className="mt-4 text-2xl font-bold text-slate-950">{card.meaning}</p>
                  {card.example && <p className="mt-4 text-slate-600 italic">{card.example}</p>}
                </div>
              )}
            </motion.div>
          </motion.button>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-center gap-4">
        <Button
          variant="secondary"
          onClick={() => next(false)}
          className="border-red-300 text-red-600"
        >
          ✗ {t.player.unknown}
        </Button>
        <button onClick={shuffle} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
          🔀 {t.player.shuffle}
        </button>
        <Button variant="success" onClick={() => next(true)}>
          ✓ {t.player.known}
        </Button>
      </div>
    </div>
  );
}
