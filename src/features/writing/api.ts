import { apiRequest } from '@/lib/api-client';

export interface WritingSubmission {
  id: string;
  prompt: string;
  content: string;
  status: string;
  submittedAt: string;
  feedback?: {
    overallScore: number;
    grammarScore: number;
    vocabularyScore: number;
    coherenceScore: number;
    correctedText: string | null;
    feedback: unknown;
  };
}

export const writingApi = {
  submit: (payload: { prompt: string; content: string; exerciseId?: string; targetLanguage?: string }) =>
    apiRequest<WritingSubmission>('/writing/submissions', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  mine: () => apiRequest<WritingSubmission[]>('/writing/submissions', { auth: true }),
};
