'use client';

import { useParams } from 'next/navigation';
import { CourseDetail } from '@/features/courses/components/course-detail';

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <CourseDetail courseId={id} />
    </main>
  );
}
