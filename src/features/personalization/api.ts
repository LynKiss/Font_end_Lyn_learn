import { apiRequest } from '@/lib/api-client';

export interface SkillMastery {
  skill: string;
  masteryScore: number;
  attempts: number;
  mistakes: number;
  lastPracticedAt: string | null;
  recommendedReviewAt: string | null;
  hasData: boolean;
}

export interface MistakeEvent {
  id: string;
  skill: string;
  mistakeType: string;
  targetText: string | null;
  userAnswer: string | null;
  correctAnswer: string | null;
  lessonId: string | null;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  skill: string;
  sourceType: string;
  mistakeType: string | null;
  exerciseId: string | null;
  lessonId: string | null;
  vocabularyId: string | null;
  prompt: string;
  correctAnswer: string | null;
  dueAt: string;
  due: boolean;
}

export const personalizationApi = {
  mastery: () => apiRequest<SkillMastery[]>('/personalization/mastery', { auth: true }),
  mistakes: (limit = 20) =>
    apiRequest<MistakeEvent[]>(`/personalization/mistakes?limit=${limit}`, { auth: true }),
  reviewItems: () =>
    apiRequest<ReviewItem[]>('/personalization/review-items', { auth: true }),
  resolve: (id: string) =>
    apiRequest<{ ok: boolean }>(`/personalization/review-items/${id}/resolve`, {
      method: 'POST',
      auth: true,
    }),
};
