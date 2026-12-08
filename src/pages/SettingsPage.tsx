import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  HardDrive,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { TranslationDict } from '../i18n/translations';
import {
  AppSettings,
  Gender,
  Language,
  MomoStoreState,
  StorageStats,
  TextSize,
  ThemeMode,
  UnitSystem,
  UserProfile,
} from '../types/momo';
import {
  applyBackupImport,
  exportCsvBackup,
  exportExcelWorkbook,
  exportJsonBackup,
  parseBackupFileText,
  ParsedImportPreview,
} from '../utils/backup';
import {
  calculateBMI,
  cmToFtIn,
  formatBytes,
  getBmiCategory,
  kgToLbs,
} from '../utils/calculations';
import { getStorageStats } from '../utils/storage';
import {
  validateAgeInput,
  validateBodyFatInput,
  validateCalorieGoalInput,
  validateHeightInput,
  validateWeightInput,
} from '../utils/validation';

interface SettingsPageProps {
  state: MomoStoreState;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onImportState: (nextState: MomoStoreState) => void;
  onResetAllData: () => Promise<void>;
  t: TranslationDict;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  state,
  onUpdateProfile,
  onUpdateSettings,
  onImportState,
  onResetAllData,
  t,
}) => {
  const { profile, settings } = state;
  const units = settings.unitSystem;

  // Profile form state
  const [curWeightStr, setCurWeightStr] = useState('');
  const [tgtWeightStr, setTgtWeightStr] = useState('');
  const [heightCmStr, setHeightCmStr] = useState('');
  const [feetStr, setFeetStr] = useState('');
  const [inchesStr, setInchesStr] = useState('');
  const [bodyFatStr, setBodyFatStr] = useState('');
  const [ageStr, setAgeStr] = useState('');
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [calorieGoalStr, setCalorieGoalStr] = useState(String(profile.dailyCalorieGoal));
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  // Storage & Import/Reset states
  const [storageStats, setStorageStats] = useState<StorageStats | null>(null);
  const [importPreview, setImportPreview] = useState<ParsedImportPreview | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importError, setImportError] = useState<string | null>(null);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCurWeightStr(
      profile.currentWeightKg !== null
        ? (units === 'imperial' ? kgToLbs(profile.currentWeightKg) : profile.currentWeightKg).toFixed(1)
        : ''
    );
    setTgtWeightStr(
      profile.targetWeightKg !== null
        ? (units === 'imperial' ? kgToLbs(profile.targetWeightKg) : profile.targetWeightKg).toFixed(1)
        : ''
    );
    setHeightCmStr(profile.heightCm !== null ? profile.heightCm.toFixed(1) : '');
    if (profile.heightCm !== null) {
      const { feet, inches } = cmToFtIn(profile.heightCm);
      setFeetStr(String(feet));
      setInchesStr(String(inches));
    } else {
      setFeetStr('');
      setInchesStr('');
    }
    setBodyFatStr(profile.bodyFatPct !== null ? profile.bodyFatPct.toFixed(1) : '');
    setAgeStr(profile.age !== null ? String(profile.age) : '');
    setGender(profile.gender);
    setCalorieGoalStr(String(profile.dailyCalorieGoal));
  }, [profile, units]);

  const refreshStorage = () => {
    getStorageStats().then(setStorageStats);
  };

  useEffect(() => {
    refreshStorage();
  }, [state.weights.length, state.foods.length, state.exercises.length]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaved(false);

    let currentWeightKg: number | null = null;
    if (curWeightStr.trim()) {
      const res = validateWeightInput(curWeightStr, units);
      if (!res.valid) {
        setProfileError(t[res.errorKey as keyof TranslationDict] || t.errInvalidNumber);
        return;
      }
      currentWeightKg = res.value!;
    }

    let targetWeightKg: number | null = null;
    if (tgtWeightStr.trim()) {
      const res = validateWeightInput(tgtWeightStr, units);
      if (!res.valid) {
        setProfileError(t[res.errorKey as keyof TranslationDict] || t.errInvalidNumber);
        return;
      }
      targetWeightKg = res.value!;
    }

    let heightCm: number | null = null;
    if (
      (units === 'metric' && heightCmStr.trim()) ||
      (units === 'imperial' && (feetStr.trim() || inchesStr.trim()))
    ) {
      const res = validateHeightInput(heightCmStr, feetStr, inchesStr, units);
      if (!res.valid) {
        setProfileError(t[res.errorKey as keyof TranslationDict] || t.errInvalidNumber);
        return;
      }
      heightCm = res.value!;
    }

    const bfRes = validateBodyFatInput(bodyFatStr, true);
    if (!bfRes.valid) {
      setProfileError(t[bfRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    const ageRes = validateAgeInput(ageStr, true);
    if (!ageRes.valid) {
      setProfileError(t[ageRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    const calRes = validateCalorieGoalInput(calorieGoalStr);
    if (!calRes.valid) {
      setProfileError(t[calRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    onUpdateProfile({
      currentWeightKg,
      targetWeightKg,
      heightCm,
      bodyFatPct: bfRes.value ?? null,
      age: ageRes.value ?? null,
      gender,
      dailyCalorieGoal: calRes.value!,
      setupCompleted: true,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleImportFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBackupFileText(String(reader.result || ''));
      if (!parsed.valid) {
        setImportError(t.importErrorInvalid);
      } else {
        setImportPreview(parsed);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!importPreview) return;
    const nextState = await applyBackupImport(state, importPreview, importMode);
    onImportState(nextState);
    setImportPreview(null);
    refreshStorage();
  };

  const bmiPreview = calculateBMI(profile.currentWeightKg, profile.heightCm);
  const bmiCat = getBmiCategory(bmiPreview);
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

  const weightUnit = units === 'imperial' ? 'lbs' : 'kg';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.settingsTitle}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.settingsDesc}</p>
        </div>
        <div className="shrink-0">
          <PWAInstallButton t={t} compact />
        </div>
      </div>

      {/* Personal Profile Form */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-blue-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.personalProfileSection}
          </h2>
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {t.bmiTitle}: <strong>{bmiPreview !== null ? `${bmiPreview.toFixed(1)} (${bmiCatLabel})` : t.notSet}</strong>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          {profileError && (
            <div role="alert" className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200">
              {profileError}
            </div>
          )}
          {profileSaved && (
            <div role="status" className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200">
              {t.savedToast}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.currentWeight} ({weightUnit})
              </label>
              <input
                type="number"
                step="0.1"
                value={curWeightStr}
                onChange={(e) => setCurWeightStr(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.targetWeight} ({weightUnit})
              </label>
              <input
                type="number"
                step="0.1"
                value={tgtWeightStr}
                onChange={(e) => setTgtWeightStr(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            {units === 'metric' ? (
              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                  {t.heightLabel} (cm)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={heightCmStr}
                  onChange={(e) => setHeightCmStr(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                    {t.feetLabel}
                  </label>
                  <input
                    type="number"
                    value={feetStr}
                    onChange={(e) => setFeetStr(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                    {t.inchesLabel}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={inchesStr}
                    onChange={(e) => setInchesStr(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.bodyFatPctLabel}
              </label>
              <input
                type="number"
                step="0.1"
                value={bodyFatStr}
                onChange={(e) => setBodyFatStr(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.ageLabel}
              </label>
              <input
                type="number"
                step="1"
                value={ageStr}
                onChange={(e) => setAgeStr(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                {t.genderLabel}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="female">{t.genderFemale}</option>
                <option value="male">{t.genderMale}</option>
                <option value="other">{t.genderOther}</option>
                <option value="prefer_not_to_say">{t.genderPreferNot}</option>
              </select>
            </div>
          </div>

          <div className="max-w-xs">
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
              {t.dailyCalorieGoal} ({t.kcalUnit})
            </label>
            <input
              type="number"
              step="10"
              value={calorieGoalStr}
              onChange={(e) => setCalorieGoalStr(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm cursor-pointer"
            >
              {t.save}
            </button>
          </div>
        </form>
      </section>

      {/* Preferences: Language, Units, Text Size, Theme */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-4 border-b border-blue-100 dark:border-slate-800">
          {t.preferencesSection}
        </h2>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              {t.languageLabel}
            </label>
            <select
              value={settings.language}
              onChange={(e) => onUpdateSettings({ language: e.target.value as Language })}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="en">English</option>
              <option value="zh-CN">简体中文</option>
              <option value="zh-TW">繁體中文</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              {t.unitSystemLabel}
            </label>
            <select
              value={settings.unitSystem}
              onChange={(e) => onUpdateSettings({ unitSystem: e.target.value as UnitSystem })}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="metric">{t.unitMetric}</option>
              <option value="imperial">{t.unitImperial}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              {t.textSizeLabel}
            </label>
            <select
              value={settings.textSize}
              onChange={(e) => onUpdateSettings({ textSize: e.target.value as TextSize })}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="small">{t.textSmall}</option>
              <option value="medium">{t.textMedium}</option>
              <option value="large">{t.textLarge}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              {t.themeLabel}
            </label>
            <select
              value={settings.theme}
              onChange={(e) => onUpdateSettings({ theme: e.target.value as ThemeMode })}
              className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="light">{t.themeLight}</option>
              <option value="dark">{t.themeDark}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Storage & Backup */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-blue-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.storageAndBackupSection}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => exportJsonBackup(state)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.exportData}</span>
          </button>
        </div>

        {/* Privacy Notice */}
        <div className="p-4 bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-300 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.privacyNoticeTitle}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
              {t.privacyNoticeBody}
            </p>
          </div>
        </div>

        {/* Storage Usage Meter */}
        {storageStats && (
          <div className="p-4 border border-blue-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <HardDrive className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>{t.storageUsageTitle}</span>
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {formatBytes(storageStats.totalUsedBytes)} / {formatBytes(storageStats.estimatedQuotaBytes)}
              </span>
            </div>

            <div className="w-full h-3 bg-blue-100 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 overflow-hidden">
              <div
                className={`h-full ${
                  storageStats.level === 'critical'
                    ? 'bg-rose-500'
                    : storageStats.level === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-blue-400'
                }`}
                style={{ width: `${Math.max(2, Math.round(storageStats.usageRatio * 100))}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <div>
                {t.localStorageUsed}: <strong>{formatBytes(storageStats.localStorageBytes)}</strong>
              </div>
              <div>
                {t.photosStorageUsed}: <strong>{formatBytes(storageStats.indexedDbBytes)}</strong>
              </div>
              <div>
                {t.photosCountLabel}: <strong>{storageStats.imageCount}</strong>
              </div>
            </div>

            {storageStats.level === 'warning' && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                {t.storageWarning}
              </div>
            )}
            {storageStats.level === 'critical' && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200">
                {t.storageCritical}
              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400">{t.storageTips}</p>
          </div>
        )}

        {/* Export / Import Buttons */}
        {importError && (
          <div role="alert" className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200">
            {importError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => exportJsonBackup(state)}
            className="flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.exportJsonBackup}</span>
          </button>

          <button
            type="button"
            onClick={() => exportExcelWorkbook(state)}
            className="flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-medium cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>{t.exportExcel}</span>
          </button>

          <button
            type="button"
            onClick={() => exportCsvBackup(state)}
            className="flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] border border-blue-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-medium cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0 text-blue-700 dark:text-blue-300" aria-hidden="true" />
            <span>{t.exportCsv}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] border border-blue-300 dark:border-slate-700 bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-950 dark:text-blue-100 text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.importJsonBackup}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFileSelect}
            className="sr-only"
          />
        </div>
      </section>

      {/* Danger Zone: Reset All Data */}
      <section className="bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-rose-800 dark:text-rose-300">
            {t.dangerZoneTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {t.resetConfirm1Body}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetStep(1)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.resetAllDataBtn}</span>
        </button>
      </section>

      {/* Import Confirmation Modal */}
      {importPreview && importPreview.counts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-modal-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-blue-300 dark:border-slate-700 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-blue-100 dark:border-slate-800">
              <h3 id="import-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                {t.importModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="p-3 bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 text-xs space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">{t.importBackupSummary}</div>
                <div className="text-slate-700 dark:text-slate-300 tabular-nums">
                  {t.weightLabel}: {importPreview.counts.weights} · {t.bodyFat}: {importPreview.counts.bodyFats} · {t.navFood}: {importPreview.counts.foods} · {t.navExercise}: {importPreview.counts.exercises} · {t.photosCountLabel}: {importPreview.counts.photos}
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-col gap-2">
                <p>{t.importBackupRecommendation}</p>
                <button
                  type="button"
                  onClick={() => exportJsonBackup(state)}
                  className="self-start px-3 py-1.5 bg-white dark:bg-slate-900 border border-amber-400 font-bold text-amber-950 dark:text-amber-200 cursor-pointer"
                >
                  {t.downloadCurrentFirst}
                </button>
              </div>

              <div className="space-y-2.5">
                <label className="flex items-start gap-3 p-3 border border-blue-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'merge'}
                    onChange={() => setImportMode('merge')}
                    className="mt-1 accent-purple-600"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.importModeMerge}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {t.importModeMergeDesc}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 border border-blue-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="mt-1 accent-purple-600"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.importModeReplace}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {t.importModeReplaceDesc}
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="px-4 py-2.5 min-h-[44px] border border-slate-300 dark:border-slate-600 text-sm font-medium cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-5 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:text-white border border-purple-400 text-sm font-bold cursor-pointer"
              >
                {t.confirmImportBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Double Confirmation Reset Modals */}
      {resetStep > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 p-6 shadow-xl">
            <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-bold">
                {resetStep === 1 ? t.resetConfirm1Title : t.resetConfirm2Title}
              </h3>
            </div>
            <p className="mt-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {resetStep === 1 ? t.resetConfirm1Body : t.resetConfirm2Body}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetStep(0)}
                className="px-4 py-2.5 min-h-[44px] border border-slate-300 dark:border-slate-600 text-sm font-medium cursor-pointer"
              >
                {t.cancel}
              </button>
              {resetStep === 1 ? (
                <button
                  type="button"
                  onClick={() => setResetStep(2)}
                  className="px-4 py-2.5 min-h-[44px] bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
                >
                  {t.nextStep}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await onResetAllData();
                    setResetStep(0);
                    refreshStorage();
                  }}
                  className="px-4 py-2.5 min-h-[44px] bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold cursor-pointer"
                >
                  {t.resetFinalBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
