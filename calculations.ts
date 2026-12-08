import { ExerciseType, UnitSystem, WeightRecord } from '../types/momo';

const KG_TO_LBS = 2.20462262185;
const CM_PER_INCH = 2.54;
const KM_TO_MILES = 0.62137119224;

export function generateId(prefix = 'rec'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Always returns local calendar YYYY-MM-DD without UTC timezone drift
export function getTodayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentYearMonth(): string {
  return getTodayLocalISO().slice(0, 7); // YYYY-MM
}

export function shiftDateISO(dateISO: string, deltaDays: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function shiftMonthYYYYMM(monthStr: string, deltaMonths: number): string {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(y, m - 1 + deltaMonths, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

// Displays YYYY-MM-DD in DD/MM/YYYY format as required
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '—';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function formatShortDayMonth(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [, m, d] = isoDate.split('-');
  return `${d}/${m}`;
}

export function formatMonthYearDisplay(monthStr: string, lang: 'en' | 'zh-CN' | 'zh-TW'): string {
  const [y, m] = monthStr.split('-').map(Number);
  if (!y || !m) return monthStr;
  if (lang === 'zh-CN') return `${y}年${m}月`;
  if (lang === 'zh-TW') return `${y}年${m}月`;
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${monthNames[m - 1]} ${y}`;
}

export function kgToLbs(kg: number): number {
  return kg * KG_TO_LBS;
}

export function lbsToKg(lbs: number): number {
  return lbs / KG_TO_LBS;
}

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = cm / CM_PER_INCH;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round((totalInches % 12) * 10) / 10;
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * CM_PER_INCH;
}

export function kmToMiles(km: number): number {
  return km * KM_TO_MILES;
}

export function milesToKm(miles: number): number {
  return miles / KM_TO_MILES;
}

export function formatWeight(weightKg: number | null | undefined, units: UnitSystem): string {
  if (weightKg === null || weightKg === undefined || Number.isNaN(weightKg)) return '—';
  const val = units === 'imperial' ? kgToLbs(weightKg) : weightKg;
  const suffix = units === 'imperial' ? 'lbs' : 'kg';
  return `${val.toFixed(1)} ${suffix}`;
}

export function getDisplayWeightNumber(weightKg: number, units: UnitSystem): number {
  const val = units === 'imperial' ? kgToLbs(weightKg) : weightKg;
  return Number(val.toFixed(1));
}

export function formatHeight(heightCm: number | null | undefined, units: UnitSystem): string {
  if (heightCm === null || heightCm === undefined || Number.isNaN(heightCm)) return '—';
  if (units === 'imperial') {
    const { feet, inches } = cmToFtIn(heightCm);
    return `${feet} ft ${inches.toFixed(1)} in`;
  }
  return `${heightCm.toFixed(1)} cm`;
}

export function formatDistance(distanceKm: number | null | undefined, units: UnitSystem): string {
  if (distanceKm === null || distanceKm === undefined || Number.isNaN(distanceKm)) return '—';
  if (units === 'imperial') {
    return `${kmToMiles(distanceKm).toFixed(1)} mi`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

export function formatCalories(kcal: number | null | undefined): string {
  if (kcal === null || kcal === undefined || Number.isNaN(kcal)) return '0';
  return `${Math.round(kcal).toLocaleString()}`;
}

export function formatBodyFat(pct: number | null | undefined): string {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return '—';
  return `${pct.toFixed(1)}%`;
}

export function formatDuration(minutes: number, lang: 'en' | 'zh-CN' | 'zh-TW'): string {
  const mins = Math.round(minutes);
  if (mins < 60) {
    if (lang === 'zh-CN') return `${mins} 分钟`;
    if (lang === 'zh-TW') return `${mins} 分鐘`;
    return `${mins} min`;
  }
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (lang === 'zh-CN') return m > 0 ? `${h} 小时 ${m} 分钟` : `${h} 小时`;
  if (lang === 'zh-TW') return m > 0 ? `${h} 小時 ${m} 分鐘` : `${h} 小時`;
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

export type BmiCategoryKey = 'underweight' | 'normal' | 'overweight' | 'obese';

export function calculateBMI(weightKg: number | null, heightCm: number | null): number | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBmiCategory(bmi: number | null): BmiCategoryKey | null {
  if (bmi === null || Number.isNaN(bmi)) return null;
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

export interface RemainingWeightInfo {
  status: 'unset' | 'reached' | 'to_lose' | 'to_gain';
  amountKg: number;
  displayValue: string;
}

export function calculateRemainingWeight(
  currentKg: number | null,
  targetKg: number | null,
  units: UnitSystem
): RemainingWeightInfo {
  if (currentKg === null || targetKg === null) {
    return { status: 'unset', amountKg: 0, displayValue: '—' };
  }
  const diffKg = currentKg - targetKg;
  const absKg = Math.abs(diffKg);
  const displayAbs = units === 'imperial' ? kgToLbs(absKg) : absKg;
  if (displayAbs < 0.05) {
    return {
      status: 'reached',
      amountKg: 0,
      displayValue: `0.0 ${units === 'imperial' ? 'lbs' : 'kg'}`,
    };
  }
  return {
    status: diffKg > 0 ? 'to_lose' : 'to_gain',
    amountKg: absKg,
    displayValue: `${displayAbs.toFixed(1)} ${units === 'imperial' ? 'lbs' : 'kg'}`,
  };
}

export function calculateWeightProgressPercent(
  weights: WeightRecord[],
  currentKg: number | null,
  targetKg: number | null
): number | null {
  if (currentKg === null || targetKg === null) return null;
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const startKg = sorted.length > 0 ? sorted[0].weightKg : currentKg;
  const totalSpan = Math.abs(startKg - targetKg);
  if (totalSpan < 0.05) {
    return Math.abs(currentKg - targetKg) < 0.05 ? 100 : 0;
  }
  // If goal is weight loss (start > target)
  if (startKg > targetKg) {
    const lost = startKg - currentKg;
    return Math.max(0, Math.min(100, Math.round((lost / totalSpan) * 100)));
  }
  // Goal is weight gain (start < target)
  const gained = currentKg - startKg;
  return Math.max(0, Math.min(100, Math.round((gained / totalSpan) * 100)));
}

export const EXERCISE_MET_VALUES: Record<ExerciseType, number> = {
  walking: 3.5,
  running: 9.8,
  cycling: 7.5,
  swimming: 8.0,
  yoga: 3.0,
  strength: 5.0,
  hiit: 8.5,
  dancing: 5.5,
  hiking: 6.0,
  other: 4.5,
};

export function estimateExerciseCalories(
  type: ExerciseType,
  durationMinutes: number,
  weightKg: number | null
): { calories: number; usedDefaultWeight: boolean } {
  const effectiveWeight = weightKg && weightKg > 0 ? weightKg : 65;
  const met = EXERCISE_MET_VALUES[type] ?? 4.5;
  const calories = Math.max(0, Math.round(met * effectiveWeight * (durationMinutes / 60)));
  return {
    calories,
    usedDefaultWeight: !(weightKg && weightKg > 0),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
