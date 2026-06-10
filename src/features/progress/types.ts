import type { Course } from '@/features/courses/types';

export interface Enrollment {
  id: string;
  courseId: string;
  status: string;
  progressPercent: string;
  course?: Course;
}

export interface CourseProgress {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  percent: number;
  lessons: { lessonId: string; status: string; score: number | null }[];
}

export interface AttemptResult {
  attemptId: string;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  autoGraded: boolean;
  explanation?: string | null;
  normalizedAnswer?: string | null;
}
