import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { WeightProgressChart } from '../components/Charts';
import { MomoBunny } from '../components/MomoBunny';
import { TranslationDict } from '../i18n/translations';
import { BodyFatRecord, UnitSystem, UserProfile, WeightRecord } from '../types/momo';
import {
  calculateBMI,
  calculateRemainingWeight,
  calculateWeightProgressPercent,
  formatBodyFat,
  formatDisplayDate,
  formatMonthYearDisplay,
  formatWeight,
  getBmiCategory,
  getTodayLocalISO,
  kgToLbs,
} from '../utils/calculations';
import { isValidCalendarDate, validateBodyFatInput } from '../utils/validation';

interface WeightTrackerPageProps {
  profile: UserProfile;
  weights: WeightRecord[];
  bodyFats: BodyFatRecord[];
  units: UnitSystem;
  language: 'en' | 'zh-CN' | 'zh-TW';
  onAddWeight: () => void;
  onEditWeight: (record: WeightRecord) => void;
  onDeleteWeight: (record: WeightRecord) => void;
  onSaveBodyFatRecord: (payload: { date: string; bodyFatPct: number; note: string }, existingId?: string) => void;
  onDeleteBodyFat: (record: BodyFatRecord) => void;
  t: TranslationDict;
}

export const WeightTrackerPage: React.FC<WeightTrackerPageProps> = ({
  profile,
  weights,
  bodyFats,
  units,
  language,
  onAddWeight,
  onEditWeight,
  onDeleteWeight,
  onSaveBodyFatRecord,
  onDeleteBodyFat,
  t,
}) => {
  const [monthFilter, setMonthFilter] = useState<string>('all');

  // Body fat dedicated form state
  const [bfValStr, setBfValStr] = useState('');
  const [bfDate, setBfDate] = useState(getTodayLocalISO());
  const [bfNote, setBfNote] = useState('');
  const [editingBfId, setEditingBfId] = useState<string | undefined>(undefined);
  const [bfError, setBfError] = useState<string | null>(null);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const w of weights) set.add(w.date.slice(0, 7));
    for (const b of bodyFats) set.add(b.date.slice(0, 7));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [weights, bodyFats]);

  const filteredWeights = useMemo(() => {
    const list =
      monthFilter === 'all'
        ? weights
        : weights.filter((w) => w.date.startsWith(monthFilter));
    return [...list].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [weights, monthFilter]);

  const filteredBodyFats = useMemo(() => {
    const list =
      monthFilter === 'all'
        ? bodyFats
        : bodyFats.filter((b) => b.date.startsWith(monthFilter));
    return [...list].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [bodyFats, monthFilter]);

  const chronologicalWeights = useMemo(
    () => [...weights].sort((a, b) => a.date.localeCompare(b.date)),
    [weights]
  );

  const startingWeightKg =
    chronologicalWeights.length > 0
      ? chronologicalWeights[0].weightKg
      : profile.currentWeightKg;

  const totalChangeKg =
    startingWeightKg !== null && profile.currentWeightKg !== null
      ? profile.currentWeightKg - startingWeightKg
      : null;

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
  const curBMI = calculateBMI(profile.currentWeightKg, profile.heightCm);
  const curBmiCat = getBmiCategory(curBMI);
  const bmiCatLabel =
    curBmiCat === 'underweight'
      ? t.bmiUnderweight
      : curBmiCat === 'normal'
      ? t.bmiNormal
      : curBmiCat === 'overweight'
      ? t.bmiOverweight
      : curBmiCat === 'obese'
      ? t.bmiObese
      : t.notSet;

  const formatSignedDelta = (deltaKg: number | null) => {
    if (deltaKg === null) return '—';
    const val = units === 'imperial' ? kgToLbs(deltaKg) : deltaKg;
    const suffix = units === 'imperial' ? 'lbs' : 'kg';
    const sign = val > 0.05 ? '+' : '';
    return `${sign}${val.toFixed(1)} ${suffix}`;
  };

  const handleBfSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBfError(null);

    const res = validateBodyFatInput(bfValStr, false);
    if (!res.valid) {
      setBfError(t[res.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }
    if (!isValidCalendarDate(bfDate)) {
      setBfError(t.errInvalidDate);
      return;
    }

    onSaveBodyFatRecord(
      {
        date: bfDate,
        bodyFatPct: res.value!,
        note: bfNote.trim(),
      },
      editingBfId
    );
    setBfValStr('');
    setBfNote('');
    setEditingBfId(undefined);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.weightTrackerTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t.weightTrackerDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddWeight}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.logWeight}</span>
        </button>
      </div>

      {/* Summary Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.startingWeight}</div>
          <div className="mt-2 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatWeight(startingWeightKg, units)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.currentWeight}</div>
          <div className="mt-2 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatWeight(profile.currentWeightKg, units)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.totalChange}</div>
          <div className="mt-2 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatSignedDelta(totalChangeKg)}
          </div>
        </div>
        <div className="bg-blue-50/70 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.remainingWeight}</div>
          <div className="mt-2 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {remaining.status === 'reached' ? t.targetReached : remaining.displayValue}
          </div>
          <div className="text-xs text-purple-800 dark:text-purple-300 mt-0.5">
            {progressPct !== null ? `${progressPct}%` : ''}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-600 dark:text-slate-400">{t.bmiTitle}</div>
          <div className="mt-2 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {curBMI !== null ? `${curBMI.toFixed(1)} · ${bmiCatLabel}` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t.bmiScreeningNote}
          </div>
        </div>
      </section>

      {/* Chart + Month Filter */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.weightProgress}
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="weight-month-filter" className="text-xs text-slate-600 dark:text-slate-400">
              {t.filterMonth}:
            </label>
            <select
              id="weight-month-filter"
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
        <WeightProgressChart
          records={filteredWeights}
          targetWeightKg={profile.targetWeightKg}
          units={units}
          t={t}
          height={260}
        />
      </section>

      {/* Two-Column: Weight History + Body Fat Tracker */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Weight History List */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-blue-100 dark:border-slate-800">
            {t.weightHistory}
          </h2>

          {filteredWeights.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center">
              <MomoBunny expression="thinking" size={76} />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.noWeightRecords}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-blue-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">{t.dateLabel}</th>
                    <th className="py-2.5 px-3 font-medium">{t.weightLabel}</th>
                    <th className="py-2.5 px-3 font-medium">{t.bmiTitle}</th>
                    <th className="py-2.5 px-3 font-medium">{t.bodyFat}</th>
                    <th className="py-2.5 pl-3 text-right font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-100 dark:divide-slate-800">
                  {filteredWeights.map((w) => (
                    <tr key={w.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-3 tabular-nums text-slate-800 dark:text-slate-200">
                        <div>{formatDisplayDate(w.date)}</div>
                        {w.note && <div className="text-xs text-slate-500">{w.note}</div>}
                      </td>
                      <td className="py-3 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatWeight(w.weightKg, units)}
                      </td>
                      <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {w.bmi ? w.bmi.toFixed(1) : '—'}
                      </td>
                      <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {formatBodyFat(w.bodyFatPct)}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onEditWeight(w)}
                          className="p-2 border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-200 mr-1.5 cursor-pointer"
                          aria-label={`${t.edit} ${formatDisplayDate(w.date)}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWeight(w)}
                          className="p-2 border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-800 hover:bg-rose-50 text-rose-700 dark:text-rose-400 cursor-pointer"
                          aria-label={`${t.delete} ${formatDisplayDate(w.date)}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Dedicated Body Fat Tracker */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.logBodyFat}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              0.0% – 100.0%
            </p>
          </div>

          <form onSubmit={handleBfSubmit} className="space-y-3 bg-blue-50/60 dark:bg-slate-800/60 border border-blue-200 dark:border-slate-700 p-4">
            {bfError && (
              <div role="alert" className="p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200">
                {bfError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.bodyFatPctLabel} *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={bfValStr}
                  onChange={(e) => setBfValStr(e.target.value)}
                  placeholder="22.5"
                  className="w-full px-3 py-2 min-h-[42px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.dateLabel}
                </label>
                <input
                  type="date"
                  value={bfDate}
                  onChange={(e) => setBfDate(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <input
                type="text"
                value={bfNote}
                onChange={(e) => setBfNote(e.target.value)}
                placeholder={`${t.noteLabel} (${t.optional})`}
                className="w-full px-3 py-2 min-h-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              {editingBfId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBfId(undefined);
                    setBfValStr('');
                    setBfNote('');
                  }}
                  className="px-3 py-2 border border-slate-300 dark:border-slate-600 text-xs font-medium cursor-pointer"
                >
                  {t.cancel}
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-2 min-h-[40px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:text-white border border-purple-400 text-xs font-bold cursor-pointer"
              >
                {editingBfId ? t.save : t.logBodyFat}
              </button>
            </div>
          </form>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              {t.bodyFatHistory}
            </h3>
            {filteredBodyFats.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                {t.noBodyFatRecords}
              </p>
            ) : (
              <div className="divide-y divide-blue-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                {filteredBodyFats.map((bf) => (
                  <div key={bf.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {bf.bodyFatPct.toFixed(1)}%
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-2 tabular-nums">
                        {formatDisplayDate(bf.date)}
                      </span>
                      {bf.note && <div className="text-xs text-slate-500">{bf.note}</div>}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBfId(bf.id);
                          setBfValStr(bf.bodyFatPct.toFixed(1));
                          setBfDate(bf.date);
                          setBfNote(bf.note || '');
                          setBfError(null);
                        }}
                        className="p-1.5 border border-blue-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                        aria-label={`${t.edit} ${formatDisplayDate(bf.date)}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBodyFat(bf)}
                        className="p-1.5 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 cursor-pointer"
                        aria-label={`${t.delete} ${formatDisplayDate(bf.date)}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
