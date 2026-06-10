import { apiRequest } from '@/lib/api-client';
import type { AdminStats, AdminUser } from './types';

export interface ContentHealthCheck {
  key: string;
  count: number;
  severity: 'high' | 'medium' | 'low';
}

export interface ContentHealth {
  checks: ContentHealthCheck[];
  totalIssues: number;
  activeLearners: number;
}

export const adminApi = {
  stats: () => apiRequest<AdminStats>('/admin/stats', { auth: true }),
  users: () => apiRequest<AdminUser[]>('/users', { auth: true }),
  contentHealth: () => apiRequest<ContentHealth>('/admin/content-health', { auth: true }),
};
