// Bảng màu/biểu tượng theo chủ đề (danh mục) và theo loại bài học.
// Palette chuyên nghiệp: blue / teal / sky / cyan / amber / emerald / slate (không dùng tím).

export interface Theme {
  icon: string;
  gradient: string; // nền nút/huy hiệu
  soft: string; // nền nhạt
  text: string; // màu chữ nhấn
  ring: string; // viền
}

const CATEGORY_THEMES: Record<string, Theme> = {
  'giao-tiep': { icon: '💬', gradient: 'from-blue-600 to-blue-700', soft: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200' },
  'ngu-phap': { icon: '📘', gradient: 'from-sky-600 to-blue-700', soft: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-200' },
  'tu-vung': { icon: '🔤', gradient: 'from-teal-600 to-teal-700', soft: 'bg-teal-50', text: 'text-teal-700', ring: 'ring-teal-200' },
  'luyen-thi': { icon: '🎯', gradient: 'from-amber-500 to-amber-600', soft: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
  'cong-viec': { icon: '💼', gradient: 'from-slate-600 to-slate-800', soft: 'bg-slate-100', text: 'text-slate-700', ring: 'ring-slate-200' },
  'tre-em': { icon: '🧒', gradient: 'from-emerald-500 to-teal-600', soft: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
  'du-lich': { icon: '✈️', gradient: 'from-cyan-600 to-sky-700', soft: 'bg-cyan-50', text: 'text-cyan-700', ring: 'ring-cyan-200' },
  'do-an': { icon: '🍜', gradient: 'from-amber-500 to-orange-600', soft: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
};

const FALLBACK_THEME: Theme = {
  icon: '📚',
  gradient: 'from-slate-600 to-slate-700',
  soft: 'bg-slate-50',
  text: 'text-slate-700',
  ring: 'ring-slate-200',
};

export function categoryTheme(slug?: string | null, icon?: string | null): Theme {
  const base = (slug && CATEGORY_THEMES[slug]) || FALLBACK_THEME;
  return icon ? { ...base, icon } : base;
}

// Màu + biểu tượng theo loại bài học (skill node).
export const LESSON_TYPE_THEME: Record<string, Theme> = {
  vocab: { icon: '🔤', gradient: 'from-blue-600 to-blue-700', soft: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200' },
  grammar: { icon: '📘', gradient: 'from-sky-600 to-blue-700', soft: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-200' },
  listening: { icon: '🎧', gradient: 'from-cyan-600 to-sky-700', soft: 'bg-cyan-50', text: 'text-cyan-700', ring: 'ring-cyan-200' },
  reading: { icon: '📖', gradient: 'from-amber-500 to-amber-600', soft: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
  speaking: { icon: '🎙️', gradient: 'from-teal-600 to-teal-700', soft: 'bg-teal-50', text: 'text-teal-700', ring: 'ring-teal-200' },
  writing: { icon: '✍️', gradient: 'from-emerald-600 to-teal-700', soft: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
};

export function lessonTypeTheme(type?: string | null): Theme {
  return (type && LESSON_TYPE_THEME[type]) || FALLBACK_THEME;
}
