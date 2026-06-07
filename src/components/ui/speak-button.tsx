'use client';

import { speak, ttsSupported } from '@/lib/tts';

// Nút loa phát âm một từ/cụm bằng TTS.
export function SpeakButton({
  text,
  lang = 'en',
  className = '',
}: {
  text: string;
  lang?: string;
  className?: string;
}) {
  if (!ttsSupported) return null;
  return (
    <button
      type="button"
      onClick={() => speak(text, lang)}
      aria-label={`Phát âm: ${text}`}
      title="Nghe phát âm"
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-blue-600 transition hover:bg-blue-50 ${className}`}
    >
      🔊
    </button>
  );
}
