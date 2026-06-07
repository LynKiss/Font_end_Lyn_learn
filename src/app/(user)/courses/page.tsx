'use client';

import { useEffect, useMemo, useState } from 'react';
import { categoriesApi, coursesApi, metadataApi } from '@/features/courses/api';
import { CourseCard } from '@/features/courses/components/course-card';
import { useI18n } from '@/i18n';
import { Reveal, Spinner } from '@/components/ui';
import type { Category, Course } from '@/features/courses/types';

export default function CoursesPage() {
  const { t } = useI18n();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [languages, setLanguages] = useState<
    { code: string; name: string; levelScale: string | null }[]
  >([]);
  const [levelScales, setLevelScales] = useState<{ scale: string; codes: string[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [languageCode, setLanguageCode] = useState('');
  const [levelScale, setLevelScale] = useState('');
  const [levelCode, setLevelCode] = useState('');
  const [categoryId, setCategoryId] = useState('');

  useEffect(() => {
    categoriesApi.list().then(setCategories).catch(() => {});
    metadataApi.languages().then(setLanguages).catch(() => {});
    metadataApi.levelScales().then(setLevelScales).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const tm = setTimeout(() => {
      coursesApi
        .list({ search, languageCode, levelScale, levelCode, categoryId })
        .then(setCourses)
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(tm);
  }, [search, languageCode, levelScale, levelCode, categoryId]);

  const currentLevels = levelScales.find((s) => s.scale === levelScale)?.codes ?? [];
  const hasFilter = useMemo(
    () => search || languageCode || levelScale || levelCode || categoryId,
    [search, languageCode, levelScale, levelCode, categoryId],
  );

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <Reveal>
        <h1 className="text-4xl font-black text-slate-950">{t.courses.title}</h1>
        <p className="mt-2 max-w-2xl text-slate-600">{t.courses.subtitle}</p>
      </Reveal>

      <div className="surface mt-6 grid gap-3 rounded-lg p-4 md:grid-cols-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.courses.searchPlaceholder}
          className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 outline-none focus:border-indigo-500 md:col-span-2"
        />
        <select
          value={languageCode}
          onChange={(e) => {
            const lang = languages.find((l) => l.code === e.target.value);
            setLanguageCode(e.target.value);
            setLevelScale(lang?.levelScale ?? '');
            setLevelCode('');
          }}
          className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 outline-none focus:border-indigo-500"
        >
          <option value="">{t.courses.allLanguages}</option>
          {languages
            .filter((l) => l.levelScale)
            .map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
        </select>
        <select
          value={levelScale}
          onChange={(e) => {
            setLevelScale(e.target.value);
            setLevelCode('');
          }}
          className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 outline-none focus:border-indigo-500"
        >
          <option value="">{t.courses.allScales}</option>
          {levelScales.map((s) => (
            <option key={s.scale} value={s.scale}>
              {s.scale}
            </option>
          ))}
        </select>
        <select
          value={levelCode}
          onChange={(e) => setLevelCode(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 outline-none focus:border-indigo-500"
        >
          <option value="">{t.courses.allLevels}</option>
          {currentLevels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 outline-none focus:border-indigo-500 md:col-span-2"
        >
          <option value="">{t.courses.allCategories}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : courses.length === 0 ? (
        <p className="mt-10 text-center text-slate-500">
          {hasFilter ? t.courses.noResults : t.courses.noCourses}
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </main>
  );
}
