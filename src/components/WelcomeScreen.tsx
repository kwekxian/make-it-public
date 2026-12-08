import React from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { Language, UnitSystem, UserProfile } from '../types/momo';
import { formatCalories, formatWeight } from '../utils/calculations';
import { MomoBunny } from './MomoBunny';

interface WelcomeScreenProps {
  profile: UserProfile;
  units: UnitSystem;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onStart: () => void;
  t: TranslationDict;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  profile,
  units,
  language,
  onChangeLanguage,
  onStart,
  t,
}) => {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col justify-between p-4 sm:p-8 bg-bunny-pattern">
      {/* Top Language Bar */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between bg-white/95 dark:bg-slate-900/95 border border-blue-200 dark:border-slate-700 px-4 py-3">
        <div className="flex items-center gap-3">
          <MomoBunny expression="happy" size={38} label={t.appName} />
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <select
            aria-label={t.languageLabel}
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            className="border border-blue-200 dark:border-slate-700 bg-blue-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm px-2.5 py-1.5 min-h-[40px]"
          >
            <option value="en">English</option>
            <option value="zh-CN">简体中文</option>
            <option value="zh-TW">繁體中文</option>
          </select>
        </div>
      </div>

      {/* Center Welcome Card */}
      <main className="w-full max-w-4xl mx-auto my-8 bg-white dark:bg-slate-900 border border-blue-300 dark:border-slate-700 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-blue-50 dark:bg-slate-800/70 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-blue-200 dark:border-slate-700">
            <MomoBunny expression="waving" size={140} animate label={t.appName} />
            <p className="mt-4 text-sm font-medium text-blue-950 dark:text-blue-100 text-center">
              {t.bunnyMsgWelcome}
            </p>
          </div>

          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                {t.appName}
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.welcomeSubtitle}
              </p>

              {/* Overview Metrics */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 bg-blue-50/70 dark:bg-slate-800 border border-blue-200 dark:border-slate-700">
                  <div className="text-xs text-slate-600 dark:text-slate-400">{t.currentWeight}</div>
                  <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatWeight(profile.currentWeightKg, units)}
                  </div>
                </div>
                <div className="p-4 bg-blue-50/70 dark:bg-slate-800 border border-blue-200 dark:border-slate-700">
                  <div className="text-xs text-slate-600 dark:text-slate-400">{t.targetWeight}</div>
                  <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatWeight(profile.targetWeightKg, units)}
                  </div>
                </div>
                <div className="p-4 bg-blue-50/70 dark:bg-slate-800 border border-blue-200 dark:border-slate-700">
                  <div className="text-xs text-slate-600 dark:text-slate-400">{t.dailyCalorieGoal}</div>
                  <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCalories(profile.dailyCalorieGoal)} {t.kcalUnit}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-blue-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.wellnessDisclaimer}
              </p>
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 dark:border-purple-400 font-bold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{profile.setupCompleted ? t.continueDashboard : t.startJourney}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-4xl mx-auto text-center text-xs text-slate-500 dark:text-slate-400">
        {t.privacyNoticeTitle} · {t.tagline}
      </footer>
    </div>
  );
};
