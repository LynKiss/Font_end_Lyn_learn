export interface AdminStats {
  totalUsers: number;
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalLessons: number;
  totalEnrollments: number;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: 'student' | 'admin';
  currentLevel: string | null;
  isActive: boolean;
  totalXp: number;
  currentStreak: number;
  createdAt: string;
}
