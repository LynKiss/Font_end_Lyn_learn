'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { lessonTypeTheme, type Theme } from '@/lib/theme-maps';
import type { Unit } from '../types';

export type NodeStatus = 'completed' | 'available' | 'locked';

// Độ lệch ngang tạo dáng "rắn bò" như Duolingo.
const OFFSETS = [0, 48, 80, 48, 0, -48, -80, -48];

export function SkillTree({
  units,
  statusOf,
  sectionTheme,
}: {
  units: Unit[];
  statusOf: (lessonId: string) => NodeStatus;
  sectionTheme: Theme;
}) {
  return (
    <div className="space-y-10">
      {units.map((unit) => (
        <section key={unit.id}>
          {/* Banner chương theo chủ đề */}
          <div
            className={`flex items-center gap-3 rounded-2xl bg-gradient-to-r ${sectionTheme.gradient} px-5 py-4 text-white shadow-md`}
          >
            <span className="text-2xl">{sectionTheme.icon}</span>
            <h2 className="text-lg font-extrabold">{unit.title}</h2>
          </div>

          <div className="mt-6 flex flex-col items-center gap-5">
            {unit.lessons.map((lesson, i) => {
              const status = statusOf(lesson.id);
              const theme = lessonTypeTheme(lesson.lessonType);
              const offset = OFFSETS[i % OFFSETS.length];
              return (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, y: 16, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.3 }}
                  style={{ transform: `translateX(${offset}px)` }}
                >
                  <SkillNode lesson={lesson} status={status} theme={theme} />
                </motion.div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function SkillNode({
  lesson,
  status,
  theme,
}: {
  lesson: Unit['lessons'][number];
  status: NodeStatus;
  theme: Theme;
}) {
  const locked = status === 'locked';
  const completed = status === 'completed';

  const circle = (
    <div className="flex flex-col items-center">
      <div className="relative">
        {status === 'available' && (
          <span className="absolute -inset-1.5 animate-ping rounded-full bg-blue-400/40" />
        )}
        <div
          className={[
            'relative flex h-20 w-20 items-center justify-center rounded-full text-3xl shadow-lg transition',
            locked
              ? 'bg-slate-200 text-slate-400'
              : `bg-gradient-to-br ${theme.gradient} text-white`,
            !locked ? 'hover:scale-105' : '',
          ].join(' ')}
        >
          {locked ? '🔒' : completed ? '✓' : theme.icon}
          {completed && (
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-sm">
              ⭐
            </span>
          )}
        </div>
      </div>
      <span
        className={`mt-2 max-w-[140px] text-center text-sm font-semibold ${
          locked ? 'text-slate-400' : 'text-slate-800'
        }`}
      >
        {lesson.title}
      </span>
      <span className="text-xs text-slate-400">
        {lesson.lessonType} · {lesson.estimatedMinutes}′
      </span>
    </div>
  );

  if (locked) {
    return <div className="cursor-not-allowed opacity-70">{circle}</div>;
  }
  return (
    <Link href={`/lessons/${lesson.id}`} className="group">
      {circle}
    </Link>
  );
}
