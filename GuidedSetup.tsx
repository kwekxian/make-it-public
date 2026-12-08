import React, { useState } from 'react';
import { TranslationDict } from '../i18n/translations';
import { UnitSystem, UserProfile } from '../types/momo';
import { cmToFtIn, kgToLbs } from '../utils/calculations';
import {
  validateBodyFatInput,
  validateCalorieGoalInput,
  validateHeightInput,
  validateWeightInput,
} from '../utils/validation';
import { MomoBunny } from './MomoBunny';

interface GuidedSetupProps {
  profile: UserProfile;
  units: UnitSystem;
  onChangeUnits: (units: UnitSystem) => void;
  onComplete: (updates: Partial<UserProfile>) => void;
  onSkip: () => void;
  t: TranslationDict;
}

export const GuidedSetup: React.FC<GuidedSetupProps> = ({
  profile,
  units,
  onChangeUnits,
  onComplete,
  onSkip,
  t,
}) => {
  const initWeight =
    profile.currentWeightKg !== null
      ? (units === 'imperial' ? kgToLbs(profile.currentWeightKg) : profile.currentWeightKg).toFixed(1)
      : '';
  const initTarget =
    profile.targetWeightKg !== null
      ? (units === 'imperial' ? kgToLbs(profile.targetWeightKg) : profile.targetWeightKg).toFixed(1)
      : '';
  const initHeightCm = profile.heightCm !== null ? profile.heightCm.toFixed(1) : '';
  const initFtIn = profile.heightCm !== null ? cmToFtIn(profile.heightCm) : { feet: 5, inches: 5 };

  const [currentWeightStr, setCurrentWeightStr] = useState(initWeight);
  const [targetWeightStr, setTargetWeightStr] = useState(initTarget);
  const [heightCmStr, setHeightCmStr] = useState(initHeightCm);
  const [feetStr, setFeetStr] = useState(profile.heightCm ? String(initFtIn.feet) : '');
  const [inchesStr, setInchesStr] = useState(profile.heightCm ? String(initFtIn.inches) : '');
  const [bodyFatStr, setBodyFatStr] = useState(
    profile.bodyFatPct !== null ? profile.bodyFatPct.toFixed(1) : ''
  );
  const [calorieGoalStr, setCalorieGoalStr] = useState(String(profile.dailyCalorieGoal || 2000));
  const [error, setError] = useState<string | null>(null);

  const handleUnitToggle = (nextUnits: UnitSystem) => {
    if (nextUnits === units) return;
    onChangeUnits(nextUnits);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let currentWeightKg: number | null = null;
    if (currentWeightStr.trim()) {
      const wRes = validateWeightInput(currentWeightStr, units);
      if (!wRes.valid) {
        setError(t[wRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
        return;
      }
      currentWeightKg = wRes.value!;
    }

    let targetWeightKg: number | null = null;
    if (targetWeightStr.trim()) {
      const tRes = validateWeightInput(targetWeightStr, units);
      if (!tRes.valid) {
        setError(t[tRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
        return;
      }
      targetWeightKg = tRes.value!;
    }

    let heightCm: number | null = null;
    if (
      (units === 'metric' && heightCmStr.trim()) ||
      (units === 'imperial' && (feetStr.trim() || inchesStr.trim()))
    ) {
      const hRes = validateHeightInput(heightCmStr, feetStr, inchesStr, units);
      if (!hRes.valid) {
        setError(t[hRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
        return;
      }
      heightCm = hRes.value!;
    }

    const bfRes = validateBodyFatInput(bodyFatStr, true);
    if (!bfRes.valid) {
      setError(t[bfRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    const calRes = validateCalorieGoalInput(calorieGoalStr);
    if (!calRes.valid) {
      setError(t[calRes.errorKey as keyof TranslationDict] || t.errInvalidNumber);
      return;
    }

    onComplete({
      currentWeightKg,
      targetWeightKg,
      heightCm,
      bodyFatPct: bfRes.value ?? null,
      dailyCalorieGoal: calRes.value!,
      setupCompleted: true,
      welcomeDismissed: true,
    });
  };

  const weightUnit = units === 'imperial' ? 'lbs' : 'kg';

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-4 bg-bunny-pattern">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-blue-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <MomoBunny expression="happy" size={64} label={t.appName} />
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.setupTitle}</h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.setupSubtitle}</p>
            </div>
          </div>

          <div className="flex border border-blue-300 dark:border-slate-700 shrink-0 self-start">
            <button
              type="button"
              onClick={() => handleUnitToggle('metric')}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                units === 'metric'
                  ? 'bg-blue-200 text-blue-950 dark:bg-blue-700 dark:text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              kg / cm
            </button>
            <button
              type="button"
              onClick={() => handleUnitToggle('imperial')}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                units === 'imperial'
                  ? 'bg-blue-200 text-blue-950 dark:bg-blue-700 dark:text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              lbs / ft·in
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                {t.currentWeight} ({weightUnit}) <span className="text-slate-400">· {t.optional}</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={currentWeightStr}
                onChange={(e) => setCurrentWeightStr(e.target.value)}
                placeholder={units === 'imperial' ? '143.0' : '65.0'}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                {t.targetWeight} ({weightUnit}) <span className="text-slate-400">· {t.optional}</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={targetWeightStr}
                onChange={(e) => setTargetWeightStr(e.target.value)}
                placeholder={units === 'imperial' ? '132.0' : '60.0'}
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            {units === 'metric' ? (
              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.heightLabel} (cm) <span className="text-slate-400">· {t.optional}</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={heightCmStr}
                  onChange={(e) => setHeightCmStr(e.target.value)}
                  placeholder="168.0"
                  className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                    {t.feetLabel}
                  </label>
                  <input
                    type="number"
                    value={feetStr}
                    onChange={(e) => setFeetStr(e.target.value)}
                    placeholder="5"
                    className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                    {t.inchesLabel}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={inchesStr}
                    onChange={(e) => setInchesStr(e.target.value)}
                    placeholder="6"
                    className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                {t.bodyFatPctLabel} <span className="text-slate-400">· {t.optional}</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={bodyFatStr}
                onChange={(e) => setBodyFatStr(e.target.value)}
                placeholder="22.0"
                className="w-full px-3 py-2.5 min-h-[44px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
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

          <div className="pt-4 border-t border-blue-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onSkip}
              className="px-5 py-2.5 min-h-[44px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium cursor-pointer"
            >
              {t.skipSetup}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm cursor-pointer"
            >
              {t.saveAndStart}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
