'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/auth-context';
import { useI18n } from '@/i18n';
import { Button, LanguageSwitcher } from '@/components/ui';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const nav = [
    { href: '/dashboard', label: t.nav.dashboard },
    { href: '/courses', label: t.nav.courses },
    { href: '/learning-path', label: t.nav.path },
    { href: '/vocabulary', label: t.nav.srs },
    { href: '/writing', label: t.nav.writing },
    { href: '/speaking', label: t.nav.speaking },
    { href: '/gamification', label: t.nav.xp },
  ];
  const items = isAdmin ? [...nav, { href: '/admin', label: t.nav.admin }] : nav;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-3">
        <div className="flex min-w-0 items-center gap-5">
          <Link href="/dashboard" className="shrink-0 text-lg font-black text-slate-950">
            {t.appName}
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            {items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          {user && (
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{user.displayName}</p>
              <p className="text-xs text-slate-500">
                {user.targetLanguage.toUpperCase()} {t.nav.learner}
              </p>
            </div>
          )}
          <Button variant="secondary" onClick={handleLogout} className="hidden sm:inline-flex">
            {t.nav.logout}
          </Button>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={t.nav.menu}
            className="rounded-md border border-slate-300 p-2 text-slate-700 lg:hidden"
          >
            <span className="block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="grid gap-1">
            {items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                    active ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="px-3 py-2">
              <LanguageSwitcher />
            </div>
            <button
              onClick={handleLogout}
              className="mt-1 rounded-md px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              {t.nav.logout}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
