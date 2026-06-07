import { apiRequest } from '@/lib/api-client';

export interface SpeakingSubmission {
  id: string;
  prompt: string;
  audioUrl: string;
  transcript: string | null;
  status: string;
  feedback?: {
    pronunciationScore: number;
    fluencyScore: number;
    accuracyScore: number;
    feedback: unknown;
  };
}

export const speakingApi = {
  submit: (payload: {
    prompt: string;
    audioUrl: string;
    mimeType?: string;
    durationSeconds?: number;
    exerciseId?: string;
    targetLanguage?: string;
    transcript?: string;
  }) =>
    apiRequest<SpeakingSubmission>('/speaking/submissions', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  mine: () => apiRequest<SpeakingSubmission[]>('/speaking/submissions', { auth: true }),
};
