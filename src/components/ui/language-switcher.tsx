'use client';

import { LOCALES, useI18n } from '@/i18n';

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale } = useI18n();
  return (
    <div
      className={`inline-flex overflow-hidden rounded-md border border-slate-300 bg-white shadow-sm ${className}`}
    >
      {LOCALES.map((l) => (
        <button
          key={l.code}
          onClick={() => setLocale(l.code)}
          aria-pressed={locale === l.code}
          title={l.label}
          className={`min-w-10 px-2.5 py-1.5 text-xs font-semibold transition ${
            locale === l.code
              ? 'bg-blue-700 text-white'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
