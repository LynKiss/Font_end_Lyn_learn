import { apiRequest } from '@/lib/api-client';

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string | null;
  xpThreshold: number;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  avatarUrl: string | null;
  currentLevel: string | null;
  totalXp: number;
  currentStreak: number;
}

export interface HeartsState {
  hearts: number;
  max: number;
  nextRegenSeconds: number;
}

export interface DailyQuest {
  key: string;
  target: number;
  current: number;
  done: boolean;
}

export const gamificationApi = {
  me: () => apiRequest<{ profile: { totalXp: number; currentStreak: number; longestStreak: number }; badges: Badge[] }>('/gamification/me', { auth: true }),
  leaderboard: () => apiRequest<LeaderboardEntry[]>('/leaderboard'),
  badges: () => apiRequest<Badge[]>('/badges'),
  hearts: () => apiRequest<HeartsState>('/gamification/hearts', { auth: true }),
  loseHeart: () => apiRequest<HeartsState>('/gamification/hearts/lose', { method: 'POST', auth: true }),
  daily: () => apiRequest<{ quests: DailyQuest[]; completed: number; total: number }>('/gamification/daily', { auth: true }),
};
