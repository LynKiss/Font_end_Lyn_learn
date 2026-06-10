'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/i18n';
import {
  personalizationApi,
  type SkillMastery,
  type MistakeEvent,
} from '../api';

function barColor(score: number) {
  if (score < 40) return 'bg-red-500';
  if (score < 65) return 'bg-amber-500';
  return 'bg-teal-600';
}

export function WeakSpots() {
  const { t } = useI18n();
  const skills = t.personalization.skills as Record<string, string>;
  const mistakeTypes = t.personalization.mistakeTypes as Record<string, string>;
  const [mastery, setMastery] = useState<SkillMastery[]>([]);
  const [mistakes, setMistakes] = useState<MistakeEvent[]>([]);

  useEffect(() => {
    personalizationApi.mastery().then(setMastery).catch(() => {});
    personalizationApi.mistakes(6).then(setMistakes).catch(() => {});
  }, []);

  const ranked = [...mastery].sort((a, b) => a.masteryScore - b.masteryScore);
  const hasData = mastery.some((m) => m.hasData);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t.personalization.weakSpots}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">{t.personalization.weakSpotsDesc}</p>
        </div>
        <Link
          href="/learning-path"
          className="shrink-0 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800"
        >
          {t.personalization.practiceNow}
        </Link>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        {/* Skill map */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t.personalization.skillRadar}
          </p>
          <div className="mt-3 space-y-2.5">
            {ranked.map((m) => (
              <div key={m.skill}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {skills[m.skill] ?? m.skill}
                  </span>
                  <span className="text-slate-400">{m.masteryScore}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barColor(m.masteryScore)}`}
                    style={{ width: `${m.masteryScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent mistakes */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t.personalization.recentMistakes}
          </p>
          {mistakes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              {hasData ? t.personalization.noMistakes : t.personalization.noMistakes}
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {mistakes.map((m) => (
                <div key={m.id} className="rounded-md border border-slate-200 bg-slate-50 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
                      {mistakeTypes[m.mistakeType] ?? m.mistakeType}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {skills[m.skill] ?? m.skill}
                    </span>
                  </div>
                  {m.correctAnswer && (
                    <p className="mt-1.5 truncate text-xs text-slate-600">
                      <span className="text-slate-400">{t.personalization.correctAnswer}: </span>
                      <span className="font-semibold text-emerald-700">{m.correctAnswer}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
