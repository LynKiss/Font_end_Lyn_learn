'use client';

import { CourseManager } from '@/features/courses/components/course-manager';
import { useI18n } from '@/i18n';

export default function AdminCoursesPage() {
  const { t } = useI18n();
  return (
    <main className="p-6 lg:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
          CMS
        </p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">{t.admin.courseCms}</h1>
      </div>
      <CourseManager />
    </main>
  );
}
