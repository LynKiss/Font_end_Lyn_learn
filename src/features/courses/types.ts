import type { CefrLevel } from '@/features/auth/types';

export type LessonType =
  | 'vocab'
  | 'grammar'
  | 'listening'
  | 'reading'
  | 'speaking'
  | 'writing';

export type ExerciseType =
  | 'mcq'
  | 'fill_blank'
  | 'matching'
  | 'dictation'
  | 'reading_comprehension'
  | 'translation'
  | 'error_correction'
  | 'speaking'
  | 'writing'
  | 'reorder';

export type LevelScale = 'CEFR' | 'HSK' | 'JLPT';

export interface LessonContent {
  intro?: string;
  objectives?: string[];
  blocks?: { type: 'paragraph' | 'note' | 'example'; title?: string; text: string }[];
  grammarNotes?: { title: string; explanation: string; examples?: string[] }[];
  dialogues?: { speaker: string; text: string; translation?: string }[];
  readingPassages?: { title: string; body: string; questions?: string[] }[];
  audio?: { url: string; title?: string };
  transcript?: string;
  commonMistakes?: { wrong: string; correct: string; note?: string }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  orderIndex: number;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  language: string;
  level: CefrLevel | null;
  languageCode: string;
  levelScale: LevelScale;
  levelCode: string;
  thumbnailUrl: string | null;
  isPublished: boolean;
  orderIndex: number;
  categoryId: string | null;
  category?: Category | null;
  units?: Unit[];
}

export interface Unit {
  id: string;
  title: string;
  description: string | null;
  orderIndex: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  lessonType: LessonType;
  content: LessonContent | null;
  estimatedMinutes: number;
  orderIndex: number;
  isPublished?: boolean;
  exercises?: Exercise[];
  vocabulary?: Vocabulary[];
}

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  content: {
    options?: string[];
    pairs?: { left: string; right: string }[];
    words?: (string | { id?: string | number; text?: string; word?: string; originalIndex?: number; index?: number })[];
    passage?: string;
    prompt?: string;
  } | null;
  points: number;
  orderIndex: number;
}

export interface Vocabulary {
  id: string;
  word: string;
  phonetic: string | null;
  partOfSpeech: string | null;
  meaning: string;
  example: string | null;
  audioUrl: string | null;
  orderIndex?: number;
}

export interface CreateCoursePayload {
  title: string;
  description?: string;
  level?: CefrLevel;
  language?: string;
  languageCode?: string;
  levelScale?: LevelScale;
  levelCode?: string;
  isPublished?: boolean;
  categoryId?: string;
}

export interface CourseReview {
  id: string;
  rating: number;
  comment: string | null;
  userId: string;
  user?: { displayName: string };
}
