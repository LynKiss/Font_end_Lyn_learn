'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { adminCoursesApi, categoriesApi, coursesApi, metadataApi } from '../api';
import { ApiError } from '@/lib/api-client';
import { Alert, Badge, Button, Card, Field, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Category, Course, ExerciseType, Lesson, LessonType, Vocabulary } from '../types';

const LESSON_TYPES: LessonType[] = ['vocab', 'grammar', 'listening', 'reading', 'speaking', 'writing'];
const EXERCISE_TYPES: ExerciseType[] = [
  'mcq',
  'fill_blank',
  'matching',
  'reorder',
  'dictation',
  'reading_comprehension',
  'translation',
  'error_correction',
  'speaking',
  'writing',
];

const lessonTemplates: Record<LessonType, string> = {
  vocab: 'Core vocabulary, meaning, example sentence, and context practice.',
  grammar: 'Explain the form, use cases, examples, and common mistakes.',
  listening: 'Add audio, transcript, dictation, and comprehension checks.',
  reading: 'Add a short passage, context vocabulary, and comprehension questions.',
  speaking: 'Add a speaking prompt, model answer, and pronunciation focus.',
  writing: 'Add a writing prompt, rubric, examples, and revision goals.',
};

export function CourseManager() {
  const { t } = useI18n();
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [languages, setLanguages] = useState<{ code: string; name: string; levelScale: string | null }[]>([]);
  const [scales, setScales] = useState<{ scale: string; codes: string[] }[]>([]);
  const [selected, setSelected] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [languageCode, setLanguageCode] = useState('en');
  const [levelScale, setLevelScale] = useState('CEFR');
  const [levelCode, setLevelCode] = useState('A1');
  const [categoryId, setCategoryId] = useState('');
  const [unitTitle, setUnitTitle] = useState('');
  const [lessonUnitId, setLessonUnitId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<LessonType>('vocab');
  const [lessonIntro, setLessonIntro] = useState(lessonTemplates.vocab);
  const [exerciseLessonId, setExerciseLessonId] = useState('');
  const [exerciseType, setExerciseType] = useState<ExerciseType>('mcq');
  const [exercisePrompt, setExercisePrompt] = useState('');
  const [exerciseOptions, setExerciseOptions] = useState('Option A|Option B|Option C');
  const [exerciseAnswer, setExerciseAnswer] = useState('0');
  const [vocabLessonId, setVocabLessonId] = useState('');
  const [vocabWord, setVocabWord] = useState('');
  const [vocabMeaning, setVocabMeaning] = useState('');

  async function refresh() {
    setCourses(await adminCoursesApi.listAll());
  }

  async function refreshSelected(id = selected?.id) {
    if (id) setSelected(await coursesApi.get(id));
  }

  useEffect(() => {
    refresh().catch(() => setCourses([]));
    categoriesApi.list().then(setCategories).catch(() => {});
    metadataApi.languages().then(setLanguages).catch(() => {});
    metadataApi.levelScales().then(setScales).catch(() => {});
  }, []);

  const currentLevels = scales.find((scale) => scale.scale === levelScale)?.codes ?? [];
  const lessons = useMemo(
    () => selected?.units?.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unitTitle: unit.title }))) ?? [],
    [selected],
  );

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await adminCoursesApi.create({
        title,
        description,
        languageCode,
        levelScale: levelScale as Course['levelScale'],
        levelCode,
        isPublished: false,
        categoryId: categoryId || undefined,
      });
      setTitle('');
      setDescription('');
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Create course failed');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(course: Course) {
    await adminCoursesApi.update(course.id, { isPublished: !course.isPublished });
    await refresh();
    await refreshSelected(course.id);
  }

  async function updateSelectedCourse(payload: Partial<{ title: string; description: string; categoryId: string }>) {
    if (!selected) return;
    await adminCoursesApi.update(selected.id, payload);
    await refresh();
    await refreshSelected(selected.id);
  }

  async function removeCourse(course: Course) {
    await adminCoursesApi.remove(course.id);
    if (selected?.id === course.id) setSelected(null);
    await refresh();
  }

  async function addUnit() {
    if (!selected || !unitTitle.trim()) return;
    await adminCoursesApi.createUnit(selected.id, {
      title: unitTitle,
      orderIndex: selected.units?.length ?? 0,
    });
    setUnitTitle('');
    await refreshSelected();
  }

  async function addLesson() {
    if (!lessonUnitId || !lessonTitle.trim()) return;
    await adminCoursesApi.createLesson(lessonUnitId, {
      title: lessonTitle,
      lessonType,
      isPublished: true,
      estimatedMinutes: 12,
      orderIndex: lessons.filter((lesson) => lesson.unitTitle).length,
      content: {
        intro: lessonIntro,
        objectives: [`Complete: ${lessonTitle}`],
        blocks: [{ type: 'paragraph', title: t.lesson.explanation, text: lessonIntro || lessonTemplates[lessonType] }],
      },
    });
    setLessonTitle('');
    setLessonIntro(lessonTemplates[lessonType]);
    await refreshSelected();
  }

  async function addExercise() {
    if (!exerciseLessonId || !exercisePrompt.trim()) return;
    await adminCoursesApi.createExercise(exerciseLessonId, {
      type: exerciseType,
      prompt: exercisePrompt,
      points: 10,
      orderIndex: 0,
      ...buildExercisePayload(exerciseType, exerciseOptions, exerciseAnswer),
    });
    setExercisePrompt('');
    await refreshSelected();
  }

  async function addVocabulary() {
    if (!vocabLessonId || !vocabWord.trim() || !vocabMeaning.trim()) return;
    await adminCoursesApi.createVocabulary(vocabLessonId, {
      word: vocabWord,
      meaning: vocabMeaning,
    });
    setVocabWord('');
    setVocabMeaning('');
    await refreshSelected();
  }

  async function patchUnit(id: string, payload: { title?: string; orderIndex?: number }) {
    await adminCoursesApi.updateUnit(id, payload);
    await refreshSelected();
  }

  async function patchLesson(lesson: Lesson, payload: { title?: string; isPublished?: boolean; orderIndex?: number }) {
    await adminCoursesApi.updateLesson(lesson.id, payload);
    await refreshSelected();
  }

  if (!courses) return <Spinner />;

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
      <aside className="space-y-6">
        <Card>
          <h2 className="font-semibold text-slate-950">{t.admin.createCourse}</h2>
          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label={t.admin.title} value={title} onChange={(event) => setTitle(event.target.value)} required />
            <Field label={t.admin.description} value={description} onChange={(event) => setDescription(event.target.value)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={languageCode}
                onChange={(event) => {
                  const lang = languages.find((item) => item.code === event.target.value);
                  setLanguageCode(event.target.value);
                  setLevelScale(lang?.levelScale ?? 'CEFR');
                }}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                {languages.filter((lang) => lang.levelScale).map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
              <select value={levelScale} onChange={(event) => setLevelScale(event.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
                {scales.map((scale) => <option key={scale.scale} value={scale.scale}>{scale.scale}</option>)}
              </select>
              <select value={levelCode} onChange={(event) => setLevelCode(event.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
                {currentLevels.map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
                <option value="">{t.admin.noCategory}</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.icon} {category.name}</option>)}
              </select>
            </div>
            <Button type="submit" disabled={saving}>{saving ? t.common.loading : t.common.create}</Button>
          </form>
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-950">
            {t.admin.courseList} ({courses.length})
          </h2>
          <div className="mt-3 max-h-[620px] space-y-2 overflow-auto pr-1">
            {courses.map((course) => (
              <button
                key={course.id}
                onClick={() => refreshSelected(course.id)}
                className={`block w-full rounded-lg border px-4 py-3 text-left transition ${
                  selected?.id === course.id ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Badge>{course.levelScale} {course.levelCode}</Badge>
                  <span className="truncate font-semibold text-slate-900">{course.title}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {course.languageCode.toUpperCase()} · {course.isPublished ? t.common.publish : t.common.preview}
                </p>
              </button>
            ))}
          </div>
        </Card>
      </aside>

      <section className="space-y-6">
        {selected ? (
          <>
            <Card className="bg-slate-950 text-white">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="min-w-0 flex-1">
                  <Badge>{selected.levelScale} {selected.levelCode}</Badge>
                  <input
                    value={selected.title}
                    onChange={(event) => setSelected({ ...selected, title: event.target.value })}
                    onBlur={(event) => updateSelectedCourse({ title: event.target.value })}
                    className="mt-3 w-full rounded-md border border-white/10 bg-white/10 px-3 py-2 text-xl font-bold outline-none focus:border-blue-300"
                  />
                  <textarea
                    value={selected.description ?? ''}
                    onChange={(event) => setSelected({ ...selected, description: event.target.value })}
                    onBlur={(event) => updateSelectedCourse({ description: event.target.value })}
                    rows={2}
                    className="mt-3 w-full rounded-md border border-white/10 bg-white/10 px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-300"
                    placeholder={t.admin.description}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => togglePublish(selected)}>
                    {selected.isPublished ? t.common.unpublish : t.common.publish}
                  </Button>
                  <Button variant="secondary" onClick={() => removeCourse(selected)}>
                    {t.common.delete}
                  </Button>
                </div>
              </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <h3 className="font-semibold text-slate-950">{t.admin.addUnit}</h3>
                <div className="mt-3 flex gap-2">
                  <input value={unitTitle} onChange={(event) => setUnitTitle(event.target.value)} className="min-w-0 flex-1 rounded-md border px-3 py-2 text-sm" placeholder={t.admin.title} />
                  <Button onClick={addUnit}>{t.common.create}</Button>
                </div>
              </Card>

              <Card>
                <h3 className="font-semibold text-slate-950">{t.admin.addLesson}</h3>
                <div className="mt-3 grid gap-2">
                  <select value={lessonUnitId} onChange={(event) => setLessonUnitId(event.target.value)} className="rounded-md border px-3 py-2 text-sm">
                    <option value="">{t.admin.unitsLessons}</option>
                    {selected.units?.map((unit) => <option key={unit.id} value={unit.id}>{unit.title}</option>)}
                  </select>
                  <select
                    value={lessonType}
                    onChange={(event) => {
                      const next = event.target.value as LessonType;
                      setLessonType(next);
                      setLessonIntro(lessonTemplates[next]);
                    }}
                    className="rounded-md border px-3 py-2 text-sm"
                  >
                    {LESSON_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                  <input value={lessonTitle} onChange={(event) => setLessonTitle(event.target.value)} className="rounded-md border px-3 py-2 text-sm" placeholder={t.admin.title} />
                  <textarea value={lessonIntro} onChange={(event) => setLessonIntro(event.target.value)} rows={3} className="rounded-md border px-3 py-2 text-sm" />
                  <Button onClick={addLesson}>{t.common.create}</Button>
                </div>
              </Card>
            </div>

            <Card>
              <h3 className="font-semibold text-slate-950">{t.admin.addExercise} / {t.admin.addVocabulary}</h3>
              <div className="mt-3 grid gap-2 lg:grid-cols-2">
                <select value={exerciseLessonId} onChange={(event) => { setExerciseLessonId(event.target.value); setVocabLessonId(event.target.value); }} className="rounded-md border px-3 py-2 text-sm">
                  <option value="">{t.admin.unitsLessons}</option>
                  {lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.unitTitle} / {lesson.title}</option>)}
                </select>
                <select value={exerciseType} onChange={(event) => setExerciseType(event.target.value as ExerciseType)} className="rounded-md border px-3 py-2 text-sm">
                  {EXERCISE_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
                <input value={exercisePrompt} onChange={(event) => setExercisePrompt(event.target.value)} className="rounded-md border px-3 py-2 text-sm" placeholder={t.admin.prompt} />
                <input value={exerciseOptions} onChange={(event) => setExerciseOptions(event.target.value)} className="rounded-md border px-3 py-2 text-sm" placeholder="A|B|C or left=right" />
                <input value={exerciseAnswer} onChange={(event) => setExerciseAnswer(event.target.value)} className="rounded-md border px-3 py-2 text-sm" placeholder={t.admin.answer} />
                <Button onClick={addExercise}>{t.admin.addExercise}</Button>
                <input value={vocabWord} onChange={(event) => setVocabWord(event.target.value)} className="rounded-md border px-3 py-2 text-sm" placeholder={t.admin.vocabulary} />
                <input value={vocabMeaning} onChange={(event) => setVocabMeaning(event.target.value)} className="rounded-md border px-3 py-2 text-sm" placeholder={t.admin.answer} />
              </div>
              <Button className="mt-3" variant="secondary" onClick={addVocabulary}>{t.admin.addVocabulary}</Button>
            </Card>

            <Card>
              <h3 className="font-semibold text-slate-950">{t.admin.contentTree}</h3>
              <div className="mt-4 space-y-4">
                {selected.units?.map((unit, unitIndex) => (
                  <div key={unit.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center">
                      <input
                        value={unit.title}
                        onChange={(event) => setSelected({
                          ...selected,
                          units: selected.units?.map((item) => item.id === unit.id ? { ...item, title: event.target.value } : item),
                        })}
                        onBlur={(event) => patchUnit(unit.id, { title: event.target.value })}
                        className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                      />
                      <OrderButtons
                        index={unitIndex}
                        count={selected.units?.length ?? 0}
                        onMove={(next) => patchUnit(unit.id, { orderIndex: next })}
                      />
                      <Button variant="secondary" onClick={async () => { await adminCoursesApi.removeUnit(unit.id); await refreshSelected(); }}>
                        {t.common.delete}
                      </Button>
                    </div>
                    <div className="mt-3 space-y-3">
                      {unit.lessons.map((lesson, lessonIndex) => (
                        <LessonEditor
                          key={lesson.id}
                          lesson={lesson}
                          index={lessonIndex}
                          count={unit.lessons.length}
                          onPatch={(payload) => patchLesson(lesson, payload)}
                          onRemove={async () => { await adminCoursesApi.removeLesson(lesson.id); await refreshSelected(); }}
                          onRefresh={refreshSelected}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        ) : (
          <Card>{t.admin.selectCourseHint}</Card>
        )}
      </section>
    </div>
  );
}

function LessonEditor({
  lesson,
  index,
  count,
  onPatch,
  onRemove,
  onRefresh,
}: {
  lesson: Lesson;
  index: number;
  count: number;
  onPatch: (payload: { title?: string; isPublished?: boolean; orderIndex?: number }) => Promise<void>;
  onRemove: () => Promise<void>;
  onRefresh: () => Promise<void>;
}) {
  const { t } = useI18n();
  const [local, setLocal] = useState(lesson.title);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <input
          value={local}
          onChange={(event) => setLocal(event.target.value)}
          onBlur={(event) => onPatch({ title: event.target.value })}
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
        />
        <Badge>{lesson.lessonType}</Badge>
        <OrderButtons index={index} count={count} onMove={(next) => onPatch({ orderIndex: next })} />
        <Button variant="secondary" onClick={() => onPatch({ isPublished: !lesson.isPublished })}>
          {lesson.isPublished ? t.common.unpublish : t.common.publish}
        </Button>
        <Button variant="secondary" onClick={onRemove}>{t.common.delete}</Button>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <EditorList title={t.admin.exercises} items={lesson.exercises ?? []} onRefresh={onRefresh} />
        <EditorList title={t.admin.vocabulary} items={lesson.vocabulary ?? []} onRefresh={onRefresh} />
      </div>
    </div>
  );
}

function EditorList({
  title,
  items,
  onRefresh,
}: {
  title: string;
  items: (NonNullable<Lesson['exercises']>[number] | Vocabulary)[];
  onRefresh: () => Promise<void>;
}) {
  const { t } = useI18n();
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {title} ({items.length})
      </p>
      <div className="mt-2 space-y-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-md border border-slate-200 bg-white p-2 text-sm">
            {'prompt' in item ? (
              <ExerciseInline item={item} onRefresh={onRefresh} />
            ) : (
              <VocabularyInline item={item} onRefresh={onRefresh} />
            )}
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-slate-400">{t.common.notReady}</p>}
      </div>
    </div>
  );
}

function ExerciseInline({ item, onRefresh }: { item: NonNullable<Lesson['exercises']>[number]; onRefresh: () => Promise<void> }) {
  const { t } = useI18n();
  const [prompt, setPrompt] = useState(item.prompt);
  return (
    <div className="flex flex-col gap-2">
      <Badge>{item.type}</Badge>
      <input
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        onBlur={async (event) => { await adminCoursesApi.updateExercise(item.id, { prompt: event.target.value }); await onRefresh(); }}
        className="rounded-md border border-slate-300 px-2 py-1 text-sm"
      />
      <div className="flex gap-2">
        <Button variant="secondary" aria-label="Move up" onClick={async () => { await adminCoursesApi.updateExercise(item.id, { orderIndex: item.orderIndex - 1 }); await onRefresh(); }}>
          ↑
        </Button>
        <Button variant="secondary" onClick={async () => { await adminCoursesApi.removeExercise(item.id); await onRefresh(); }}>
          {t.common.delete}
        </Button>
      </div>
    </div>
  );
}

function VocabularyInline({ item, onRefresh }: { item: Vocabulary; onRefresh: () => Promise<void> }) {
  const { t } = useI18n();
  const [word, setWord] = useState(item.word);
  const [meaning, setMeaning] = useState(item.meaning);
  return (
    <div className="grid gap-2">
      <input value={word} onChange={(event) => setWord(event.target.value)} onBlur={async (event) => { await adminCoursesApi.updateVocabulary(item.id, { word: event.target.value }); await onRefresh(); }} className="rounded-md border border-slate-300 px-2 py-1 text-sm font-semibold" />
      <input value={meaning} onChange={(event) => setMeaning(event.target.value)} onBlur={async (event) => { await adminCoursesApi.updateVocabulary(item.id, { meaning: event.target.value }); await onRefresh(); }} className="rounded-md border border-slate-300 px-2 py-1 text-sm" />
      <Button variant="secondary" onClick={async () => { await adminCoursesApi.removeVocabulary(item.id); await onRefresh(); }}>
        {t.common.delete}
      </Button>
    </div>
  );
}

function OrderButtons({
  index,
  count,
  onMove,
}: {
  index: number;
  count: number;
  onMove: (next: number) => Promise<void>;
}) {
  return (
    <div className="flex gap-1">
      <Button variant="secondary" aria-label="Move up" disabled={index <= 0} onClick={() => onMove(index - 1)}>↑</Button>
      <Button variant="secondary" aria-label="Move down" disabled={index >= count - 1} onClick={() => onMove(index + 1)}>↓</Button>
    </div>
  );
}

function buildExercisePayload(type: ExerciseType, rawOptions: string, rawAnswer: string) {
  const options = rawOptions.split('|').map((item) => item.trim()).filter(Boolean);
  if (type === 'mcq' || type === 'reading_comprehension') {
    return { content: { options }, answer: { correctIndex: Number(rawAnswer) || 0 } };
  }
  if (type === 'reorder') {
    return { content: { words: options }, answer: { order: options.map((_, index) => index) } };
  }
  if (type === 'matching') {
    const pairs = options.map((item) => {
      const [left, right] = item.split('=');
      return { left: left?.trim() ?? item, right: right?.trim() ?? item };
    });
    return { content: { pairs }, answer: { pairs: Object.fromEntries(pairs.map((pair) => [pair.left, pair.right])) } };
  }
  return { content: null, answer: { accepted: [rawAnswer], text: rawAnswer } };
}
