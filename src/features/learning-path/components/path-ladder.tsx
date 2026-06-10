'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Lock, Check, Flag, Trophy } from 'lucide-react';
import { lessonTypeTheme } from '@/lib/theme-maps';
import { useI18n } from '@/i18n';
import type { LearningPathItem } from '../api';

function statusLabel(t: ReturnType<typeof useI18n>['t'], status: string) {
  if (status === 'available') return t.path.available;
  if (status === 'locked') return t.path.locked;
  if (status === 'completed') return t.path.completed;
  return status;
}

export function PathLadder({ items }: { items: LearningPathItem[] }) {
  const { t } = useI18n();

  return (
    <div className="relative pl-2">
      {/* Đường nối dọc */}
      <div className="absolute bottom-6 left-[34px] top-6 w-0.5 bg-slate-200" aria-hidden />

      <div className="space-y-3">
        {items.map((item, i) => {
          const theme = lessonTypeTheme(item.skill);
          const locked = item.status === 'locked';
          const completed = item.status === 'completed';
          const available = item.status === 'available';
          const checkpoint = item.nodeType === 'checkpoint';
          const boss = item.nodeType === 'boss_test';

          const node = (
            <span
              className={`relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-sm ${
                completed
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                  : locked
                    ? 'border border-slate-200 bg-slate-100 text-slate-400'
                    : `bg-gradient-to-br ${theme.gradient} text-white`
              }`}
            >
              {available && (
                <motion.span
                  className="absolute inset-0 rounded-2xl ring-2 ring-blue-400"
                  animate={{ opacity: [0.7, 0, 0.7], scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  aria-hidden
                />
              )}
              {completed ? (
                <Check className="h-7 w-7" />
              ) : locked ? (
                <Lock className="h-5 w-5" />
              ) : boss ? (
                <Trophy className="h-6 w-6" />
              ) : checkpoint ? (
                <Flag className="h-6 w-6" />
              ) : (
                <span>{theme.icon}</span>
              )}
            </span>
          );

          const body = (
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="truncate font-semibold text-slate-950">
                  {item.lesson.title}
                </span>
                {boss && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-700">
                    {t.path.boss}
                  </span>
                )}
                {checkpoint && !boss && (
                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-bold text-blue-700">
                    {t.path.checkpoint}
                  </span>
                )}
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                {available && item.recommendedReason ? (
                  <span className="font-medium text-blue-700">★ {item.recommendedReason}</span>
                ) : (
                  (item.recommendedReason ?? t.dashboard.continuePathDesc)
                )}
              </span>
            </span>
          );

          const className = `group flex items-center gap-4 rounded-xl border p-3 transition ${
            locked
              ? 'border-slate-200 bg-white opacity-70'
              : available
                ? 'border-blue-200 bg-blue-50/40 hover:-translate-y-0.5 hover:shadow-md'
                : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:shadow-md'
          }`;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.03, 0.3) }}
            >
              {locked ? (
                <div className={className}>
                  {node}
                  {body}
                  <span className="shrink-0 text-xs font-semibold text-slate-400">
                    {statusLabel(t, item.status)}
                  </span>
                </div>
              ) : (
                <Link href={`/lessons/${item.lesson.id}`} className={className}>
                  {node}
                  {body}
                  <span className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500">
                    ›
                  </span>
                </Link>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
