import { SpeakButton } from '@/components/ui';
import type { Vocabulary } from '../../types';
import type { Question } from './mini-quiz';

function sample<T>(arr: T[], n: number, exclude: (x: T) => boolean): T[] {
  const pool = arr.filter((x) => !exclude(x));
  const out: T[] = [];
  const copy = [...pool];
  while (out.length < n && copy.length) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Chọn đúng/sai: cặp từ – nghĩa, đúng ~50%.
export function genTrueFalse(vocab: Vocabulary[]): Question[] {
  return vocab.map((w, i) => {
    const showCorrect = Math.random() > 0.5 || vocab.length < 2;
    const other = sample(vocab, 1, (x) => x.id === w.id)[0];
    const shownMeaning = showCorrect ? w.meaning : other?.meaning ?? w.meaning;
    return {
      kind: 'boolean',
      id: `tf-${w.id}-${i}`,
      prompt: (
        <span>
          <b>{w.word}</b> = {shownMeaning}
        </span>
      ),
      correct: showCorrect,
    };
  });
}

// Đúng/sai với câu: câu ví dụ + nghĩa từ khóa, đúng ~50%.
export function genTfSentence(vocab: Vocabulary[]): Question[] {
  return vocab
    .filter((w) => w.example)
    .map((w, i) => {
      const showCorrect = Math.random() > 0.5 || vocab.length < 2;
      const other = sample(vocab, 1, (x) => x.id === w.id)[0];
      const meaning = showCorrect ? w.meaning : other?.meaning ?? w.meaning;
      return {
        kind: 'boolean',
        id: `tfs-${w.id}-${i}`,
        prompt: (
          <span>
            <span className="block text-base italic text-slate-600">“{w.example}”</span>
            <span className="mt-2 block">
              <b>{w.word}</b> → {meaning}
            </span>
          </span>
        ),
        correct: showCorrect,
      };
    });
}

// Nghe chọn đáp án: phát âm từ, chọn nghĩa đúng.
export function genListen(vocab: Vocabulary[], lang = 'en'): Question[] {
  return vocab.map((w, i) => {
    const distractors = sample(vocab, 3, (x) => x.id === w.id).map((x) => x.meaning);
    const options = shuffle([w.meaning, ...distractors]);
    return {
      kind: 'choice',
      id: `ls-${w.id}-${i}`,
      prompt: (
        <span className="flex flex-col items-center gap-2">
          <SpeakButton text={w.word} lang={lang} className="text-3xl" />
          <span className="text-sm font-normal text-slate-400">🔊</span>
        </span>
      ),
      options,
      correct: options.indexOf(w.meaning),
    };
  });
}

// Điền từ: câu ví dụ khuyết từ, chọn từ đúng.
export function genFill(vocab: Vocabulary[]): Question[] {
  return vocab
    .filter((w) => w.example && new RegExp(`\\b${w.word}\\b`, 'i').test(w.example))
    .map((w, i) => {
      const blanked = w.example!.replace(new RegExp(`\\b${w.word}\\b`, 'i'), '____');
      const distractors = sample(vocab, 3, (x) => x.id === w.id).map((x) => x.word);
      const options = shuffle([w.word, ...distractors]);
      return {
        kind: 'choice',
        id: `fb-${w.id}-${i}`,
        prompt: <span className="italic">{blanked}</span>,
        options,
        correct: options.indexOf(w.word),
      };
    });
}

// Luyện dịch: cho nghĩa tiếng Việt, gõ từ tiếng Anh.
export function genTranslate(vocab: Vocabulary[]): Question[] {
  return vocab.map((w, i) => ({
    kind: 'input',
    id: `tr-${w.id}-${i}`,
    prompt: <span>{w.meaning}</span>,
    accept: [w.word],
    answer: w.word,
  }));
}

// Kiểm tra tổng hợp: trộn nhiều dạng, tối đa 15 câu.
export function genComprehensive(vocab: Vocabulary[], lang = 'en'): Question[] {
  const all = [
    ...genTrueFalse(vocab),
    ...genFill(vocab),
    ...genListen(vocab, lang),
    ...genTranslate(vocab),
    ...genTfSentence(vocab),
  ];
  return shuffle(all).slice(0, 15);
}

// Hoàn thành hội thoại: chọn câu đáp phù hợp.
export function genDialogueComplete(
  dialogues: { speaker: string; text: string; translation?: string }[],
): Question[] {
  if (dialogues.length < 2) return [];
  const allLines = dialogues.map((d) => d.text);
  return dialogues.slice(1).map((line, i) => {
    const prev = dialogues[i]; // câu ngay trước
    const distractors = sample(
      allLines.map((text, idx) => ({ text, idx })),
      3,
      (x) => x.text === line.text,
    ).map((x) => x.text);
    const options = shuffle([line.text, ...distractors]);
    return {
      kind: 'choice',
      id: `dlg-${i}`,
      prompt: (
        <span>
          <span className="block text-base text-slate-500">{prev.speaker}: “{prev.text}”</span>
          <span className="mt-2 block font-bold text-blue-700">{line.speaker}: ?</span>
        </span>
      ),
      options,
      correct: options.indexOf(line.text),
    };
  });
}
