'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/features/admin/api';
import { Card, Spinner } from '@/components/ui';
import type { AdminUser } from '@/features/admin/types';
import { useI18n } from '@/i18n';

export default function AdminUsersPage() {
  const { t } = useI18n();
  const [users, setUsers] = useState<AdminUser[] | null>(null);

  useEffect(() => {
    adminApi.users().then(setUsers).catch(() => setUsers([]));
  }, []);

  if (!users) return <Spinner />;

  return (
    <main className="p-6 lg:p-8">
      <Card className="bg-slate-950 text-white">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
          Identity
        </p>
        <h1 className="mt-2 text-3xl font-black">
          {t.admin.users} ({users.length})
        </h1>
      </Card>

      <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">{t.admin.title}</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">{t.common.status}</th>
              <th className="px-4 py-3">{t.dashboard.level}</th>
              <th className="px-4 py-3">{t.gamification.xp}</th>
              <th className="px-4 py-3">{t.gamification.currentStreak}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-semibold text-slate-900">{user.displayName}</td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-semibold ${
                      user.role === 'admin'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {user.role === 'admin' ? t.admin.adminRole : t.nav.learner}
                  </span>
                </td>
                <td className="px-4 py-3">{user.currentLevel ?? t.common.none}</td>
                <td className="px-4 py-3">{user.totalXp}</td>
                <td className="px-4 py-3">{user.currentStreak} {t.dashboard.days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
