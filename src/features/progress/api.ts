import { apiRequest } from '@/lib/api-client';
import type { AttemptResult, CourseProgress, Enrollment } from './types';

export const progressApi = {
  enroll: (courseId: string) =>
    apiRequest<Enrollment>('/enrollments', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
      auth: true,
    }),

  myEnrollments: () => apiRequest<Enrollment[]>('/enrollments', { auth: true }),

  courseProgress: (courseId: string) =>
    apiRequest<CourseProgress>(`/progress/courses/${courseId}`, { auth: true }),

  startLesson: (lessonId: string) =>
    apiRequest(`/progress/lessons/${lessonId}/start`, {
      method: 'POST',
      auth: true,
    }),

  completeLesson: (lessonId: string, score?: number) =>
    apiRequest(`/progress/lessons/${lessonId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ score }),
      auth: true,
    }),

  submitAttempt: (exerciseId: string, answer: Record<string, unknown>) =>
    apiRequest<AttemptResult>(`/progress/exercises/${exerciseId}/attempts`, {
      method: 'POST',
      body: JSON.stringify({ answer }),
      auth: true,
    }),
};
