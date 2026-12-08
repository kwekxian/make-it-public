import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ExerciseIllustration } from '../components/Illustrations';
import { MomoBunny } from '../components/MomoBunny';
import { TranslationDict } from '../i18n/translations';
import { ExerciseRecord, ExerciseType, UnitSystem } from '../types/momo';
import {
  formatCalories,
  formatDisplayDate,
  formatDistance,
  formatDuration,
  formatMonthYearDisplay,
  getCurrentYearMonth,
} from '../utils/calculations';

interface ExerciseTrackerPageProps {
  exercises: ExerciseRecord[];
  units: UnitSystem;
  language: 'en' | 'zh-CN' | 'zh-TW';
  onAddExercise: () => void;
  onEditExercise: (record: ExerciseRecord) => void;
  onDeleteExercise: (record: ExerciseRecord) => void;
  t: TranslationDict;
}

export const ExerciseTrackerPage: React.FC<ExerciseTrackerPageProps> = ({
  exercises,
  units,
  language,
  onAddExercise,
  onEditExercise,
  onDeleteExercise,
  t,
}) => {
  const [monthFilter, setMonthFilter] = useState<string>(getCurrentYearMonth());

  const availableMonths = useMemo(() => {
    const set = new Set<string>([getCurrentYearMonth()]);
    for (const ex of exercises) set.add(ex.date.slice(0, 7));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [exercises]);

  const filtered = useMemo(() => {
    const list =
      monthFilter === 'all'
        ? exercises
        : exercises.filter((e) => e.date.startsWith(monthFilter));
    return [...list].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [exercises, monthFilter]);

  const totalSessions = filtered.length;
  const totalMinutes = filtered.reduce((acc, e) => acc + e.durationMinutes, 0);
  const totalBurned = filtered.reduce((acc, e) => acc + e.caloriesBurned, 0);

  const getExerciseLabel = (ex: ExerciseType): string => {
    switch (ex) {
      case 'walking': return t.exWalking;
      case 'running': return t.exRunning;
      case 'cycling': return t.exCycling;
      case 'swimming': return t.exSwimming;
      case 'yoga': return t.exYoga;
      case 'strength': return t.exStrength;
      case 'hiit': return t.exHiit;
      case 'dancing': return t.exDancing;
      case 'hiking': return t.exHiking;
      default: return t.exOther;
    }
  };

  const suggestions = [
    { type: 'walking' as ExerciseType, title: t.sugGentleWalkTitle, desc: t.sugGentleWalkDesc },
    { type: 'yoga' as ExerciseType, title: t.sugStretchYogaTitle, desc: t.sugStretchYogaDesc },
    { type: 'cycling' as ExerciseType, title: t.sugSteadyCardioTitle, desc: t.sugSteadyCardioDesc },
    { type: 'strength' as ExerciseType, title: t.sugStrengthTitle, desc: t.sugStrengthDesc },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.exerciseTrackerTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t.exerciseTrackerDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddExercise}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.logExercise}</span>
        </button>
      </div>

      {/* Summary Bar + Filter */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.monthlyExerciseSummary}
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="ex-month-filter" className="text-xs text-slate-600 dark:text-slate-400">
              {t.filterMonth}:
            </label>
            <select
              id="ex-month-filter"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="px-3 py-1.5 min-h-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">{t.allMonths}</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthYearDisplay(m, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50/70 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.totalSessions}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {totalSessions}
            </div>
          </div>
          <div className="p-4 bg-blue-50/70 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.totalDuration}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {formatDuration(totalMinutes, language)}
            </div>
          </div>
          <div className="p-4 bg-blue-50/70 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.totalBurned}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {formatCalories(totalBurned)} {t.kcalUnit}
            </div>
          </div>
        </div>
      </section>

      {/* Exercise History List */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700">
        {filtered.length === 0 ? (
          <div className="p-10 flex flex-col items-center text-center">
            <MomoBunny expression="encouraging" size={82} />
            <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
              {t.noExerciseRecords}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t.noExerciseRecordsSub}
            </p>
            <button
              type="button"
              onClick={onAddExercise}
              className="mt-5 px-5 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:text-white border border-purple-400 text-sm font-bold cursor-pointer"
            >
              {t.logExercise}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-blue-100 dark:divide-slate-800">
            {filtered.map((ex) => (
              <div
                key={ex.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-blue-50/40 dark:hover:bg-slate-800/40"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <ExerciseIllustration type={ex.type} size={48} />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {ex.customName || getExerciseLabel(ex.type)}
                    </h3>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                      <span>{formatDisplayDate(ex.date)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatDuration(ex.durationMinutes, language)}</span>
                      {ex.distanceKm !== null && ex.distanceKm !== undefined && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{formatDistance(ex.distanceKm, units)}</span>
                        </>
                      )}
                      {ex.note && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{ex.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="text-right">
                    <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatCalories(ex.caloriesBurned)} {t.kcalUnit}
                    </div>
                    <div className="text-xs text-purple-800 dark:text-purple-300">
                      {ex.isEstimated ? t.estimatedBadge : t.manualBadge}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditExercise(ex)}
                      className="p-2.5 min-h-[40px] min-w-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-200 cursor-pointer"
                      aria-label={`${t.edit} ${ex.customName || getExerciseLabel(ex.type)}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExercise(ex)}
                      className="p-2.5 min-h-[40px] min-w-[40px] border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-800 hover:bg-rose-50 text-rose-700 dark:text-rose-400 cursor-pointer"
                      aria-label={`${t.delete} ${ex.customName || getExerciseLabel(ex.type)}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* General Exercise Suggestions (Non-Medical Wellness Guidance) */}
      <section className="bg-blue-50/70 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {t.exerciseSuggestionsTitle}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          {t.exerciseSuggestionsDisclaimer}
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {suggestions.map((s) => (
            <div
              key={s.title}
              className="bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 p-4 flex items-start gap-3"
            >
              <ExerciseIllustration type={s.type} size={44} />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
