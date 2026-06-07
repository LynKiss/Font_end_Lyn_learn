'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/i18n';

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const links = [
    { href: '/admin', label: t.admin.overview, token: 'OV' },
    { href: '/admin/courses', label: t.admin.courseCms, token: 'CM' },
    { href: '/admin/units-lessons', label: t.admin.unitsLessons, token: 'UL' },
    { href: '/admin/exercises', label: t.admin.exercises, token: 'EX' },
    { href: '/admin/vocabulary', label: t.admin.vocabulary, token: 'VO' },
    { href: '/admin/media', label: t.admin.media, token: 'ME' },
    { href: '/admin/reviews', label: t.admin.reviews, token: 'RV' },
    { href: '/admin/gamification', label: t.admin.gamification, token: 'XP' },
    { href: '/admin/analytics', label: t.admin.analytics, token: 'AN' },
    { href: '/admin/users', label: t.admin.users, token: 'US' },
  ];

  return (
    <aside className="flex h-full w-72 flex-col bg-slate-950 text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <Link href="/admin" className="text-lg font-black" onClick={onNavigate}>
          Web_Lyn Admin
        </Link>
        <p className="mt-1 text-xs text-slate-400">{t.admin.contentOps}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-auto p-3">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-white text-slate-950'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[11px] font-black ${
                  active ? 'bg-slate-950 text-white' : 'bg-white/10 text-slate-200'
                }`}
              >
                {link.token}
              </span>
              <span className="truncate">{link.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="block rounded-md px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
        >
          {t.admin.learnerApp}
        </Link>
      </div>
    </aside>
  );
}
