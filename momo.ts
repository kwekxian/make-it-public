export type Language = 'en' | 'zh-CN' | 'zh-TW';
export type UnitSystem = 'metric' | 'imperial';
export type TextSize = 'small' | 'medium' | 'large';
export type ThemeMode = 'light' | 'dark';
export type Gender = 'female' | 'male' | 'other' | 'prefer_not_to_say';

export type FoodCategory =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snacks'
  | 'drinks'
  | 'others';

export type ExerciseType =
  | 'walking'
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'yoga'
  | 'strength'
  | 'hiit'
  | 'dancing'
  | 'hiking'
  | 'other';

export type NavSection =
  | 'dashboard'
  | 'food'
  | 'weight'
  | 'exercise'
  | 'reports'
  | 'settings';

export interface UserProfile {
  currentWeightKg: number | null;
  targetWeightKg: number | null;
  heightCm: number | null;
  bodyFatPct: number | null;
  age: number | null;
  gender: Gender;
  dailyCalorieGoal: number;
  setupCompleted: boolean;
  welcomeDismissed: boolean;
  updatedAt: string;
}

export interface AppSettings {
  language: Language;
  unitSystem: UnitSystem;
  textSize: TextSize;
  theme: ThemeMode;
}

export interface WeightRecord {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct?: number | null;
  bmi?: number | null;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BodyFatRecord {
  id: string;
  date: string; // YYYY-MM-DD
  bodyFatPct: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FoodRecord {
  id: string;
  name: string;
  calories: number;
  date: string; // YYYY-MM-DD
  category: FoodCategory;
  imageId?: string | null;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseRecord {
  id: string;
  type: ExerciseType;
  customName?: string;
  durationMinutes: number;
  distanceKm?: number | null;
  date: string; // YYYY-MM-DD
  caloriesBurned: number;
  isEstimated: boolean;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MigrationNotice {
  fromVersion: number;
  toVersion: number;
  migratedAt: string;
  acknowledged: boolean;
}

export interface MomoStoreState {
  schemaVersion: number;
  checksum: string;
  profile: UserProfile;
  settings: AppSettings;
  weights: WeightRecord[];
  bodyFats: BodyFatRecord[];
  foods: FoodRecord[];
  exercises: ExerciseRecord[];
  migrationNotice?: MigrationNotice | null;
}

export type UndoableDeletion =
  | { kind: 'weight'; record: WeightRecord }
  | { kind: 'bodyFat'; record: BodyFatRecord }
  | { kind: 'food'; record: FoodRecord; imageDataUrl?: string | null }
  | { kind: 'exercise'; record: ExerciseRecord };

export interface StorageStats {
  localStorageBytes: number;
  indexedDbBytes: number;
  totalUsedBytes: number;
  estimatedQuotaBytes: number;
  usageRatio: number;
  imageCount: number;
  level: 'ok' | 'warning' | 'critical';
}
