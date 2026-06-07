// Hiệu ứng âm thanh tổng hợp bằng Web Audio API (không cần file asset).
// An toàn khi SSR / trình duyệt không hỗ trợ.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, duration: number, gain = 0.18, type: OscillatorType = 'sine') {
  const audio = getCtx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const vol = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = audio.currentTime + start;
  vol.gain.setValueAtTime(0, t0);
  vol.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  vol.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(vol);
  vol.connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export const sfx = {
  // Hợp âm đi lên vui tai khi đúng.
  correct() {
    tone(523.25, 0, 0.16); // C5
    tone(659.25, 0.08, 0.18); // E5
    tone(783.99, 0.16, 0.24); // G5
  },
  // Tiếng trầm khi sai.
  wrong() {
    tone(196, 0, 0.22, 0.16, 'sawtooth');
    tone(146.83, 0.1, 0.3, 0.14, 'sawtooth');
  },
  // Fanfare khi hoàn thành.
  complete() {
    tone(523.25, 0, 0.16);
    tone(659.25, 0.12, 0.16);
    tone(783.99, 0.24, 0.16);
    tone(1046.5, 0.36, 0.4);
  },
  // Tiếng nhẹ trung tính (bài AI chấm).
  neutral() {
    tone(440, 0, 0.14, 0.12);
  },
};
