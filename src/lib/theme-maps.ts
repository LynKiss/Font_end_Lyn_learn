// Bảng màu/biểu tượng theo chủ đề (danh mục) và theo loại bài học.
// Dùng cho thẻ khóa học, header chương và nút bài học trên skill tree.

export interface Theme {
  icon: string;
  gradient: string; // dùng cho nền nút/huy hiệu
  soft: string; // nền nhạt
  text: string; // màu chữ nhấn
  ring: string; // viền
}

const CATEGORY_THEMES: Record<string, Theme> = {
  'giao-tiep': { icon: '💬', gradient: 'from-indigo-500 to-blue-500', soft: 'bg-indigo-50', text: 'text-indigo-700', ring: 'ring-indigo-200' },
  'ngu-phap': { icon: '📘', gradient: 'from-blue-500 to-cyan-500', soft: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200' },
  'tu-vung': { icon: '🔤', gradient: 'from-violet-500 to-fuchsia-500', soft: 'bg-violet-50', text: 'text-violet-700', ring: 'ring-violet-200' },
  'luyen-thi': { icon: '🎯', gradient: 'from-rose-500 to-red-500', soft: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200' },
  'cong-viec': { icon: '💼', gradient: 'from-amber-500 to-orange-500', soft: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
  'tre-em': { icon: '🧒', gradient: 'from-emerald-500 to-teal-500', soft: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
  'du-lich': { icon: '✈️', gradient: 'from-sky-500 to-cyan-500', soft: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-200' },
  'do-an': { icon: '🍜', gradient: 'from-orange-500 to-amber-500', soft: 'bg-orange-50', text: 'text-orange-700', ring: 'ring-orange-200' },
};

const FALLBACK_THEME: Theme = {
  icon: '📚',
  gradient: 'from-slate-500 to-slate-600',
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
  vocab: { icon: '🔤', gradient: 'from-violet-500 to-purple-600', soft: 'bg-violet-50', text: 'text-violet-700', ring: 'ring-violet-200' },
  grammar: { icon: '📘', gradient: 'from-blue-500 to-indigo-600', soft: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200' },
  listening: { icon: '🎧', gradient: 'from-cyan-500 to-sky-600', soft: 'bg-cyan-50', text: 'text-cyan-700', ring: 'ring-cyan-200' },
  reading: { icon: '📖', gradient: 'from-amber-500 to-orange-600', soft: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
  speaking: { icon: '🎙️', gradient: 'from-rose-500 to-pink-600', soft: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200' },
  writing: { icon: '✍️', gradient: 'from-emerald-500 to-teal-600', soft: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
};

export function lessonTypeTheme(type?: string | null): Theme {
  return (type && LESSON_TYPE_THEME[type]) || FALLBACK_THEME;
}
