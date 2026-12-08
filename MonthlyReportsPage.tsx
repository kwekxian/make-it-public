import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FileDown, Printer } from 'lucide-react';
import { CalorieSummaryChart, WeightProgressChart } from '../components/Charts';
import { TranslationDict } from '../i18n/translations';
import { ExerciseType, MomoStoreState } from '../types/momo';
import {
  formatBodyFat,
  formatCalories,
  formatDisplayDate,
  formatDuration,
  formatMonthYearDisplay,
  formatWeight,
  getCurrentYearMonth,
  kgToLbs,
  shiftMonthYYYYMM,
} from '../utils/calculations';
import { generateMonthlyPdfReport } from '../utils/pdfReport';

interface MonthlyReportsPageProps {
  state: MomoStoreState;
  t: TranslationDict;
}

export const MonthlyReportsPage: React.FC<MonthlyReportsPageProps> = ({ state, t }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentYearMonth());
  const [exportingPdf, setExportingPdf] = useState(false);

  const lang = state.settings.language;
  const units = state.settings.unitSystem;
  const prevMonth = shiftMonthYYYYMM(selectedMonth, -1);

  const [selYear, selMonthNum] = selectedMonth.split('-').map(Number);

  const monthYears = useMemo(() => {
    const curY = new Date().getFullYear();
    const years = new Set<number>([curY - 1, curY, curY + 1]);
    for (const w of state.weights) years.add(Number(w.date.slice(0, 4)));
    for (const f of state.foods) years.add(Number(f.date.slice(0, 4)));
    for (const e of state.exercises) years.add(Number(e.date.slice(0, 4)));
    return Array.from(years).sort((a, b) => a - b);
  }, [state.weights, state.foods, state.exercises]);

  const monthWeights = useMemo(
    () =>
      state.weights
        .filter((w) => w.date.startsWith(selectedMonth))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.weights, selectedMonth]
  );

  const monthBodyFats = useMemo(
    () =>
      state.bodyFats
        .filter((b) => b.date.startsWith(selectedMonth))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.bodyFats, selectedMonth]
  );

  const monthFoods = useMemo(
    () => state.foods.filter((f) => f.date.startsWith(selectedMonth)),
    [state.foods, selectedMonth]
  );

  const prevMonthFoods = useMemo(
    () => state.foods.filter((f) => f.date.startsWith(prevMonth)),
    [state.foods, prevMonth]
  );

  const monthExercises = useMemo(
    () =>
      state.exercises
        .filter((e) => e.date.startsWith(selectedMonth))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.exercises, selectedMonth]
  );

  const prevMonthExercises = useMemo(
    () => state.exercises.filter((e) => e.date.startsWith(prevMonth)),
    [state.exercises, prevMonth]
  );

  const dailyCalories = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of monthFoods) {
      map.set(f.date, (map.get(f.date) || 0) + f.calories);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, calories]) => ({ date, calories }));
  }, [monthFoods]);

  const totalIntake = monthFoods.reduce((sum, f) => sum + f.calories, 0);
  const avgDailyIntake = dailyCalories.length > 0 ? totalIntake / dailyCalories.length : 0;

  const prevDailySet = new Set(prevMonthFoods.map((f) => f.date));
  const prevTotalIntake = prevMonthFoods.reduce((sum, f) => sum + f.calories, 0);
  const prevAvgIntake = prevDailySet.size > 0 ? prevTotalIntake / prevDailySet.size : 0;

  const totalBurned = monthExercises.reduce((sum, e) => sum + e.caloriesBurned, 0);
  const prevTotalBurned = prevMonthExercises.reduce((sum, e) => sum + e.caloriesBurned, 0);

  const weightDeltaMonthKg =
    monthWeights.length >= 2
      ? monthWeights[monthWeights.length - 1].weightKg - monthWeights[0].weightKg
      : null;

  const formatSignedWeight = (deltaKg: number | null) => {
    if (deltaKg === null) return '—';
    const val = units === 'imperial' ? kgToLbs(deltaKg) : deltaKg;
    const suffix = units === 'imperial' ? 'lbs' : 'kg';
    return `${val > 0.05 ? '+' : ''}${val.toFixed(1)} ${suffix}`;
  };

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

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      await generateMonthlyPdfReport(state, selectedMonth);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Month Navigation */}
      <div className="bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.reportsTitle} · {formatMonthYearDisplay(selectedMonth, lang)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t.reportsDesc}
          </p>
        </div>

        {/* Controls (hidden on print) */}
        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthYYYYMM(m, -1))}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[42px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-xs font-medium cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t.prevMonth}</span>
          </button>

          {/* Month & Year Selectors (works cleanly in all browsers including Safari/Firefox) */}
          <select
            aria-label="Month"
            value={selMonthNum}
            onChange={(e) =>
              setSelectedMonth(`${selYear}-${String(e.target.value).padStart(2, '0')}`)
            }
            className="px-2.5 py-2 min-h-[42px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {formatMonthYearDisplay(`${selYear}-${String(m).padStart(2, '0')}`, lang)}
              </option>
            ))}
          </select>

          <select
            aria-label="Year"
            value={selYear}
            onChange={(e) =>
              setSelectedMonth(`${e.target.value}-${String(selMonthNum).padStart(2, '0')}`)
            }
            className="px-2.5 py-2 min-h-[42px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
          >
            {monthYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthYYYYMM(m, 1))}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[42px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-xs font-medium cursor-pointer"
          >
            <span>{t.nextMonth}</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>{exportingPdf ? t.generatingPdf : t.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t.printReport}</span>
          </button>
        </div>
      </div>

      {/* Monthly Progress Comparison KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-break-avoid">
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.weightChangeMonth}</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatSignedWeight(weightDeltaMonthKg)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {monthWeights.length} {t.itemsCount}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.totalMonthlyIntake}</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatCalories(totalIntake)} {t.kcalUnit}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {t.daysLogged}: {dailyCalories.length}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.dailyAverageIntake}</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatCalories(avgDailyIntake)} {t.kcalUnit}
          </div>
          <div className="text-xs text-purple-800 dark:text-purple-300 mt-1 tabular-nums">
            {t.vsPreviousMonth}: {prevAvgIntake > 0 ? `${avgDailyIntake - prevAvgIntake >= 0 ? '+' : ''}${Math.round(avgDailyIntake - prevAvgIntake)} ${t.kcalUnit}` : '—'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.totalBurned}</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatCalories(totalBurned)} {t.kcalUnit}
          </div>
          <div className="text-xs text-purple-800 dark:text-purple-300 mt-1 tabular-nums">
            {t.vsPreviousMonth}: {prevTotalBurned > 0 || totalBurned > 0 ? `${totalBurned - prevTotalBurned >= 0 ? '+' : ''}${Math.round(totalBurned - prevTotalBurned)} ${t.kcalUnit}` : '—'}
          </div>
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-break-avoid">
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            {t.weightProgress}
          </h2>
          <WeightProgressChart
            records={monthWeights}
            targetWeightKg={state.profile.targetWeightKg}
            units={units}
            t={t}
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            {t.dailyCalorieBreakdown}
          </h2>
          <CalorieSummaryChart
            days={dailyCalories}
            goal={state.profile.dailyCalorieGoal}
            t={t}
          />
        </div>
      </section>

      {/* Weight & BMI History + Body Fat History */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-break-avoid">
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-blue-100 dark:border-slate-800">
            {t.weightHistory} &amp; {t.bmiHistoryTitle}
          </h2>
          {monthWeights.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">{t.noDataForMonth}</p>
          ) : (
            <table className="w-full text-left text-sm mt-2">
              <thead>
                <tr className="border-b border-blue-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-2 font-medium">{t.dateLabel}</th>
                  <th className="py-2 font-medium">{t.weightLabel}</th>
                  <th className="py-2 font-medium">{t.bmiTitle}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 dark:divide-slate-800">
                {monthWeights.map((w) => (
                  <tr key={w.id}>
                    <td className="py-2.5 tabular-nums">{formatDisplayDate(w.date)}</td>
                    <td className="py-2.5 font-bold tabular-nums">{formatWeight(w.weightKg, units)}</td>
                    <td className="py-2.5 tabular-nums">{w.bmi ? w.bmi.toFixed(1) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-blue-100 dark:border-slate-800">
            {t.bodyFatHistory}
          </h2>
          {monthBodyFats.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">{t.noDataForMonth}</p>
          ) : (
            <table className="w-full text-left text-sm mt-2">
              <thead>
                <tr className="border-b border-blue-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-2 font-medium">{t.dateLabel}</th>
                  <th className="py-2 font-medium">{t.bodyFatPctLabel}</th>
                  <th className="py-2 font-medium">{t.noteLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 dark:divide-slate-800">
                {monthBodyFats.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 tabular-nums">{formatDisplayDate(b.date)}</td>
                    <td className="py-2.5 font-bold tabular-nums">{formatBodyFat(b.bodyFatPct)}</td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-400">{b.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Daily Food Calorie Table & Exercise Table */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-break-avoid">
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-blue-100 dark:border-slate-800">
            {t.dailyCalorieBreakdown}
          </h2>
          {dailyCalories.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">{t.noDataForMonth}</p>
          ) : (
            <table className="w-full text-left text-sm mt-2">
              <thead>
                <tr className="border-b border-blue-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-2 font-medium">{t.dateLabel}</th>
                  <th className="py-2 font-medium">{t.caloriesConsumed}</th>
                  <th className="py-2 font-medium">{t.caloriesRemaining}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 dark:divide-slate-800">
                {dailyCalories.map((d) => {
                  const diff = state.profile.dailyCalorieGoal - d.calories;
                  return (
                    <tr key={d.date}>
                      <td className="py-2.5 tabular-nums">{formatDisplayDate(d.date)}</td>
                      <td className="py-2.5 font-bold tabular-nums">
                        {formatCalories(d.calories)} {t.kcalUnit}
                      </td>
                      <td
                        className={`py-2.5 tabular-nums ${
                          diff >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-purple-800 dark:text-purple-300'
                        }`}
                      >
                        {diff >= 0
                          ? `${formatCalories(diff)} ${t.kcalUnit}`
                          : `${formatCalories(Math.abs(diff))} ${t.kcalUnit} (${t.overGoal})`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-blue-100 dark:border-slate-800">
            {t.pdfExerciseSection}
          </h2>
          {monthExercises.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">{t.noDataForMonth}</p>
          ) : (
            <table className="w-full text-left text-sm mt-2">
              <thead>
                <tr className="border-b border-blue-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-2 font-medium">{t.dateLabel}</th>
                  <th className="py-2 font-medium">{t.exerciseType}</th>
                  <th className="py-2 font-medium">{t.totalDuration}</th>
                  <th className="py-2 font-medium">{t.caloriesBurned}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 dark:divide-slate-800">
                {monthExercises.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-2.5 tabular-nums">{formatDisplayDate(ex.date)}</td>
                    <td className="py-2.5 font-medium">{ex.customName || getExerciseLabel(ex.type)}</td>
                    <td className="py-2.5 tabular-nums">{formatDuration(ex.durationMinutes, lang)}</td>
                    <td className="py-2.5 tabular-nums">
                      {formatCalories(ex.caloriesBurned)} {t.kcalUnit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
