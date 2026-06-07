import { apiRequest } from '@/lib/api-client';
import type { AdminStats, AdminUser } from './types';

export const adminApi = {
  stats: () => apiRequest<AdminStats>('/admin/stats', { auth: true }),
  users: () => apiRequest<AdminUser[]>('/users', { auth: true }),
};
