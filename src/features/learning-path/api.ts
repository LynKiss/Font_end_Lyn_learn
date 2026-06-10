import { apiRequest } from '@/lib/api-client';
import type { Lesson } from '@/features/courses/types';

export interface LearningPathItem {
  id: string;
  status: 'locked' | 'available' | 'completed';
  recommendedReason: string | null;
  nodeType?: 'lesson' | 'checkpoint' | 'boss_test';
  skill?: string;
  lesson: Lesson;
}

export interface LearningPath {
  id: string;
  title: string;
  languageCode: string;
  levelScale: string;
  targetLevel: string;
  items: LearningPathItem[];
  meta?: { weakSkills: string[]; reviewDueCount: number };
}

export const learningPathApi = {
  submitPlacement: (payload: { languageCode: string; levelScale: string; score: number; details?: Record<string, unknown> }) =>
    apiRequest<{ path: LearningPath }>('/placement/attempts', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  get: () => apiRequest<LearningPath | null>('/learning-path', { auth: true }),
  completeItem: (id: string) =>
    apiRequest<LearningPath>(`/learning-path/items/${id}/complete`, {
      method: 'POST',
      auth: true,
    }),
};
