'use client';

import Link from 'next/link';
import { Badge, TiltCard } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Course } from '../types';

export function CourseCard({ course }: { course: Course }) {
  const { t } = useI18n();
  return (
    <TiltCard className="h-full">
      <Link
        href={`/courses/${course.id}`}
        className="glow-hover block h-full rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <Badge>
            {course.levelScale} {course.levelCode}
          </Badge>
          {course.category && (
            <span className="text-sm text-slate-500">
              {course.category.icon} {course.category.name}
            </span>
          )}
        </div>
        <h2 className="mt-3 text-lg font-semibold">{course.title}</h2>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">
          {course.description ?? t.courses.noDescription}
        </p>
        <span className="mt-4 inline-block text-sm font-medium text-indigo-600">
          {t.courses.openCourse}
        </span>
      </Link>
    </TiltCard>
  );
}
