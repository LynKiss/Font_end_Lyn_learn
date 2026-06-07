'use client';

import { useParams } from 'next/navigation';
import { LessonView } from '@/features/courses/components/lesson-view';

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
      <LessonView lessonId={id} />
    </main>
  );
}
