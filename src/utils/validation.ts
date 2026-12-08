import { UnitSystem } from '../types/momo';
import { ftInToCm, lbsToKg } from './calculations';

export interface ValidationResult<T = number> {
  valid: boolean;
  value?: T;
  errorKey?: string;
}

export function isValidCalendarDate(dateISO: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return false;
  const [y, m, d] = dateISO.split('-').map(Number);
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function validateWeightInput(raw: string, units: UnitSystem): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, errorKey: 'errRequiredWeight' };
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return { valid: false, errorKey: 'errInvalidNumber' };
  }
  const kg = units === 'imperial' ? lbsToKg(num) : num;
  if (kg < 20 || kg > 350) {
    return { valid: false, errorKey: 'errWeightRange' };
  }
  return { valid: true, value: kg };
}

export function validateHeightInput(
  rawCm: string,
  rawFeet: string,
  rawInches: string,
  units: UnitSystem
): ValidationResult {
  if (units === 'metric') {
    const trimmed = rawCm.trim();
    if (!trimmed) return { valid: false, errorKey: 'errRequiredHeight' };
    const cm = Number(trimmed);
    if (Number.isNaN(cm) || !Number.isFinite(cm)) {
      return { valid: false, errorKey: 'errInvalidNumber' };
    }
    if (cm < 80 || cm > 260) {
      return { valid: false, errorKey: 'errHeightRange' };
    }
    return { valid: true, value: cm };
  }
  const ftTrim = rawFeet.trim();
  const inTrim = rawInches.trim() || '0';
  if (!ftTrim) return { valid: false, errorKey: 'errRequiredHeight' };
  const feet = Number(ftTrim);
  const inches = Number(inTrim);
  if (Number.isNaN(feet) || Number.isNaN(inches) || inches < 0 || inches >= 12) {
    return { valid: false, errorKey: 'errHeightImperialInvalid' };
  }
  const cm = ftInToCm(feet, inches);
  if (cm < 80 || cm > 260) {
    return { valid: false, errorKey: 'errHeightRange' };
  }
  return { valid: true, value: cm };
}

export function validateBodyFatInput(raw: string, allowEmpty = false): ValidationResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (allowEmpty) return { valid: true, value: null };
    return { valid: false, errorKey: 'errBodyFatEmpty' };
  }
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return { valid: false, errorKey: 'errInvalidNumber' };
  }
  if (num < 0 || num > 100) {
    return { valid: false, errorKey: 'errBodyFatRange' };
  }
  return { valid: true, value: num };
}

export function validateAgeInput(raw: string, allowEmpty = true): ValidationResult<number | null> {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (allowEmpty) return { valid: true, value: null };
    return { valid: false, errorKey: 'errRequiredAge' };
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 10 || num > 120) {
    return { valid: false, errorKey: 'errAgeRange' };
  }
  return { valid: true, value: num };
}

export function validateCalorieGoalInput(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, errorKey: 'errRequiredCalorieGoal' };
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num) || num < 500 || num > 10000) {
    return { valid: false, errorKey: 'errCalorieGoalRange' };
  }
  return { valid: true, value: Math.round(num) };
}

export function validateFoodCaloriesInput(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, errorKey: 'errRequiredFoodCalories' };
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return { valid: false, errorKey: 'errInvalidNumber' };
  }
  if (num <= 0) {
    return { valid: false, errorKey: 'errFoodCaloriesPositive' };
  }
  if (num > 20000) {
    return { valid: false, errorKey: 'errFoodCaloriesMax' };
  }
  return { valid: true, value: Math.round(num) };
}

export function validateExerciseDurationInput(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, errorKey: 'errRequiredDuration' };
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num) || num <= 0 || num > 1440) {
    return { valid: false, errorKey: 'errDurationRange' };
  }
  return { valid: true, value: Math.round(num) };
}

export function validateExerciseCaloriesInput(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, errorKey: 'errRequiredBurnedCalories' };
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num) || num < 0 || num > 15000) {
    return { valid: false, errorKey: 'errBurnedCaloriesRange' };
  }
  return { valid: true, value: Math.round(num) };
}
