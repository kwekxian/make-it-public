import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { FoodCategory, FoodRecord } from '../types/momo';
import { formatBytes, formatDisplayDate, generateId, getTodayLocalISO } from '../utils/calculations';
import { compressFoodImage, getFoodImage } from '../utils/imageDb';
import { isValidCalendarDate, validateFoodCaloriesInput } from '../utils/validation';

interface FoodEntryModalProps {
  open: boolean;
  initialRecord?: FoodRecord | null;
  defaultDate?: string;
  onSave: (
    payload: Omit<FoodRecord, 'id' | 'createdAt' | 'updatedAt'>,
    imageState: { mode: 'keep' | 'replace' | 'remove'; dataUrl?: string; sizeBytes?: number; width?: number; height?: number },
    existingId?: string
  ) => Promise<void>;
  onClose: () => void;
  t: TranslationDict;
}

const FOOD_CATEGORIES: FoodCategory[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snacks',
  'drinks',
  'others',
];

export const FoodEntryModal: React.FC<FoodEntryModalProps> = ({
  open,
  initialRecord,
  defaultDate,
  onSave,
  onClose,
  t,
}) => {
  const [name, setName] = useState('');
  const [caloriesStr, setCaloriesStr] = useState('');
  const [date, setDate] = useState(getTodayLocalISO());
  const [category, setCategory] = useState<FoodCategory>('breakfast');
  const [note, setNote] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingImageMeta, setPendingImageMeta] = useState<{
    dataUrl: string;
    sizeBytes: number;
    width: number;
    height: number;
  } | null>(null);
  const [imageAction, setImageAction] = useState<'keep' | 'replace' | 'remove'>('keep');
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setPendingImageMeta(null);
    setImageAction('keep');

    if (initialRecord) {
      setName(initialRecord.name);
      setCaloriesStr(String(Math.round(initialRecord.calories)));
      setDate(initialRecord.date);
      setCategory(initialRecord.category);
      setNote(initialRecord.note || '');
      if (initialRecord.imageId) {
        getFoodImage(initialRecord.imageId).then((entry) => {
          setPreviewUrl(entry?.dataUrl || null);
        });
      } else {
        setPreviewUrl(null);
      }
    } else {
      setName('');
      setCaloriesStr('');
      setDate(defaultDate || getTodayLocalISO());
      setCategory('breakfast');
      setNote('');
      setPreviewUrl(null);
    }
  }, [open, initialRecord, defaultDate]);

  if (!open) return null;

  const getCategoryLabel = (cat: FoodCategory): string => {
    switch (cat) {
      case 'breakfast': return t.catBreakfast;
      case 'lunch': return t.catLunch;
      case 'dinner': return t.catDinner;
      case 'snacks': return t.catSnacks;
      case 'drinks': return t.catDrinks;
      default: return t.catOthers;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCompressing(true);
    try {
      const compressed = await compressFoodImage(file, 800, 0.72);
      setPreviewUrl(compressed.dataUrl);
      setPendingImageMeta(compressed);
      setImageAction('replace');
    } catch {
      setError(t.errImageLoad);
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = () => {
    setPreviewUrl(null);
    setPendingImageMeta(null);
    setImageAction('remove');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(t.errRequiredFoodName);
      return;
    }

    const calRes = validateFoodCaloriesInput(caloriesStr);
    if (!calRes.valid) {
      setError(t[calRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    if (!isValidCalendarDate(date)) {
      setError(t.errInvalidDate);
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          calories: calRes.value!,
          date,
          category,
          imageId: initialRecord?.imageId || null,
          note: note.trim(),
        },
        pendingImageMeta
          ? { mode: 'replace', ...pendingImageMeta }
          : { mode: imageAction },
        initialRecord?.id
      );
      onClose();
    } catch {
      setError(t.errStorageFull);
    } finally {
      setSaving(false);
    }
  };

  const inputId = generateId('food_modal');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-blue-300 dark:border-slate-700 p-6 shadow-xl my-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-blue-100 dark:border-slate-800">
          <h2 id="food-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
            {initialRecord ? `${t.edit} · ${t.navFood}` : t.addFood}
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
            <label htmlFor={`${inputId}_name`} className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.foodName} *
            </label>
            <input
              id={`${inputId}_name`}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.foodNamePlaceholder}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${inputId}_cal`} className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.caloriesLabel} ({t.kcalUnit}) *
              </label>
              <input
                id={`${inputId}_cal`}
                type="number"
                min="1"
                step="1"
                value={caloriesStr}
                onChange={(e) => setCaloriesStr(e.target.value)}
                placeholder="350"
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor={`${inputId}_cat`} className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.categoryLabel} *
              </label>
              <select
                id={`${inputId}_cat`}
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {getCategoryLabel(c)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor={`${inputId}_date`} className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.dateLabel} · <span className="text-blue-700 dark:text-blue-300 font-normal">{formatDisplayDate(date)}</span>
            </label>
            <input
              id={`${inputId}_date`}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {/* Photo upload & preview */}
          <div>
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              {t.foodPhoto} <span className="text-slate-400 font-normal">· {t.optional}</span>
            </span>

            {previewUrl ? (
              <div className="border border-blue-200 dark:border-slate-700 bg-blue-50/40 dark:bg-slate-800 p-3">
                <img
                  src={previewUrl}
                  alt={name || t.foodPhoto}
                  className="w-full max-h-48 object-cover border border-blue-200 dark:border-slate-700"
                />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    {pendingImageMeta ? `${pendingImageMeta.width}×${pendingImageMeta.height} · ${formatBytes(pendingImageMeta.sizeBytes)}` : t.photoCompressionNote}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 border border-blue-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-blue-50 cursor-pointer">
                      {t.changePhoto}
                      <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                    </label>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/50 text-xs font-medium text-rose-700 dark:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t.removePhoto}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 p-5 border border-dashed border-blue-300 dark:border-slate-600 bg-blue-50/40 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                <ImagePlus className="w-6 h-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {compressing ? '...' : t.uploadPhoto}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  {t.photoCompressionNote}
                </span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
              </label>
            )}
          </div>

          <div>
            <label htmlFor={`${inputId}_note`} className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.noteLabel} <span className="text-slate-400 font-normal">· {t.optional}</span>
            </label>
            <input
              id={`${inputId}_note`}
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
              disabled={saving || compressing}
              className="px-6 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
