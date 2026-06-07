import { apiRequest } from '@/lib/api-client';
import type { Vocabulary } from '@/features/courses/types';

export interface SavedVocabulary {
  id: string;
  vocabularyId: string;
  dueAt: string;
  intervalDays: number;
  easeFactor: string;
  vocabulary: Vocabulary;
}

export const srsApi = {
  save: (vocabularyId: string) =>
    apiRequest<SavedVocabulary>(`/vocabulary/${vocabularyId}/save`, {
      method: 'POST',
      auth: true,
    }),
  unsave: (vocabularyId: string) =>
    apiRequest(`/vocabulary/${vocabularyId}/save`, {
      method: 'DELETE',
      auth: true,
    }),
  mine: () => apiRequest<SavedVocabulary[]>('/vocabulary/my', { auth: true }),
  due: () => apiRequest<SavedVocabulary[]>('/srs/due', { auth: true }),
  review: (savedVocabularyId: string, rating: 'again' | 'hard' | 'good' | 'easy') =>
    apiRequest<SavedVocabulary>('/srs/reviews', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ savedVocabularyId, rating }),
    }),
};
