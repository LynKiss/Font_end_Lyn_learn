// Phát âm thật bằng Web Speech API (SpeechSynthesis) — miễn phí, chạy trên trình duyệt.

const LANG_MAP: Record<string, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
  vi: 'vi-VN',
};

export const ttsSupported =
  typeof window !== 'undefined' && 'speechSynthesis' in window;

// Nhận diện ngôn ngữ theo ký tự: Hán → zh, Kana → ja (để TTS đọc đúng).
export function detectLang(text: string): string | null {
  if (/[぀-ヿ]/.test(text)) return 'ja'; // hiragana/katakana
  if (/[一-鿿]/.test(text)) return 'zh'; // chữ Hán
  return null;
}

export function speak(text: string, lang = 'en') {
  if (!ttsSupported || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel(); // dừng câu đang đọc
  const utter = new SpeechSynthesisUtterance(text);
  const effective = detectLang(text) ?? lang; // ưu tiên ngôn ngữ theo chữ
  utter.lang = LANG_MAP[effective] ?? effective;
  utter.rate = 0.95;
  // Ưu tiên giọng đúng ngôn ngữ nếu có.
  const voice = synth.getVoices().find((v) => v.lang === utter.lang);
  if (voice) utter.voice = voice;
  synth.speak(utter);
}
