'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth/auth-context';
import { useI18n } from '@/i18n';
import { Button, LanguageSwitcher } from '@/components/ui';
import { LogoMark } from '@/components/brand/logo-mark';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.replace('/login');
  }

  const appNav = [
    { href: '/dashboard', label: t.nav.dashboard },
    { href: '/courses', label: t.nav.courses },
    { href: '/learning-path', label: t.nav.path },
    { href: '/vocabulary', label: t.nav.srs },
    { href: '/writing', label: t.nav.writing },
    { href: '/speaking', label: t.nav.speaking },
    { href: '/gamification', label: t.nav.xp },
  ];
  const marketingNav = [
    { href: '/#features', label: t.nav.features },
    { href: '/#how', label: t.nav.howItWorks },
    { href: '/courses', label: t.nav.courses },
  ];
  const items = user
    ? isAdmin
      ? [...appNav, { href: '/admin', label: t.nav.admin }]
      : appNav
    : marketingNav;

  const isActive = (href: string) =>
    href.startsWith('/#') ? false : pathname === href;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">
        {/* Brand */}
        <Link
          href={user ? '/dashboard' : '/'}
          className="flex shrink-0 items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <LogoMark size={34} />
          <span className="text-lg font-black tracking-tight text-slate-950">
            Web<span className="text-blue-700">_Lyn</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 lg:flex">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                  active ? 'text-blue-800' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-[1] rounded-md bg-blue-50"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          {user ? (
            <>
              <div className="hidden text-right lg:block">
                <p className="max-w-[140px] truncate text-sm font-semibold text-slate-800">
                  {user.displayName}
                </p>
                <p className="text-xs text-slate-500">
                  {user.targetLanguage.toUpperCase()} · {t.nav.learner}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={handleLogout}
                className="hidden sm:inline-flex"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                {t.nav.logout}
              </Button>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:text-slate-950"
              >
                {t.auth.signIn}
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800"
              >
                {t.nav.startFree}
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            className="rounded-md border border-slate-300 p-2 text-slate-700 transition hover:bg-slate-50 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 top-16 z-30 bg-slate-950/30 lg:hidden"
            />
            <motion.div
              key="drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="absolute inset-x-0 z-40 border-t border-slate-200 bg-white px-5 py-4 shadow-lg lg:hidden"
            >
              <div className="grid gap-1">
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-md px-3 py-3 text-base font-semibold transition ${
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3">
                <LanguageSwitcher className="w-full justify-center" />
              </div>

              <div className="mt-3 grid gap-2">
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-3 text-base font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    {t.nav.logout}
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="rounded-md border border-slate-300 px-3 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {t.auth.signIn}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="rounded-md bg-blue-700 px-3 py-3 text-center text-base font-semibold text-white hover:bg-blue-800"
                    >
                      {t.nav.startFree}
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
