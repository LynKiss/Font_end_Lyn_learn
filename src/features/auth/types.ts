export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type UserRole = 'student' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  nativeLanguage: string;
  targetLanguage: string;
  currentLevel: CefrLevel | null;
  avatarUrl: string | null;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  displayName: string;
  nativeLanguage?: string;
  targetLanguage?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
