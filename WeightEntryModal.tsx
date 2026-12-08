import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { UnitSystem, WeightRecord } from '../types/momo';
import { formatDisplayDate, getTodayLocalISO, kgToLbs } from '../utils/calculations';
import {
  isValidCalendarDate,
  validateBodyFatInput,
  validateWeightInput,
} from '../utils/validation';

interface WeightEntryModalProps {
  open: boolean;
  initialRecord?: WeightRecord | null;
  units: UnitSystem;
  onSave: (
    payload: { date: string; weightKg: number; bodyFatPct: number | null; note: string },
    existingId?: string
  ) => void;
  onClose: () => void;
  t: TranslationDict;
}

export const WeightEntryModal: React.FC<WeightEntryModalProps> = ({
  open,
  initialRecord,
  units,
  onSave,
  onClose,
  t,
}) => {
  const [weightStr, setWeightStr] = useState('');
  const [bodyFatStr, setBodyFatStr] = useState('');
  const [date, setDate] = useState(getTodayLocalISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialRecord) {
      const disp =
        units === 'imperial' ? kgToLbs(initialRecord.weightKg) : initialRecord.weightKg;
      setWeightStr(disp.toFixed(1));
      setBodyFatStr(
        initialRecord.bodyFatPct !== null && initialRecord.bodyFatPct !== undefined
          ? initialRecord.bodyFatPct.toFixed(1)
          : ''
      );
      setDate(initialRecord.date);
      setNote(initialRecord.note || '');
    } else {
      setWeightStr('');
      setBodyFatStr('');
      setDate(getTodayLocalISO());
      setNote('');
    }
  }, [open, initialRecord, units]);

  if (!open) return null;

  const weightUnit = units === 'imperial' ? 'lbs' : 'kg';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const wRes = validateWeightInput(weightStr, units);
    if (!wRes.valid) {
      setError(t[wRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    const bfRes = validateBodyFatInput(bodyFatStr, true);
    if (!bfRes.valid) {
      setError(t[bfRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    if (!isValidCalendarDate(date)) {
      setError(t.errInvalidDate);
      return;
    }

    onSave(
      {
        date,
        weightKg: wRes.value!,
        bodyFatPct: bfRes.value ?? null,
        note: note.trim(),
      },
      initialRecord?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weight-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-blue-300 dark:border-slate-700 p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-blue-100 dark:border-slate-800">
          <h2 id="weight-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
            {initialRecord ? `${t.edit} · ${t.weightLabel}` : t.logWeight}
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

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.weightLabel} ({weightUnit}) *
            </label>
            <input
              type="number"
              step="0.1"
              value={weightStr}
              onChange={(e) => setWeightStr(e.target.value)}
              placeholder={units === 'imperial' ? '140.0' : '63.5'}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.bodyFatPctLabel} <span className="text-slate-400 font-normal">· {t.optional}</span>
            </label>
            <input
              type="number"
              step="0.1"
              value={bodyFatStr}
              onChange={(e) => setBodyFatStr(e.target.value)}
              placeholder="21.5"
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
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
