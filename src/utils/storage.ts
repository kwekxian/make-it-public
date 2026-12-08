import {
  AppSettings,
  BodyFatRecord,
  ExerciseRecord,
  FoodRecord,
  MomoStoreState,
  StorageStats,
  UserProfile,
  WeightRecord,
} from '../types/momo';
import { getIndexedDbImageStats } from './imageDb';
import { isValidCalendarDate } from './validation';

export const CURRENT_SCHEMA_VERSION = 2;
const STORAGE_KEY = 'momo_weight_store_v2';
const RECOVERY_KEY = 'momo_weight_recovery_snapshot';
const LEGACY_KEYS = ['momo_weight_store_v1', 'momo_weight_data'];

export const DEFAULT_PROFILE: UserProfile = {
  currentWeightKg: null,
  targetWeightKg: null,
  heightCm: null,
  bodyFatPct: null,
  age: null,
  gender: 'prefer_not_to_say',
  dailyCalorieGoal: 2000,
  setupCompleted: false,
  welcomeDismissed: false,
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  unitSystem: 'metric',
  textSize: 'medium',
  theme: 'light',
};

export function createEmptyStore(): MomoStoreState {
  const base: MomoStoreState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    checksum: '',
    profile: { ...DEFAULT_PROFILE, updatedAt: new Date().toISOString() },
    settings: { ...DEFAULT_SETTINGS },
    weights: [],
    bodyFats: [],
    foods: [],
    exercises: [],
    migrationNotice: null,
  };
  base.checksum = computeChecksum(base);
  return base;
}

// Deterministic FNV-1a checksum over core data to detect accidental corruption
export function computeChecksum(state: Omit<MomoStoreState, 'checksum'> & { checksum?: string }): string {
  const payload = JSON.stringify({
    schemaVersion: state.schemaVersion,
    profile: state.profile,
    settings: state.settings,
    weights: state.weights,
    bodyFats: state.bodyFats,
    foods: state.foods,
    exercises: state.exercises,
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function sanitizeWeight(raw: unknown): WeightRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const weightKg = Number(r.weightKg);
  const date = String(r.date || '');
  if (!r.id || Number.isNaN(weightKg) || weightKg < 20 || weightKg > 350 || !isValidCalendarDate(date)) {
    return null;
  }
  const bodyFat = r.bodyFatPct !== undefined && r.bodyFatPct !== null ? Number(r.bodyFatPct) : null;
  const bmi = r.bmi !== undefined && r.bmi !== null ? Number(r.bmi) : null;
  return {
    id: String(r.id),
    date,
    weightKg,
    bodyFatPct: bodyFat !== null && !Number.isNaN(bodyFat) && bodyFat >= 0 && bodyFat <= 100 ? bodyFat : null,
    bmi: bmi !== null && !Number.isNaN(bmi) && bmi > 0 ? bmi : null,
    note: typeof r.note === 'string' ? r.note : '',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
  };
}

function sanitizeBodyFat(raw: unknown): BodyFatRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const pct = Number(r.bodyFatPct);
  const date = String(r.date || '');
  if (!r.id || Number.isNaN(pct) || pct < 0 || pct > 100 || !isValidCalendarDate(date)) {
    return null;
  }
  return {
    id: String(r.id),
    date,
    bodyFatPct: pct,
    note: typeof r.note === 'string' ? r.note : '',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
  };
}

const VALID_CATEGORIES = new Set(['breakfast', 'lunch', 'dinner', 'snacks', 'drinks', 'others']);

function sanitizeFood(raw: unknown): FoodRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const calories = Number(r.calories);
  const date = String(r.date || '');
  const name = typeof r.name === 'string' ? r.name.trim() : '';
  if (!r.id || !name || Number.isNaN(calories) || calories <= 0 || !isValidCalendarDate(date)) {
    return null;
  }
  const category = VALID_CATEGORIES.has(String(r.category))
    ? (String(r.category) as FoodRecord['category'])
    : 'others';
  return {
    id: String(r.id),
    name,
    calories: Math.round(calories),
    date,
    category,
    imageId: typeof r.imageId === 'string' ? r.imageId : null,
    note: typeof r.note === 'string' ? r.note : '',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
  };
}

const VALID_EXERCISES = new Set([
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
]);

function sanitizeExercise(raw: unknown): ExerciseRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const durationMinutes = Number(r.durationMinutes);
  const caloriesBurned = Number(r.caloriesBurned);
  const date = String(r.date || '');
  if (
    !r.id ||
    Number.isNaN(durationMinutes) ||
    durationMinutes <= 0 ||
    Number.isNaN(caloriesBurned) ||
    caloriesBurned < 0 ||
    !isValidCalendarDate(date)
  ) {
    return null;
  }
  const type = VALID_EXERCISES.has(String(r.type))
    ? (String(r.type) as ExerciseRecord['type'])
    : 'other';
  const dist = r.distanceKm !== undefined && r.distanceKm !== null ? Number(r.distanceKm) : null;
  return {
    id: String(r.id),
    type,
    customName: typeof r.customName === 'string' ? r.customName : '',
    durationMinutes: Math.round(durationMinutes),
    distanceKm: dist !== null && !Number.isNaN(dist) && dist >= 0 ? dist : null,
    date,
    caloriesBurned: Math.round(caloriesBurned),
    isEstimated: Boolean(r.isEstimated),
    note: typeof r.note === 'string' ? r.note : '',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
  };
}

export function sanitizeAndMigrateStore(raw: unknown): {
  state: MomoStoreState;
  repairedCount: number;
  migratedFrom: number | null;
} {
  if (!raw || typeof raw !== 'object') {
    return { state: createEmptyStore(), repairedCount: 0, migratedFrom: null };
  }
  const obj = raw as Record<string, unknown>;
  const incomingVersion = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 1;

  const rawProfile = (obj.profile && typeof obj.profile === 'object' ? obj.profile : {}) as Record<string, unknown>;
  const rawSettings = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Record<string, unknown>;

  const numOrNull = (val: unknown, min: number, max: number): number | null => {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    if (Number.isNaN(n) || n < min || n > max) return null;
    return n;
  };

  const profile: UserProfile = {
    currentWeightKg: numOrNull(rawProfile.currentWeightKg, 20, 350),
    targetWeightKg: numOrNull(rawProfile.targetWeightKg, 20, 350),
    heightCm: numOrNull(rawProfile.heightCm, 80, 260),
    bodyFatPct: numOrNull(rawProfile.bodyFatPct, 0, 100),
    age: numOrNull(rawProfile.age, 10, 120),
    gender: ['female', 'male', 'other', 'prefer_not_to_say'].includes(String(rawProfile.gender))
      ? (String(rawProfile.gender) as UserProfile['gender'])
      : 'prefer_not_to_say',
    dailyCalorieGoal: numOrNull(rawProfile.dailyCalorieGoal, 500, 10000) ?? 2000,
    setupCompleted: Boolean(rawProfile.setupCompleted),
    welcomeDismissed: Boolean(rawProfile.welcomeDismissed),
    updatedAt: typeof rawProfile.updatedAt === 'string' ? rawProfile.updatedAt : new Date().toISOString(),
  };

  const settings: AppSettings = {
    language: ['en', 'zh-CN', 'zh-TW'].includes(String(rawSettings.language))
      ? (String(rawSettings.language) as AppSettings['language'])
      : 'en',
    unitSystem: rawSettings.unitSystem === 'imperial' ? 'imperial' : 'metric',
    textSize: ['small', 'medium', 'large'].includes(String(rawSettings.textSize))
      ? (String(rawSettings.textSize) as AppSettings['textSize'])
      : 'medium',
    theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
  };

  let repairedCount = 0;
  const rawWeights = Array.isArray(obj.weights) ? obj.weights : [];
  const weights: WeightRecord[] = [];
  for (const w of rawWeights) {
    const clean = sanitizeWeight(w);
    if (clean) weights.push(clean);
    else repairedCount++;
  }

  const rawBodyFats = Array.isArray(obj.bodyFats) ? obj.bodyFats : [];
  const bodyFats: BodyFatRecord[] = [];
  for (const bf of rawBodyFats) {
    const clean = sanitizeBodyFat(bf);
    if (clean) bodyFats.push(clean);
    else repairedCount++;
  }

  // Migration v1 -> v2: backfill bodyFats from weight entries if bodyFats array didn't exist in v1
  if (incomingVersion < 2 && bodyFats.length === 0) {
    for (const w of weights) {
      if (w.bodyFatPct !== undefined && w.bodyFatPct !== null) {
        bodyFats.push({
          id: `bf_mig_${w.id}`,
          date: w.date,
          bodyFatPct: w.bodyFatPct,
          note: w.note,
          createdAt: w.createdAt,
          updatedAt: w.updatedAt,
        });
      }
    }
  }

  const rawFoods = Array.isArray(obj.foods) ? obj.foods : [];
  const foods: FoodRecord[] = [];
  for (const f of rawFoods) {
    const clean = sanitizeFood(f);
    if (clean) foods.push(clean);
    else repairedCount++;
  }

  const rawExercises = Array.isArray(obj.exercises) ? obj.exercises : [];
  const exercises: ExerciseRecord[] = [];
  for (const ex of rawExercises) {
    const clean = sanitizeExercise(ex);
    if (clean) exercises.push(clean);
    else repairedCount++;
  }

  const migratedFrom = incomingVersion < CURRENT_SCHEMA_VERSION ? incomingVersion : null;

  const state: MomoStoreState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    checksum: '',
    profile,
    settings,
    weights,
    bodyFats,
    foods,
    exercises,
    migrationNotice:
      migratedFrom !== null
        ? {
            fromVersion: migratedFrom,
            toVersion: CURRENT_SCHEMA_VERSION,
            migratedAt: new Date().toISOString(),
            acknowledged: false,
          }
        : (obj.migrationNotice as MomoStoreState['migrationNotice']) || null,
  };
  state.checksum = computeChecksum(state);

  return { state, repairedCount, migratedFrom };
}

export interface LoadStoreResult {
  state: MomoStoreState;
  integrityStatus: 'ok' | 'recovered' | 'repaired' | 'migrated' | 'storage_error';
  repairedCount: number;
}

export function loadStore(): LoadStoreResult {
  try {
    let rawStr = localStorage.getItem(STORAGE_KEY);
    if (!rawStr) {
      // Check legacy keys for automatic migration
      for (const legacyKey of LEGACY_KEYS) {
        const legacyStr = localStorage.getItem(legacyKey);
        if (legacyStr) {
          rawStr = legacyStr;
          break;
        }
      }
    }

    if (!rawStr) {
      return { state: createEmptyStore(), integrityStatus: 'ok', repairedCount: 0 };
    }

    const parsed = JSON.parse(rawStr) as Record<string, unknown>;
    const expectedChecksum = typeof parsed.checksum === 'string' ? parsed.checksum : '';
    const { state, repairedCount, migratedFrom } = sanitizeAndMigrateStore(parsed);

    // Verify checksum if v2
    const actualChecksum = computeChecksum({
      ...state,
      schemaVersion: typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : state.schemaVersion,
    });

    if (expectedChecksum && expectedChecksum !== actualChecksum && migratedFrom === null) {
      // Attempt recovery snapshot if primary fails integrity
      const snapStr = localStorage.getItem(RECOVERY_KEY);
      if (snapStr) {
        try {
          const snapParsed = JSON.parse(snapStr);
          const snapClean = sanitizeAndMigrateStore(snapParsed);
          if (snapClean.state.weights.length + snapClean.state.foods.length >= state.weights.length + state.foods.length) {
            saveStore(snapClean.state);
            return { state: snapClean.state, integrityStatus: 'recovered', repairedCount: 0 };
          }
        } catch {
          // Proceed with sanitized primary
        }
      }
      saveStore(state);
      return { state, integrityStatus: 'repaired', repairedCount };
    }

    if (migratedFrom !== null) {
      saveStore(state);
      return { state, integrityStatus: 'migrated', repairedCount };
    }

    if (repairedCount > 0) {
      saveStore(state);
      return { state, integrityStatus: 'repaired', repairedCount };
    }

    return { state, integrityStatus: 'ok', repairedCount: 0 };
  } catch {
    // Primary JSON corrupted — attempt recovery snapshot
    try {
      const snapStr = localStorage.getItem(RECOVERY_KEY);
      if (snapStr) {
        const snapParsed = JSON.parse(snapStr);
        const { state } = sanitizeAndMigrateStore(snapParsed);
        saveStore(state);
        return { state, integrityStatus: 'recovered', repairedCount: 0 };
      }
    } catch {
      // Fallback to fresh store
    }
    return { state: createEmptyStore(), integrityStatus: 'storage_error', repairedCount: 0 };
  }
}

export function saveStore(state: MomoStoreState): { ok: boolean; error?: string } {
  try {
    const previous = localStorage.getItem(STORAGE_KEY);
    if (previous) {
      try {
        localStorage.setItem(RECOVERY_KEY, previous);
      } catch {
        // Ignore if recovery snapshot hits quota
      }
    }
    const nextState: MomoStoreState = {
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      checksum: computeChecksum({ ...state, schemaVersion: CURRENT_SCHEMA_VERSION }),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Storage quota exceeded';
    return { ok: false, error: message };
  }
}

export function clearAllLocalStorageData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RECOVERY_KEY);
    for (const k of LEGACY_KEYS) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore
  }
}

export async function getStorageStats(): Promise<StorageStats> {
  let localStorageBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      const v = localStorage.getItem(k) || '';
      localStorageBytes += (k.length + v.length) * 2;
    }
  } catch {
    localStorageBytes = 0;
  }

  const { totalBytes: indexedDbBytes, count: imageCount } = await getIndexedDbImageStats();

  // Default conservative browser local quota fallback ~50MB if estimate unavailable
  let estimatedQuotaBytes = 50 * 1024 * 1024;
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (est.quota && est.quota > 0) {
        estimatedQuotaBytes = Math.min(est.quota, 500 * 1024 * 1024);
      }
    } catch {
      // Use fallback
    }
  }

  // Also check localStorage 5MB practical limit
  const totalUsedBytes = localStorageBytes + indexedDbBytes;
  const localRatio = localStorageBytes / (4.5 * 1024 * 1024);
  const totalRatio = totalUsedBytes / estimatedQuotaBytes;
  const usageRatio = Math.min(1, Math.max(localRatio, totalRatio));

  let level: StorageStats['level'] = 'ok';
  if (usageRatio >= 0.85 || localStorageBytes > 3.8 * 1024 * 1024) {
    level = 'critical';
  } else if (usageRatio >= 0.65 || localStorageBytes > 2.8 * 1024 * 1024) {
    level = 'warning';
  }

  return {
    localStorageBytes,
    indexedDbBytes,
    totalUsedBytes,
    estimatedQuotaBytes,
    usageRatio,
    imageCount,
    level,
  };
}
