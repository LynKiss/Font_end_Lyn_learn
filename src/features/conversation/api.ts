import { apiRequest } from '@/lib/api-client';

export interface TurnCorrection {
  original: string;
  suggestion: string;
  explanation: string;
}

export interface TurnFeedback {
  pronunciationScore: number;
  fluencyScore: number;
  grammarScore: number;
  vocabularyScore: number;
  naturalnessScore: number;
  taskCompletionScore: number;
  corrections: TurnCorrection[] | null;
}

export interface ConversationTurn {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  audioUrl: string | null;
  feedback?: TurnFeedback | null;
}

export interface ConversationSummary {
  turns: number;
  pronunciation: number;
  fluency: number;
  grammar: number;
  vocabulary: number;
  naturalness: number;
  taskCompletion: number;
  mistakes: number;
}

export interface ConversationSession {
  id: string;
  scenario: string;
  targetLanguage: string;
  title: string;
  status: 'active' | 'finished';
  summary: ConversationSummary | null;
  turns: ConversationTurn[];
}

export interface AddTurnResult {
  userTurn: ConversationTurn;
  feedback: TurnFeedback;
  assistantTurn: ConversationTurn;
}

export const conversationApi = {
  create: (scenario: string, targetLanguage?: string) =>
    apiRequest<ConversationSession>('/speaking/conversations', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ scenario, targetLanguage }),
    }),
  list: () =>
    apiRequest<ConversationSession[]>('/speaking/conversations', { auth: true }),
  get: (id: string) =>
    apiRequest<ConversationSession>(`/speaking/conversations/${id}`, { auth: true }),
  addTurn: (id: string, text: string, audioUrl?: string) =>
    apiRequest<AddTurnResult>(`/speaking/conversations/${id}/turns`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ text, audioUrl }),
    }),
  finish: (id: string) =>
    apiRequest<ConversationSession>(`/speaking/conversations/${id}/finish`, {
      method: 'POST',
      auth: true,
    }),
};
