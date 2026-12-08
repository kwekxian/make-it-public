import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { ExerciseRecord, ExerciseType, UnitSystem } from '../types/momo';
import {
  estimateExerciseCalories,
  formatDisplayDate,
  getTodayLocalISO,
  kmToMiles,
  milesToKm,
} from '../utils/calculations';
import {
  isValidCalendarDate,
  validateExerciseCaloriesInput,
  validateExerciseDurationInput,
} from '../utils/validation';

interface ExerciseEntryModalProps {
  open: boolean;
  initialRecord?: ExerciseRecord | null;
  currentWeightKg: number | null;
  units: UnitSystem;
  onSave: (
    payload: Omit<ExerciseRecord, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => void;
  onClose: () => void;
  t: TranslationDict;
}

const EXERCISE_TYPES: ExerciseType[] = [
  'walking',
  'running',
  'cycling',
  'swimming',
  'yoga',
  'strength',
  'hiit',
  'dancing',
  'hiking',
  'other',
];

export const ExerciseEntryModal: React.FC<ExerciseEntryModalProps> = ({
  open,
  initialRecord,
  currentWeightKg,
  units,
  onSave,
  onClose,
  t,
}) => {
  const [type, setType] = useState<ExerciseType>('walking');
  const [customName, setCustomName] = useState('');
  const [durationStr, setDurationStr] = useState('30');
  const [distanceStr, setDistanceStr] = useState('');
  const [date, setDate] = useState(getTodayLocalISO());
  const [manualOverride, setManualOverride] = useState(false);
  const [caloriesStr, setCaloriesStr] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const parsedDur = Number(durationStr);
  const estimate = estimateExerciseCalories(
    type,
    !Number.isNaN(parsedDur) && parsedDur > 0 ? parsedDur : 0,
    currentWeightKg
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialRecord) {
      setType(initialRecord.type);
      setCustomName(initialRecord.customName || '');
      setDurationStr(String(initialRecord.durationMinutes));
      setDistanceStr(
        initialRecord.distanceKm !== null && initialRecord.distanceKm !== undefined
          ? (units === 'imperial'
              ? kmToMiles(initialRecord.distanceKm)
              : initialRecord.distanceKm
            ).toFixed(1)
          : ''
      );
      setDate(initialRecord.date);
      setManualOverride(!initialRecord.isEstimated);
      setCaloriesStr(String(Math.round(initialRecord.caloriesBurned)));
      setNote(initialRecord.note || '');
    } else {
      setType('walking');
      setCustomName('');
      setDurationStr('30');
      setDistanceStr('');
      setDate(getTodayLocalISO());
      setManualOverride(false);
      const initEst = estimateExerciseCalories('walking', 30, currentWeightKg);
      setCaloriesStr(String(initEst.calories));
      setNote('');
    }
  }, [open, initialRecord, currentWeightKg, units]);

  useEffect(() => {
    if (!manualOverride) {
      setCaloriesStr(String(estimate.calories));
    }
  }, [type, durationStr, manualOverride, estimate.calories]);

  if (!open) return null;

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const durRes = validateExerciseDurationInput(durationStr);
    if (!durRes.valid) {
      setError(t[durRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    const calRes = validateExerciseCaloriesInput(
      manualOverride ? caloriesStr : String(estimate.calories)
    );
    if (!calRes.valid) {
      setError(t[calRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    let distanceKm: number | null = null;
    if (distanceStr.trim()) {
      const d = Number(distanceStr);
      if (Number.isNaN(d) || d < 0) {
        setError(t.errInvalidNumber);
        return;
      }
      distanceKm = units === 'imperial' ? milesToKm(d) : d;
    }

    if (!isValidCalendarDate(date)) {
      setError(t.errInvalidDate);
      return;
    }

    onSave(
      {
        type,
        customName: customName.trim() || undefined,
        durationMinutes: durRes.value!,
        distanceKm,
        date,
        caloriesBurned: calRes.value!,
        isEstimated: !manualOverride,
        note: note.trim(),
      },
      initialRecord?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-blue-300 dark:border-slate-700 p-6 shadow-xl my-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-blue-100 dark:border-slate-800">
          <h2 id="exercise-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
            {initialRecord ? `${t.edit} · ${t.navExercise}` : t.logExercise}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.exerciseType} *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ExerciseType)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {EXERCISE_TYPES.map((ex) => (
                  <option key={ex} value={ex}>
                    {getExerciseLabel(ex)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.customExerciseName} <span className="text-slate-400 font-normal">· {t.optional}</span>
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={getExerciseLabel(type)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.durationMinutes} *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={durationStr}
                onChange={(e) => setDurationStr(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.distanceLabel} ({units === 'imperial' ? 'mi' : 'km'}) <span className="text-slate-400 font-normal">· {t.optional}</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={distanceStr}
                onChange={(e) => setDistanceStr(e.target.value)}
                placeholder="2.5"
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Calories burned with explicit Estimate vs Manual override */}
          <div className="p-4 bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.estimatedCaloriesLabel} ({t.kcalUnit})
              </label>
              <span className="text-xs font-medium text-purple-800 dark:text-purple-300">
                {manualOverride ? t.manualBadge : t.estimatedBadge}
              </span>
            </div>

            <input
              type="number"
              min="0"
              step="1"
              value={manualOverride ? caloriesStr : String(estimate.calories)}
              onChange={(e) => {
                setManualOverride(true);
                setCaloriesStr(e.target.value);
              }}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={manualOverride}
                onChange={(e) => setManualOverride(e.target.checked)}
                className="w-4 h-4 accent-purple-600"
              />
              <span>{t.manualCaloriesOverride}</span>
            </label>

            {!manualOverride && estimate.usedDefaultWeight && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.defaultWeightEstimateNote}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.dateLabel} · <span className="text-blue-700 dark:text-blue-300 font-normal">{formatDisplayDate(date)}</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.noteLabel} <span className="text-slate-400 font-normal">· {t.optional}</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 min-h-[42px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-4 border-t border-blue-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm cursor-pointer"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
