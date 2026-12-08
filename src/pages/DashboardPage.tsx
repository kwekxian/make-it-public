import React, { useMemo, useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Plus,
  Scale,
  Utensils,
} from 'lucide-react';
import { CalorieSummaryChart, WeightProgressChart } from '../components/Charts';
import { ExerciseIllustration, ScaleHealthIllustration } from '../components/Illustrations';
import { BunnyExpression, MomoBunny } from '../components/MomoBunny';
import { getExerciseLabel, TranslationDict } from '../i18n/translations';
import { MomoStoreState, NavSection } from '../types/momo';
import {
  calculateBMI,
  calculateRemainingWeight,
  calculateWeightProgressPercent,
  formatBodyFat,
  formatCalories,
  formatDisplayDate,
  formatDuration,
  formatMonthYearDisplay,
  formatWeight,
  getBmiCategory,
  shiftDateISO,
} from '../utils/calculations';

interface DashboardPageProps {
  state: MomoStoreState;
  todayISO: string;
  onNavigate: (tab: NavSection) => void;
  onOpenAddFood: (dateISO: string) => void;
  onOpenAddWeight: () => void;
  onOpenAddExercise: () => void;
  onQuickSaveBodyFat: (pct: number) => void;
  t: TranslationDict;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  todayISO,
  onNavigate,
  onOpenAddFood,
  onOpenAddWeight,
  onOpenAddExercise,
  onQuickSaveBodyFat,
  t,
}) => {
  const { profile, settings, weights, foods, exercises } = state;
  const units = settings.unitSystem;
  const lang = settings.language;

  const [calorieDate, setCalorieDate] = useState<string>(todayISO);
  // Keep calorieDate synced when midnight rolls over if user was viewing previous "today"
  const [lastKnownToday, setLastKnownToday] = useState(todayISO);
  if (todayISO !== lastKnownToday) {
    setLastKnownToday(todayISO);
    setCalorieDate(todayISO);
  }

  const [showQuickBf, setShowQuickBf] = useState(false);
  const [quickBfInput, setQuickBfInput] = useState(
    profile.bodyFatPct !== null ? profile.bodyFatPct.toFixed(1) : ''
  );
  const [quickBfErr, setQuickBfErr] = useState<string | null>(null);

  const bmi = calculateBMI(profile.currentWeightKg, profile.heightCm);
  const bmiCat = getBmiCategory(bmi);
  const bmiCatLabel =
    bmiCat === 'underweight'
      ? t.bmiUnderweight
      : bmiCat === 'normal'
      ? t.bmiNormal
      : bmiCat === 'overweight'
      ? t.bmiOverweight
      : bmiCat === 'obese'
      ? t.bmiObese
      : t.notSet;

  const remaining = calculateRemainingWeight(
    profile.currentWeightKg,
    profile.targetWeightKg,
    units
  );
  const progressPct = calculateWeightProgressPercent(
    weights,
    profile.currentWeightKg,
    profile.targetWeightKg
  );

  // Daily calories for selected date (defaults to today, auto-resets at midnight)
  const dayFoods = useMemo(
    () => foods.filter((f) => f.date === calorieDate),
    [foods, calorieDate]
  );
  const consumedKcal = useMemo(
    () => dayFoods.reduce((sum, f) => sum + f.calories, 0),
    [dayFoods]
  );
  const goalKcal = profile.dailyCalorieGoal;
  const diffKcal = goalKcal - consumedKcal;
  const calPct = Math.min(100, Math.round((consumedKcal / Math.max(1, goalKcal)) * 100));

  const dayBurnedKcal = useMemo(
    () =>
      exercises
        .filter((e) => e.date === calorieDate)
        .reduce((sum, e) => sum + e.caloriesBurned, 0),
    [exercises, calorieDate]
  );

  // Monthly calorie summary for current month
  const currentMonth = todayISO.slice(0, 7);
  const monthlyCalorieDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of foods) {
      if (f.date.startsWith(currentMonth)) {
        map.set(f.date, (map.get(f.date) || 0) + f.calories);
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, calories]) => ({ date, calories }));
  }, [foods, currentMonth]);

  const recentExercises = useMemo(
    () =>
      [...exercises]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 4),
    [exercises]
  );

  // Bunny companion state
  let bunnyExpression: BunnyExpression = 'happy';
  let bunnyMessage = t.bunnyMsgWelcome;
  if (remaining.status === 'reached') {
    bunnyExpression = 'celebrating';
    bunnyMessage = t.bunnyMsgGoalReached;
  } else if (diffKcal < 0) {
    bunnyExpression = 'encouraging';
    bunnyMessage = t.bunnyMsgCalorieOver;
  } else if (progressPct !== null && progressPct >= 30) {
    bunnyExpression = 'celebrating';
    bunnyMessage = t.bunnyMsgGreatProgress;
  } else if (consumedKcal > 0 && diffKcal >= 0) {
    bunnyExpression = 'happy';
    bunnyMessage = t.bunnyMsgCalorieBalanced;
  }

  const handleQuickBfSave = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickBfErr(null);
    const trimmed = quickBfInput.trim();
    if (!trimmed) {
      setQuickBfErr(t.errBodyFatEmpty);
      return;
    }
    const num = Number(trimmed);
    if (Number.isNaN(num) || !Number.isFinite(num)) {
      setQuickBfErr(t.errInvalidNumber);
      return;
    }
    if (num < 0 || num > 100) {
      setQuickBfErr(t.errBodyFatRange);
      return;
    }
    onQuickSaveBodyFat(num);
    setShowQuickBf(false);
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Bunny Companion Hero Card */}
      <section className="bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 sm:p-6 bg-bunny-pattern">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <MomoBunny expression={bunnyExpression} size={86} animate className="shrink-0" />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {t.dashboardGreeting}
              </h1>
              <p className="mt-1.5 text-sm text-blue-950 dark:text-blue-200 max-w-2xl">
                {bunnyMessage}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {t.wellnessDisclaimer}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAddFood(calorieDate)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.addFood}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddWeight}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-white hover:bg-blue-100 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white border border-blue-300 dark:border-slate-600 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Scale className="w-4 h-4 text-blue-700 dark:text-blue-300" aria-hidden="true" />
              <span>{t.logWeight}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddExercise}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-white hover:bg-blue-100 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white border border-blue-300 dark:border-slate-600 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dumbbell className="w-4 h-4 text-blue-700 dark:text-blue-300" aria-hidden="true" />
              <span>{t.logExercise}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {/* Current Weight */}
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.currentWeight}
            </span>
            <ScaleHealthIllustration size={32} />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatWeight(profile.currentWeightKg, units)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={onOpenAddWeight}
              className="text-blue-700 dark:text-blue-300 hover:underline font-medium cursor-pointer"
            >
              {t.logWeight} →
            </button>
          </div>
        </div>

        {/* Target Weight */}
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.targetWeight}
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatWeight(profile.targetWeightKg, units)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progressPct !== null ? `${t.progressToGoal}: ${progressPct}%` : t.notSet}
          </div>
        </div>

        {/* Remaining Weight */}
        <div className="bg-blue-50/70 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.remainingWeight}
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {remaining.status === 'reached' ? t.targetReached : remaining.displayValue}
          </div>
          <div className="mt-2 text-xs font-medium text-purple-800 dark:text-purple-300">
            {remaining.status === 'to_lose'
              ? t.toLose
              : remaining.status === 'to_gain'
              ? t.toGain
              : remaining.status === 'reached'
              ? '100%'
              : t.notSet}
          </div>
        </div>

        {/* BMI */}
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.bmiTitle}
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {bmi !== null ? bmi.toFixed(1) : '—'}
          </div>
          <div className="mt-1 text-xs font-medium text-blue-800 dark:text-blue-300">
            {bmiCatLabel}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            {t.bmiScreeningNote}
          </p>
        </div>

        {/* Body Fat % */}
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.bodyFat}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuickBfInput(profile.bodyFatPct !== null ? profile.bodyFatPct.toFixed(1) : '');
                setQuickBfErr(null);
                setShowQuickBf((v) => !v);
              }}
              className="text-xs text-purple-800 dark:text-purple-300 font-medium hover:underline cursor-pointer"
            >
              {t.edit}
            </button>
          </div>

          {!showQuickBf ? (
            <>
              <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {formatBodyFat(profile.bodyFatPct)}
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => onNavigate('weight')}
                  className="text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
                >
                  {t.bodyFatHistory} →
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleQuickBfSave} className="mt-2 space-y-2">
              <div className="flex gap-1.5">
                <input
                  type="number"
                  step="0.1"
                  aria-label={t.bodyFatPctLabel}
                  value={quickBfInput}
                  onChange={(e) => setQuickBfInput(e.target.value)}
                  placeholder="22.0"
                  className="w-full px-2 py-1.5 border border-blue-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:text-white text-xs font-bold cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
              {quickBfErr && (
                <p className="text-xs text-rose-700 dark:text-rose-300">{quickBfErr}</p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Daily Calorie Tracker Card */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-blue-300">
              <Utensils className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.dailyCalorieGoal} · {formatDisplayDate(calorieDate)}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {calorieDate === todayISO ? t.today : formatDisplayDate(calorieDate)}
              </p>
            </div>
          </div>

          {/* Date switcher to view any historical day's calorie count */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCalorieDate((d) => shiftDateISO(d, -1))}
              className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
              aria-label={t.prevDay}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              aria-label={t.selectDate}
              value={calorieDate}
              onChange={(e) => e.target.value && setCalorieDate(e.target.value)}
              className="px-2.5 py-1.5 min-h-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setCalorieDate((d) => shiftDateISO(d, 1))}
              className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
              aria-label={t.nextDay}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {calorieDate !== todayISO && (
              <button
                type="button"
                onClick={() => setCalorieDate(todayISO)}
                className="px-3 py-1.5 min-h-[40px] bg-blue-100 hover:bg-blue-200 text-blue-950 dark:bg-slate-800 dark:text-blue-200 text-xs font-medium cursor-pointer"
              >
                {t.today}
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50/60 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.dailyCalorieGoal}</div>
            <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {formatCalories(goalKcal)} {t.kcalUnit}
            </div>
          </div>
          <div className="p-4 bg-blue-50/60 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.caloriesConsumed}</div>
            <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {formatCalories(consumedKcal)} {t.kcalUnit}
            </div>
          </div>
          <div className="p-4 bg-blue-50/60 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {diffKcal >= 0 ? t.caloriesRemaining : t.caloriesOver}
            </div>
            <div
              className={`mt-1 text-xl font-bold tabular-nums ${
                diffKcal >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-purple-800 dark:text-purple-300'
              }`}
            >
              {formatCalories(Math.abs(diffKcal))} {t.kcalUnit}
            </div>
          </div>
          <div className="p-4 bg-blue-50/60 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.caloriesBurned}</div>
            <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {formatCalories(dayBurnedKcal)} {t.kcalUnit}
            </div>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium mb-1.5">
            <span className="text-slate-700 dark:text-slate-300 tabular-nums">
              {calPct}% · {diffKcal < 0 ? t.overGoal : calPct >= 85 ? t.nearGoal : t.onTrack}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('food')}
              className="text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
            >
              {t.navFood} →
            </button>
          </div>
          <div
            className="w-full h-4 bg-blue-100 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 overflow-hidden"
            role="progressbar"
            aria-valuenow={calPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.dailyCalorieGoal}
          >
            <div
              className={`h-full transition-all duration-300 ${
                diffKcal < 0
                  ? 'bg-purple-400 dark:bg-purple-500'
                  : 'bg-blue-400 dark:bg-blue-500'
              }`}
              style={{ width: `${calPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Charts Row: Weight Progress + Monthly Calorie Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.weightProgress}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('weight')}
              className="text-xs font-medium text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
            >
              {t.viewAll} →
            </button>
          </div>
          <WeightProgressChart
            records={weights.slice(-20)}
            targetWeightKg={profile.targetWeightKg}
            units={units}
            t={t}
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.monthlyCalorieSummary} · {formatMonthYearDisplay(currentMonth, lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-medium text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
            >
              {t.navReports} →
            </button>
          </div>
          <CalorieSummaryChart days={monthlyCalorieDays} goal={goalKcal} t={t} />
        </div>
      </section>

      {/* Recent Exercise Activities */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-blue-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.recentExercise}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('exercise')}
            className="text-xs font-medium text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
          >
            {t.viewAll} →
          </button>
        </div>

        {recentExercises.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.noExerciseRecords}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.noExerciseRecordsSub}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-blue-100 dark:divide-slate-800">
            {recentExercises.map((ex) => (
              <div key={ex.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <ExerciseIllustration type={ex.type} size={42} />
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-slate-900 dark:text-white truncate">
                      {ex.customName || getExerciseLabel(ex.type, t)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDisplayDate(ex.date)} · {formatDuration(ex.durationMinutes, lang)}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCalories(ex.caloriesBurned)} {t.kcalUnit}
                  </div>
                  <div className="text-xs text-purple-800 dark:text-purple-300">
                    {ex.isEstimated ? t.estimatedBadge : t.manualBadge}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
