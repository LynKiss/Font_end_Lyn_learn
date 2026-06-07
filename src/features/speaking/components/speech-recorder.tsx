'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui';
import { useI18n } from '@/i18n';

export interface RecordedSpeech {
  file: File;
  transcript: string;
  durationSeconds: number;
  url: string;
}

interface SpeechAlternative {
  transcript: string;
}
interface SpeechResult {
  isFinal: boolean;
  0: SpeechAlternative;
}
interface SpeechResultList {
  length: number;
  [index: number]: SpeechResult;
}
interface SpeechEvent {
  resultIndex: number;
  results: SpeechResultList;
}
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechEvent) => void) | null;
  onerror: (() => void) | null;
}
type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function SpeechRecorder({
  lang,
  onRecorded,
}: {
  lang: string;
  onRecorded: (r: RecordedSpeech) => void;
}) {
  const { t } = useI18n();
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const sttSupported = typeof window !== 'undefined' && !!getRecognitionCtor();

  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const transcriptRef = useRef('');
  const startRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  async function start() {
    setError(null);
    transcriptRef.current = '';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const type = rec.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type });
        const ext = type.includes('ogg') ? 'ogg' : 'webm';
        const file = new File([blob], `speech-${Date.now()}.${ext}`, { type });
        onRecorded({
          file,
          transcript: transcriptRef.current.trim(),
          durationSeconds: Math.round((Date.now() - startRef.current) / 1000),
          url: URL.createObjectURL(blob),
        });
      };
      mediaRef.current = rec;
      rec.start();

      const Ctor = getRecognitionCtor();
      if (Ctor) {
        const recognition = new Ctor();
        recognition.lang = lang;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              transcriptRef.current += `${event.results[i][0].transcript} `;
            }
          }
        };
        recognition.onerror = () => {};
        recognitionRef.current = recognition;
        try {
          recognition.start();
        } catch {
          /* Some browsers throw if recognition is already running. */
        }
      }

      startRef.current = Date.now();
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
      setRecording(true);
    } catch {
      setError(t.speaking.micError);
    }
  }

  function stop() {
    mediaRef.current?.stop();
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {recording ? (
          <Button variant="secondary" onClick={stop}>
            {t.speaking.stop} ({elapsed}s)
          </Button>
        ) : (
          <Button onClick={start}>{t.speaking.record}</Button>
        )}
        {recording && (
          <span className="flex items-center gap-2 text-sm font-semibold text-red-600">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
            {t.speaking.recording}
          </span>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <p className="mt-2 text-xs leading-5 text-slate-500">
        {sttSupported ? t.speaking.sttSupported : t.speaking.sttUnsupported}
      </p>
    </div>
  );
}
