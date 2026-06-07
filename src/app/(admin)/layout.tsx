'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/layouts/admin-sidebar';
import { Spinner, LanguageSwitcher } from '@/components/ui';
import { useRequireAdmin } from '@/hooks/use-require-admin';
import { useAuth } from '@/features/auth/auth-context';
import { useI18n } from '@/i18n';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const { user, loading, isAdmin } = useRequireAdmin();
  const { logout } = useAuth();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);

  if (loading || !user || !isAdmin) return <Spinner />;

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <div className="hidden lg:block">
        <AdminSidebar />
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute left-0 top-0 h-full">
            <AdminSidebar onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawer(true)}
              aria-label={t.nav.menu}
              className="rounded-md border border-slate-300 p-2 text-slate-700 lg:hidden"
            >
              <span className="block h-0.5 w-5 bg-current" />
              <span className="mt-1 block h-0.5 w-5 bg-current" />
              <span className="mt-1 block h-0.5 w-5 bg-current" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                {t.admin.console}
              </p>
              <p className="text-sm font-bold text-slate-900">{t.admin.contentOps}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{user.displayName}</p>
              <p className="text-xs text-slate-500">{t.admin.adminRole}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.nav.logout}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
