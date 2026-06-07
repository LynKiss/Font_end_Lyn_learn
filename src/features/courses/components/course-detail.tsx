'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/auth/auth-context';
import { progressApi } from '@/features/progress/api';
import { ApiError } from '@/lib/api-client';
import { Badge, Button, Card, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { categoryTheme } from '@/lib/theme-maps';
import type { CourseProgress } from '@/features/progress/types';
import { coursesApi, reviewsApi } from '../api';
import type { Course } from '../types';
import { SkillTree, type NodeStatus } from './skill-tree';

interface ReviewData {
  averageRating: number;
  count: number;
  items: { id: string; rating: number; comment: string | null; user?: { displayName: string } }[];
}

export function CourseDetail({ courseId }: { courseId: string }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [reviews, setReviews] = useState<ReviewData | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    coursesApi.get(courseId).then(setCourse);
    reviewsApi.list(courseId).then(setReviews).catch(() => {});
    if (user) progressApi.courseProgress(courseId).then(setProgress).catch(() => {});
  }, [courseId, user]);

  // Trạng thái mở khóa tuần tự cho skill tree.
  const statusOf = useMemo(() => {
    const order: string[] = (course?.units ?? []).flatMap((u) =>
      u.lessons.map((l) => l.id),
    );
    const completed = new Set(
      (progress?.lessons ?? [])
        .filter((l) => l.status === 'completed')
        .map((l) => l.lessonId),
    );
    const firstIncomplete = order.findIndex((id) => !completed.has(id));
    const availableIdx = firstIncomplete === -1 ? order.length : firstIncomplete;
    return (lessonId: string): NodeStatus => {
      if (completed.has(lessonId)) return 'completed';
      return order.indexOf(lessonId) === availableIdx ? 'available' : 'locked';
    };
  }, [course, progress]);

  async function handleEnroll() {
    setEnrolling(true);
    setMessage(null);
    try {
      await progressApi.enroll(courseId);
      setMessage(t.courses.enrolled);
      setProgress(await progressApi.courseProgress(courseId));
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : t.courses.enrollFailed);
    } finally {
      setEnrolling(false);
    }
  }

  async function submitReview() {
    if (!user) return;
    await reviewsApi.create(courseId, { rating, comment });
    setComment('');
    setReviews(await reviewsApi.list(courseId));
  }

  if (!course) return <Spinner />;

  const theme = categoryTheme(course.category?.slug, course.category?.icon);
  const lessonCount = (course.units ?? []).reduce((n, u) => n + u.lessons.length, 0);

  return (
    <>
      <Link href="/courses" className="text-sm font-semibold text-blue-700 hover:underline">
        ← {t.courses.backToCourses}
      </Link>

      {/* Header theo chủ đề */}
      <div className={`mt-4 overflow-hidden rounded-2xl bg-gradient-to-br ${theme.gradient} p-6 text-white shadow-lg`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{theme.icon}</span>
              <Badge>{course.levelScale} {course.levelCode}</Badge>
            </div>
            <h1 className="mt-3 text-3xl font-black">{course.title}</h1>
            <p className="mt-2 max-w-3xl leading-7 text-white/90">{course.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/90">
              <span>{lessonCount} {t.courses.lessonsLabel}</span>
              {reviews && reviews.count > 0 && (
                <span>⭐ {reviews.averageRating}/5 · {reviews.count} {t.courses.reviewsCount}</span>
              )}
              {course.category && <span>{course.category.icon} {course.category.name}</span>}
            </div>
          </div>
          {user && (
            <Button variant="secondary" onClick={handleEnroll} disabled={enrolling} className="bg-white">
              {enrolling ? t.courses.enrolling : t.courses.enroll}
            </Button>
          )}
        </div>

        {user && progress && progress.totalLessons > 0 && (
          <div className="mt-6">
            <div className="flex justify-between text-sm text-white/90">
              <span>{t.courses.progress}</span>
              <span>{progress.completedLessons}/{progress.totalLessons} · {progress.percent}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full rounded-full bg-white/25">
              <div className="h-2.5 rounded-full bg-white transition-all" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
        )}
        {message && <p className="mt-3 text-sm font-medium text-white">{message}</p>}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Skill tree */}
        <section>
          {course.units && course.units.length > 0 ? (
            <SkillTree units={course.units} statusOf={statusOf} sectionTheme={theme} />
          ) : (
            <Card>{t.courses.noCourses}</Card>
          )}
        </section>

        {/* Đánh giá */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h2 className="font-bold text-slate-950">{t.courses.reviews}</h2>
            {user && (
              <div className="mt-4 space-y-3">
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {'⭐'.repeat(n)} {n} {t.courses.stars}
                    </option>
                  ))}
                </select>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder={t.courses.writeReview}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <Button onClick={submitReview} className="w-full">
                  {t.courses.submitReview}
                </Button>
              </div>
            )}
            <div className="mt-5 space-y-3">
              {reviews && reviews.items.length > 0 ? (
                reviews.items.map((review) => (
                  <div key={review.id} className="rounded-md bg-slate-50 p-3 text-sm">
                    <p className="font-semibold text-slate-800">
                      {'⭐'.repeat(review.rating)} · {review.user?.displayName ?? t.nav.learner}
                    </p>
                    {review.comment && <p className="mt-1 text-slate-600">{review.comment}</p>}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">{t.courses.noReviews}</p>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
