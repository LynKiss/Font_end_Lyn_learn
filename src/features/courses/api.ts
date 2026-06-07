import { apiRequest } from '@/lib/api-client';
import type {
  Category,
  Course,
  CourseReview,
  CreateCoursePayload,
  ExerciseType,
  Lesson,
  LessonContent,
} from './types';

export interface CourseFilters {
  search?: string;
  level?: string;
  languageCode?: string;
  levelScale?: string;
  levelCode?: string;
  categoryId?: string;
}

function buildQuery(filters: CourseFilters): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.level) params.set('level', filters.level);
  if (filters.languageCode) params.set('languageCode', filters.languageCode);
  if (filters.levelScale) params.set('levelScale', filters.levelScale);
  if (filters.levelCode) params.set('levelCode', filters.levelCode);
  if (filters.categoryId) params.set('categoryId', filters.categoryId);
  const q = params.toString();
  return q ? `?${q}` : '';
}

// API công khai cho học viên.
export const coursesApi = {
  list: (filters: CourseFilters = {}) =>
    apiRequest<Course[]>(`/courses${buildQuery(filters)}`),
  get: (id: string) => apiRequest<Course>(`/courses/${id}`),
  getLesson: (id: string) => apiRequest<Lesson>(`/lessons/${id}`),
};

export const categoriesApi = {
  list: () => apiRequest<Category[]>('/categories'),
  create: (payload: { name: string; slug?: string; icon?: string; description?: string; orderIndex?: number }) =>
    apiRequest<Category>('/categories', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Partial<{ name: string; slug: string; icon: string; description: string; orderIndex: number }>) =>
    apiRequest<Category>(`/categories/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  remove: (id: string) => apiRequest(`/categories/${id}`, { method: 'DELETE', auth: true }),
};

export const metadataApi = {
  languages: () =>
    apiRequest<{ code: string; name: string; nativeName: string; levelScale: string | null }[]>(
      '/languages',
    ),
  levelScales: () =>
    apiRequest<{ scale: string; codes: string[] }[]>('/level-scales'),
};

export const reviewsApi = {
  list: (courseId: string) =>
    apiRequest<{ items: CourseReview[]; count: number; averageRating: number }>(
      `/courses/${courseId}/reviews`,
    ),
  create: (courseId: string, payload: { rating: number; comment?: string }) =>
    apiRequest<CourseReview>(`/courses/${courseId}/reviews`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: { rating?: number; comment?: string }) =>
    apiRequest<CourseReview>(`/reviews/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  remove: (id: string) => apiRequest(`/reviews/${id}`, { method: 'DELETE', auth: true }),
};

// API quản trị (yêu cầu vai trò admin).
export const adminCoursesApi = {
  listAll: () => apiRequest<Course[]>('/courses?all=true', { auth: true }),

  create: (payload: CreateCoursePayload) =>
    apiRequest<Course>('/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
      auth: true,
    }),

  update: (id: string, payload: Partial<CreateCoursePayload>) =>
    apiRequest<Course>(`/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
      auth: true,
    }),

  remove: (id: string) =>
    apiRequest(`/courses/${id}`, { method: 'DELETE', auth: true }),

  createUnit: (courseId: string, payload: { title: string; description?: string; orderIndex?: number }) =>
    apiRequest(`/courses/${courseId}/units`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),

  updateUnit: (id: string, payload: { title?: string; description?: string; orderIndex?: number }) =>
    apiRequest(`/units/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  removeUnit: (id: string) => apiRequest(`/units/${id}`, { method: 'DELETE', auth: true }),

  createLesson: (
    unitId: string,
    payload: {
      title: string;
      lessonType: string;
      content?: LessonContent;
      estimatedMinutes?: number;
      orderIndex?: number;
      isPublished?: boolean;
    },
  ) =>
    apiRequest(`/units/${unitId}/lessons`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),

  updateLesson: (
    id: string,
    payload: {
      title?: string;
      description?: string;
      lessonType?: string;
      content?: LessonContent;
      estimatedMinutes?: number;
      orderIndex?: number;
      isPublished?: boolean;
    },
  ) =>
    apiRequest(`/lessons/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  removeLesson: (id: string) => apiRequest(`/lessons/${id}`, { method: 'DELETE', auth: true }),

  createExercise: (
    lessonId: string,
    payload: {
      type: ExerciseType;
      prompt: string;
      content?: unknown;
      answer?: unknown;
      points?: number;
      orderIndex?: number;
    },
  ) =>
    apiRequest(`/lessons/${lessonId}/exercises`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),

  updateExercise: (
    id: string,
    payload: {
      type?: ExerciseType;
      prompt?: string;
      content?: unknown;
      answer?: unknown;
      points?: number;
      orderIndex?: number;
    },
  ) =>
    apiRequest(`/exercises/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  removeExercise: (id: string) =>
    apiRequest(`/exercises/${id}`, { method: 'DELETE', auth: true }),

  createVocabulary: (
    lessonId: string,
    payload: {
      word: string;
      meaning: string;
      phonetic?: string;
      partOfSpeech?: string;
      example?: string;
      audioUrl?: string;
    },
  ) =>
    apiRequest(`/lessons/${lessonId}/vocabulary`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),

  updateVocabulary: (
    id: string,
    payload: {
      word?: string;
      meaning?: string;
      phonetic?: string;
      partOfSpeech?: string;
      example?: string;
      audioUrl?: string;
      orderIndex?: number;
    },
  ) =>
    apiRequest(`/vocabulary/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  removeVocabulary: (id: string) =>
    apiRequest(`/vocabulary/${id}`, { method: 'DELETE', auth: true }),
};
