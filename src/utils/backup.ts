import * as XLSX from 'xlsx';
import { getExerciseLabel, getFoodCategoryLabel, getT } from '../i18n/translations';
import {
  BodyFatRecord,
  ExerciseRecord,
  FoodRecord,
  MomoStoreState,
  WeightRecord,
} from '../types/momo';
import {
  calculateBMI,
  formatDisplayDate,
  getTodayLocalISO,
  kgToLbs,
  kmToMiles,
} from './calculations';
import { getAllFoodImages, saveFoodImage, clearAllFoodImages, StoredImageEntry } from './imageDb';
import { CURRENT_SCHEMA_VERSION, computeChecksum, sanitizeAndMigrateStore } from './storage';

export interface MomoBackupBundle {
  app: 'MomoWeight';
  exportedAt: string;
  schemaVersion: number;
  data: MomoStoreState;
  images: Record<string, StoredImageEntry>;
  localStorageSnapshot?: Record<string, string>;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportJsonBackup(state: MomoStoreState): Promise<void> {
  const allImages = await getAllFoodImages();
  const imagesMap: Record<string, StoredImageEntry> = {};
  for (const img of allImages) {
    imagesMap[img.id] = img;
  }

  const localStorageSnapshot: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== null) {
        const v = localStorage.getItem(k);
        if (v !== null) {
          localStorageSnapshot[k] = v;
        }
      }
    }
  } catch {
    // Ignore if localStorage enumeration is restricted
  }

  const bundle: MomoBackupBundle = {
    app: 'MomoWeight',
    exportedAt: new Date().toISOString(),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    data: state,
    images: imagesMap,
    localStorageSnapshot,
  };

  const json = JSON.stringify(bundle, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  triggerBlobDownload(blob, `momo-weight-backup-${getTodayLocalISO()}.json`);
}

export function exportCsvBackup(state: MomoStoreState): void {
  const t = getT(state.settings.language);
  const units = state.settings.unitSystem;
  const rows: string[][] = [
    ['Section', 'Date', 'Title / Type', 'Value 1', 'Value 2', 'Value 3', 'Note'],
  ];

  for (const w of state.weights) {
    const val = units === 'imperial' ? kgToLbs(w.weightKg).toFixed(1) : w.weightKg.toFixed(1);
    const unit = units === 'imperial' ? 'lbs' : 'kg';
    rows.push([
      t.weightLabel,
      formatDisplayDate(w.date),
      `${val} ${unit}`,
      w.bmi ? `BMI ${w.bmi.toFixed(1)}` : '',
      w.bodyFatPct !== null && w.bodyFatPct !== undefined ? `${w.bodyFatPct.toFixed(1)}%` : '',
      '',
      w.note || '',
    ]);
  }

  for (const bf of state.bodyFats) {
    rows.push([
      t.bodyFat,
      formatDisplayDate(bf.date),
      `${bf.bodyFatPct.toFixed(1)}%`,
      '',
      '',
      '',
      bf.note || '',
    ]);
  }

  for (const f of state.foods) {
    rows.push([
      t.navFood,
      formatDisplayDate(f.date),
      f.name,
      `${Math.round(f.calories)} kcal`,
      getFoodCategoryLabel(f.category, t),
      '',
      f.note || '',
    ]);
  }

  for (const ex of state.exercises) {
    const dist =
      ex.distanceKm !== null && ex.distanceKm !== undefined
        ? units === 'imperial'
          ? `${kmToMiles(ex.distanceKm).toFixed(1)} mi`
          : `${ex.distanceKm.toFixed(1)} km`
        : '';
    rows.push([
      t.navExercise,
      formatDisplayDate(ex.date),
      ex.customName || getExerciseLabel(ex.type, t),
      `${ex.durationMinutes} min`,
      `${Math.round(ex.caloriesBurned)} kcal (${ex.isEstimated ? t.estimatedBadge : t.manualBadge})`,
      dist,
      ex.note || '',
    ]);
  }

  const escapeCsv = (cell: string) => `"${String(cell).replace(/"/g, '""')}"`;
  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, `momo-weight-records-${getTodayLocalISO()}.csv`);
}

export function exportExcelWorkbook(state: MomoStoreState): void {
  const t = getT(state.settings.language);
  const units = state.settings.unitSystem;
  const wb = XLSX.utils.book_new();

  const weightUnit = units === 'imperial' ? 'lbs' : 'kg';
  const distUnit = units === 'imperial' ? 'mi' : 'km';

  // Profile Sheet
  const curW = state.profile.currentWeightKg;
  const tgtW = state.profile.targetWeightKg;
  const bmi = calculateBMI(curW, state.profile.heightCm);
  const profileRows = [
    [t.appName, t.personalProfileSection],
    [t.currentWeight, curW !== null ? `${(units === 'imperial' ? kgToLbs(curW) : curW).toFixed(1)} ${weightUnit}` : t.notSet],
    [t.targetWeight, tgtW !== null ? `${(units === 'imperial' ? kgToLbs(tgtW) : tgtW).toFixed(1)} ${weightUnit}` : t.notSet],
    [t.heightLabel, state.profile.heightCm !== null ? `${state.profile.heightCm.toFixed(1)} cm` : t.notSet],
    [t.bmiTitle, bmi !== null ? bmi.toFixed(1) : t.notSet],
    [t.bodyFat, state.profile.bodyFatPct !== null ? `${state.profile.bodyFatPct.toFixed(1)}%` : t.notSet],
    [t.dailyCalorieGoal, `${Math.round(state.profile.dailyCalorieGoal)} ${t.kcalUnit}`],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(profileRows), 'Profile');

  // Weight Sheet
  const weightData = [
    [t.dateLabel, `${t.weightLabel} (${weightUnit})`, t.bmiTitle, t.bodyFatPctLabel, t.noteLabel],
    ...state.weights.map((w) => [
      formatDisplayDate(w.date),
      Number((units === 'imperial' ? kgToLbs(w.weightKg) : w.weightKg).toFixed(1)),
      w.bmi !== null && w.bmi !== undefined ? Number(w.bmi.toFixed(1)) : '',
      w.bodyFatPct !== null && w.bodyFatPct !== undefined ? Number(w.bodyFatPct.toFixed(1)) : '',
      w.note || '',
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(weightData), 'Weight');

  // Body Fat Sheet
  const bfData = [
    [t.dateLabel, t.bodyFatPctLabel, t.noteLabel],
    ...state.bodyFats.map((bf) => [
      formatDisplayDate(bf.date),
      Number(bf.bodyFatPct.toFixed(1)),
      bf.note || '',
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(bfData), 'BodyFat');

  // Food Sheet
  const foodData = [
    [t.dateLabel, t.foodName, t.categoryLabel, `${t.caloriesLabel} (${t.kcalUnit})`, t.noteLabel],
    ...state.foods.map((f) => [
      formatDisplayDate(f.date),
      f.name,
      getFoodCategoryLabel(f.category, t),
      Math.round(f.calories),
      f.note || '',
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(foodData), 'Food');

  // Exercise Sheet
  const exData = [
    [
      t.dateLabel,
      t.exerciseType,
      t.durationMinutes,
      `${t.distanceLabel} (${distUnit})`,
      `${t.estimatedCaloriesLabel} (${t.kcalUnit})`,
      'Source',
      t.noteLabel,
    ],
    ...state.exercises.map((ex) => [
      formatDisplayDate(ex.date),
      ex.customName || getExerciseLabel(ex.type, t),
      ex.durationMinutes,
      ex.distanceKm !== null && ex.distanceKm !== undefined
        ? Number((units === 'imperial' ? kmToMiles(ex.distanceKm) : ex.distanceKm).toFixed(1))
        : '',
      Math.round(ex.caloriesBurned),
      ex.isEstimated ? t.estimatedBadge : t.manualBadge,
      ex.note || '',
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(exData), 'Exercise');

  XLSX.writeFile(wb, `momo-weight-export-${getTodayLocalISO()}.xlsx`);
}

export interface ParsedImportPreview {
  valid: boolean;
  state?: MomoStoreState;
  images?: Record<string, StoredImageEntry>;
  counts?: {
    weights: number;
    bodyFats: number;
    foods: number;
    exercises: number;
    photos: number;
  };
}

export function parseBackupFileText(text: string): ParsedImportPreview {
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    let rawState: unknown = parsed;
    let images: Record<string, StoredImageEntry> = {};

    if (parsed && parsed.app === 'MomoWeight' && parsed.data) {
      rawState = parsed.data;
      if (parsed.images && typeof parsed.images === 'object') {
        images = parsed.images as Record<string, StoredImageEntry>;
      }
    } else if (!parsed || typeof parsed !== 'object' || !('profile' in parsed)) {
      return { valid: false };
    }

    const { state } = sanitizeAndMigrateStore(rawState);
    const photoCount = Object.keys(images).length;

    return {
      valid: true,
      state,
      images,
      counts: {
        weights: state.weights.length,
        bodyFats: state.bodyFats.length,
        foods: state.foods.length,
        exercises: state.exercises.length,
        photos: photoCount,
      },
    };
  } catch {
    return { valid: false };
  }
}

function mergeByKey<T extends { id: string }>(
  existing: T[],
  incoming: T[],
  naturalKeyFn: (item: T) => string
): T[] {
  const seenIds = new Set(existing.map((i) => i.id));
  const seenKeys = new Set(existing.map(naturalKeyFn));
  const merged = [...existing];
  for (const item of incoming) {
    const nk = naturalKeyFn(item);
    if (!seenIds.has(item.id) && !seenKeys.has(nk)) {
      merged.push(item);
      seenIds.add(item.id);
      seenKeys.add(nk);
    }
  }
  return merged;
}

export async function applyBackupImport(
  current: MomoStoreState,
  preview: ParsedImportPreview,
  mode: 'replace' | 'merge'
): Promise<MomoStoreState> {
  if (!preview.valid || !preview.state) {
    throw new Error('Invalid backup data');
  }

  const incoming = preview.state;
  const images = preview.images || {};

  if (mode === 'replace') {
    await clearAllFoodImages();
    for (const img of Object.values(images)) {
      if (img && img.id && img.dataUrl) {
        await saveFoodImage(img);
      }
    }
    const next: MomoStoreState = {
      ...incoming,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      migrationNotice: null,
      checksum: '',
    };
    next.checksum = computeChecksum(next);
    return next;
  }

  // Merge mode with duplicate prevention
  const weights = mergeByKey<WeightRecord>(
    current.weights,
    incoming.weights,
    (w) => `${w.date}|${w.weightKg.toFixed(1)}`
  );
  const bodyFats = mergeByKey<BodyFatRecord>(
    current.bodyFats,
    incoming.bodyFats,
    (bf) => `${bf.date}|${bf.bodyFatPct.toFixed(1)}`
  );
  const foods = mergeByKey<FoodRecord>(
    current.foods,
    incoming.foods,
    (f) => `${f.date}|${f.name.toLowerCase()}|${Math.round(f.calories)}|${f.category}`
  );
  const exercises = mergeByKey<ExerciseRecord>(
    current.exercises,
    incoming.exercises,
    (ex) => `${ex.date}|${ex.type}|${ex.durationMinutes}|${Math.round(ex.caloriesBurned)}`
  );

  // Save referenced images for newly merged foods
  const neededImageIds = new Set(foods.map((f) => f.imageId).filter(Boolean) as string[]);
  for (const imgId of neededImageIds) {
    const img = images[imgId];
    if (img && img.id && img.dataUrl) {
      await saveFoodImage(img);
    }
  }

  const mergedState: MomoStoreState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    checksum: '',
    profile: {
      ...current.profile,
      currentWeightKg: current.profile.currentWeightKg ?? incoming.profile.currentWeightKg,
      targetWeightKg: current.profile.targetWeightKg ?? incoming.profile.targetWeightKg,
      heightCm: current.profile.heightCm ?? incoming.profile.heightCm,
      bodyFatPct: current.profile.bodyFatPct ?? incoming.profile.bodyFatPct,
      age: current.profile.age ?? incoming.profile.age,
      setupCompleted: current.profile.setupCompleted || incoming.profile.setupCompleted,
      welcomeDismissed: true,
      updatedAt: new Date().toISOString(),
    },
    settings: current.settings,
    weights,
    bodyFats,
    foods,
    exercises,
    migrationNotice: null,
  };
  mergedState.checksum = computeChecksum(mergedState);
  return mergedState;
}
