'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/auth-context';

/**
 * Yêu cầu đã đăng nhập VÀ có vai trò admin.
 * Chưa đăng nhập → /login; không phải admin → /dashboard.
 */
export function useRequireAdmin() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else if (!isAdmin) router.replace('/dashboard');
  }, [loading, user, isAdmin, router]);

  return { user, loading, isAdmin };
}
