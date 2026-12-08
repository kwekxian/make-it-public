import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Dumbbell,
  Home,
  Menu,
  Moon,
  Scale,
  Settings,
  Sun,
  Utensils,
  WifiOff,
  X,
} from 'lucide-react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { ExerciseEntryModal } from './components/ExerciseEntryModal';
import { FoodEntryModal } from './components/FoodEntryModal';
import { GuidedSetup } from './components/GuidedSetup';
import { MomoBunny } from './components/MomoBunny';
import { PWAInstallButton } from './components/PWAInstallButton';
import { WeightEntryModal } from './components/WeightEntryModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { getT } from './i18n/translations';
import { DashboardPage } from './pages/DashboardPage';
import { ExerciseTrackerPage } from './pages/ExerciseTrackerPage';
import { FoodTrackerPage } from './pages/FoodTrackerPage';
import { MonthlyReportsPage } from './pages/MonthlyReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { WeightTrackerPage } from './pages/WeightTrackerPage';
import {
  AppSettings,
  BodyFatRecord,
  ExerciseRecord,
  FoodRecord,
  MomoStoreState,
  NavSection,
  UndoableDeletion,
  UserProfile,
  WeightRecord,
} from './types/momo';
import {
  calculateBMI,
  generateId,
  getTodayLocalISO,
} from './utils/calculations';
import {
  clearAllFoodImages,
  deleteFoodImage,
  getFoodImage,
  saveFoodImage,
} from './utils/imageDb';
import {
  clearAllLocalStorageData,
  createEmptyStore,
  loadStore,
  saveStore,
} from './utils/storage';

export default function App() {
  const [initialLoad] = useState(() => loadStore());
  const [store, setStore] = useState<MomoStoreState>(initialLoad.state);
  const [integrityBanner, setIntegrityBanner] = useState<
    'recovered' | 'repaired' | 'storage_error' | null
  >(
    initialLoad.integrityStatus === 'recovered' ||
      initialLoad.integrityStatus === 'repaired' ||
      initialLoad.integrityStatus === 'storage_error'
      ? initialLoad.integrityStatus
      : null
  );

  const [activeTab, setActiveTab] = useState<NavSection>('dashboard');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [todayISO, setTodayISO] = useState<string>(() => getTodayLocalISO());

  // Guided setup modal/flow flag after Welcome Start
  const [showGuidedSetup, setShowGuidedSetup] = useState(false);

  // Entry Modals
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodRecord | null>(null);
  const [foodDefaultDate, setFoodDefaultDate] = useState<string>(todayISO);

  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [editingWeight, setEditingWeight] = useState<WeightRecord | null>(null);

  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<ExerciseRecord | null>(null);

  // Deletion confirmation + Undo toast
  const [pendingDelete, setPendingDelete] = useState<{
    item: UndoableDeletion;
    label: string;
  } | null>(null);
  const [undoToast, setUndoToast] = useState<UndoableDeletion | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Success / Bunny Toast + Storage error banner
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const t = getT(store.settings.language);

  // Sync theme, text size, and html lang attribute
  useEffect(() => {
    const root = document.documentElement;
    if (store.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.classList.remove('text-size-small', 'text-size-medium', 'text-size-large');
    root.classList.add(`text-size-${store.settings.textSize}`);

    root.lang =
      store.settings.language === 'zh-CN'
        ? 'zh-CN'
        : store.settings.language === 'zh-TW'
        ? 'zh-TW'
        : 'en';
  }, [store.settings.theme, store.settings.textSize, store.settings.language]);

  // Automatic midnight daily calorie rollover watcher
  useEffect(() => {
    const checkDate = () => {
      const current = getTodayLocalISO();
      setTodayISO((prev) => (prev !== current ? current : prev));
    };
    const interval = window.setInterval(checkDate, 30000);
    window.addEventListener('focus', checkDate);
    document.addEventListener('visibilitychange', checkDate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', checkDate);
      document.removeEventListener('visibilitychange', checkDate);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const persistStore = useCallback((updater: (prev: MomoStoreState) => MomoStoreState) => {
    setStore((prev) => {
      const next = updater(prev);
      const res = saveStore(next);
      if (!res.ok) {
        setSaveError(res.error || 'Storage full');
      } else {
        setSaveError(null);
      }
      return next;
    });
  }, []);

  const queueUndo = useCallback((item: UndoableDeletion) => {
    setUndoToast(item);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoToast(null), 8000);
  }, []);

  // Profile & Settings handlers
  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    persistStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
        updatedAt: new Date().toISOString(),
      },
    }));
    showToast(t.savedToast);
  };

  const handleUpdateSettings = (updates: Partial<AppSettings>) => {
    persistStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updates,
      },
    }));
  };

  // Food CRUD with IndexedDB compressed photo management
  const handleSaveFood = async (
    payload: Omit<FoodRecord, 'id' | 'createdAt' | 'updatedAt'>,
    imageState: {
      mode: 'keep' | 'replace' | 'remove';
      dataUrl?: string;
      sizeBytes?: number;
      width?: number;
      height?: number;
    },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    let finalImageId: string | null = payload.imageId || null;

    if (imageState.mode === 'remove') {
      if (finalImageId) {
        await deleteFoodImage(finalImageId);
      }
      finalImageId = null;
    } else if (imageState.mode === 'replace' && imageState.dataUrl) {
      if (finalImageId) {
        await deleteFoodImage(finalImageId);
      }
      const newImgId = generateId('img');
      await saveFoodImage({
        id: newImgId,
        dataUrl: imageState.dataUrl,
        sizeBytes: imageState.sizeBytes || imageState.dataUrl.length,
        width: imageState.width || 0,
        height: imageState.height || 0,
        createdAt: now,
      });
      finalImageId = newImgId;
    }

    persistStore((prev) => {
      if (existingId) {
        return {
          ...prev,
          foods: prev.foods.map((f) =>
            f.id === existingId
              ? { ...f, ...payload, imageId: finalImageId, updatedAt: now }
              : f
          ),
        };
      }
      const created: FoodRecord = {
        ...payload,
        id: generateId('food'),
        imageId: finalImageId,
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, foods: [created, ...prev.foods] };
    });

    showToast(existingId ? t.updatedToast : t.bunnyMsgLogged);
  };

  // Weight CRUD
  const handleSaveWeight = (
    payload: { date: string; weightKg: number; bodyFatPct: number | null; note: string },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    persistStore((prev) => {
      const computedBmi = calculateBMI(payload.weightKg, prev.profile.heightCm);
      let nextWeights: WeightRecord[];
      if (existingId) {
        nextWeights = prev.weights.map((w) =>
          w.id === existingId
            ? {
                ...w,
                date: payload.date,
                weightKg: payload.weightKg,
                bodyFatPct: payload.bodyFatPct,
                bmi: computedBmi,
                note: payload.note,
                updatedAt: now,
              }
            : w
        );
      } else {
        const created: WeightRecord = {
          id: generateId('wt'),
          date: payload.date,
          weightKg: payload.weightKg,
          bodyFatPct: payload.bodyFatPct,
          bmi: computedBmi,
          note: payload.note,
          createdAt: now,
          updatedAt: now,
        };
        nextWeights = [...prev.weights, created];
      }

      // Also keep bodyFat record if bodyFatPct was entered with weight
      let nextBodyFats = prev.bodyFats;
      if (!existingId && payload.bodyFatPct !== null) {
        nextBodyFats = [
          ...prev.bodyFats,
          {
            id: generateId('bf'),
            date: payload.date,
            bodyFatPct: payload.bodyFatPct,
            note: payload.note,
            createdAt: now,
            updatedAt: now,
          },
        ];
      }

      // Sync profile currentWeightKg to the chronologically latest weight record
      const latestWeight = [...nextWeights].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
      )[0];

      return {
        ...prev,
        weights: nextWeights,
        bodyFats: nextBodyFats,
        profile: {
          ...prev.profile,
          currentWeightKg: latestWeight ? latestWeight.weightKg : prev.profile.currentWeightKg,
          bodyFatPct:
            payload.bodyFatPct !== null ? payload.bodyFatPct : prev.profile.bodyFatPct,
          updatedAt: now,
        },
      };
    });
    showToast(existingId ? t.updatedToast : t.bunnyMsgLogged);
  };

  // Standalone Body Fat CRUD
  const handleSaveBodyFat = (
    payload: { date: string; bodyFatPct: number; note: string },
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    persistStore((prev) => {
      let nextBodyFats: BodyFatRecord[];
      if (existingId) {
        nextBodyFats = prev.bodyFats.map((b) =>
          b.id === existingId
            ? { ...b, date: payload.date, bodyFatPct: payload.bodyFatPct, note: payload.note, updatedAt: now }
            : b
        );
      } else {
        nextBodyFats = [
          ...prev.bodyFats,
          {
            id: generateId('bf'),
            date: payload.date,
            bodyFatPct: payload.bodyFatPct,
            note: payload.note,
            createdAt: now,
            updatedAt: now,
          },
        ];
      }

      const latestBf = [...nextBodyFats].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
      )[0];

      return {
        ...prev,
        bodyFats: nextBodyFats,
        profile: {
          ...prev.profile,
          bodyFatPct: latestBf ? latestBf.bodyFatPct : prev.profile.bodyFatPct,
          updatedAt: now,
        },
      };
    });
    showToast(existingId ? t.updatedToast : t.savedToast);
  };

  // Exercise CRUD
  const handleSaveExercise = (
    payload: Omit<ExerciseRecord, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    persistStore((prev) => {
      if (existingId) {
        return {
          ...prev,
          exercises: prev.exercises.map((ex) =>
            ex.id === existingId ? { ...ex, ...payload, updatedAt: now } : ex
          ),
        };
      }
      return {
        ...prev,
        exercises: [
          ...prev.exercises,
          {
            ...payload,
            id: generateId('ex'),
            createdAt: now,
            updatedAt: now,
          },
        ],
      };
    });
    showToast(existingId ? t.updatedToast : t.bunnyMsgLogged);
  };

  // Confirmed Delete + Immediate Image Removal + Undo Support
  const executeConfirmedDelete = async () => {
    if (!pendingDelete) return;
    const { item } = pendingDelete;
    setPendingDelete(null);

    if (item.kind === 'food') {
      let cachedImageDataUrl: string | null = null;
      if (item.record.imageId) {
        const imgEntry = await getFoodImage(item.record.imageId);
        cachedImageDataUrl = imgEntry?.dataUrl || null;
        // Requirement: Deleting a food record must remove its associated stored picture immediately
        await deleteFoodImage(item.record.imageId);
      }
      persistStore((prev) => ({
        ...prev,
        foods: prev.foods.filter((f) => f.id !== item.record.id),
      }));
      queueUndo({ kind: 'food', record: item.record, imageDataUrl: cachedImageDataUrl });
    } else if (item.kind === 'weight') {
      persistStore((prev) => {
        const nextWeights = prev.weights.filter((w) => w.id !== item.record.id);
        const latest = [...nextWeights].sort(
          (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
        )[0];
        return {
          ...prev,
          weights: nextWeights,
          profile: {
            ...prev.profile,
            currentWeightKg: latest ? latest.weightKg : prev.profile.currentWeightKg,
          },
        };
      });
      queueUndo(item);
    } else if (item.kind === 'bodyFat') {
      persistStore((prev) => {
        const nextBfs = prev.bodyFats.filter((b) => b.id !== item.record.id);
        const latest = [...nextBfs].sort(
          (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
        )[0];
        return {
          ...prev,
          bodyFats: nextBfs,
          profile: {
            ...prev.profile,
            bodyFatPct: latest ? latest.bodyFatPct : prev.profile.bodyFatPct,
          },
        };
      });
      queueUndo(item);
    } else if (item.kind === 'exercise') {
      persistStore((prev) => ({
        ...prev,
        exercises: prev.exercises.filter((e) => e.id !== item.record.id),
      }));
      queueUndo(item);
    }
  };

  const handleUndoDelete = async () => {
    if (!undoToast) return;
    const item = undoToast;
    setUndoToast(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);

    if (item.kind === 'food') {
      if (item.record.imageId && item.imageDataUrl) {
        await saveFoodImage({
          id: item.record.imageId,
          dataUrl: item.imageDataUrl,
          sizeBytes: item.imageDataUrl.length,
          width: 0,
          height: 0,
          createdAt: item.record.createdAt,
        });
      }
      persistStore((prev) => ({
        ...prev,
        foods: [item.record, ...prev.foods],
      }));
    } else if (item.kind === 'weight') {
      persistStore((prev) => {
        const nextWeights = [...prev.weights, item.record];
        const latest = [...nextWeights].sort(
          (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
        )[0];
        return {
          ...prev,
          weights: nextWeights,
          profile: {
            ...prev.profile,
            currentWeightKg: latest ? latest.weightKg : prev.profile.currentWeightKg,
          },
        };
      });
    } else if (item.kind === 'bodyFat') {
      persistStore((prev) => {
        const nextBfs = [...prev.bodyFats, item.record];
        const latest = [...nextBfs].sort(
          (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
        )[0];
        return {
          ...prev,
          bodyFats: nextBfs,
          profile: {
            ...prev.profile,
            bodyFatPct: latest ? latest.bodyFatPct : prev.profile.bodyFatPct,
          },
        };
      });
    } else if (item.kind === 'exercise') {
      persistStore((prev) => ({
        ...prev,
        exercises: [...prev.exercises, item.record],
      }));
    }
    showToast(t.savedToast);
  };

  const handleResetAllData = async () => {
    await clearAllFoodImages();
    clearAllLocalStorageData();
    const fresh = createEmptyStore();
    saveStore(fresh);
    setStore(fresh);
    setActiveTab('dashboard');
    setShowGuidedSetup(false);
    showToast(t.resetDoneToast);
  };

  // Show Welcome Screen on initial visit
  if (!store.profile.welcomeDismissed && !showGuidedSetup) {
    return (
      <WelcomeScreen
        profile={store.profile}
        units={store.settings.unitSystem}
        language={store.settings.language}
        onChangeLanguage={(lang) => handleUpdateSettings({ language: lang })}
        onStart={() => {
          if (!store.profile.setupCompleted) {
            setShowGuidedSetup(true);
          } else {
            handleUpdateProfile({ welcomeDismissed: true });
          }
        }}
        t={t}
      />
    );
  }

  // First-time Guided Setup with Skip option
  if (showGuidedSetup) {
    return (
      <GuidedSetup
        profile={store.profile}
        units={store.settings.unitSystem}
        onChangeUnits={(unitSystem) => handleUpdateSettings({ unitSystem })}
        onComplete={(updates) => {
          persistStore((prev) => {
            const now = new Date().toISOString();
            const nextWeights = [...prev.weights];
            if (updates.currentWeightKg && nextWeights.length === 0) {
              nextWeights.push({
                id: generateId('wt'),
                date: todayISO,
                weightKg: updates.currentWeightKg,
                bodyFatPct: updates.bodyFatPct ?? null,
                bmi: calculateBMI(updates.currentWeightKg, updates.heightCm ?? null),
                note: '',
                createdAt: now,
                updatedAt: now,
              });
            }
            const nextBfs = [...prev.bodyFats];
            if (
              updates.bodyFatPct !== null &&
              updates.bodyFatPct !== undefined &&
              nextBfs.length === 0
            ) {
              nextBfs.push({
                id: generateId('bf'),
                date: todayISO,
                bodyFatPct: updates.bodyFatPct,
                note: '',
                createdAt: now,
                updatedAt: now,
              });
            }
            return {
              ...prev,
              profile: { ...prev.profile, ...updates, updatedAt: now },
              weights: nextWeights,
              bodyFats: nextBfs,
            };
          });
          setShowGuidedSetup(false);
          showToast(t.bunnyMsgLogged);
        }}
        onSkip={() => {
          handleUpdateProfile({ welcomeDismissed: true });
          setShowGuidedSetup(false);
        }}
        t={t}
      />
    );
  }

  const navItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: <Home className="w-4 h-4 shrink-0" /> },
    { id: 'food', label: t.navFood, icon: <Utensils className="w-4 h-4 shrink-0" /> },
    { id: 'weight', label: t.navWeight, icon: <Scale className="w-4 h-4 shrink-0" /> },
    { id: 'exercise', label: t.navExercise, icon: <Dumbbell className="w-4 h-4 shrink-0" /> },
    { id: 'reports', label: t.navReports, icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { id: 'settings', label: t.navSettings, icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  const handleSelectNav = (tab: NavSection) => {
    setActiveTab(tab);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Desktop / Tablet Side Navigation */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 border-r border-blue-200 dark:border-slate-800 bg-blue-50/50 dark:bg-slate-900 no-print">
        <div className="p-5 border-b border-blue-200 dark:border-slate-800 flex items-center gap-3">
          <MomoBunny expression="happy" size={44} label={t.appName} />
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {t.appName}
            </div>
          </div>
        </div>

        <nav aria-label="Main Navigation" className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] text-sm font-medium transition-colors text-left cursor-pointer border ${
                  active
                    ? 'bg-purple-200 border-purple-400 text-purple-950 dark:bg-purple-700 dark:border-purple-500 dark:text-white font-bold'
                    : 'bg-transparent border-transparent text-slate-700 dark:text-slate-300 hover:bg-blue-100/70 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Utilities: Quick Theme + Language + PWA Install */}
        <div className="p-3 border-t border-blue-200 dark:border-slate-800 space-y-2.5">
          <PWAInstallButton t={t} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  theme: store.settings.theme === 'light' ? 'dark' : 'light',
                })
              }
              aria-label={t.themeLabel}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium cursor-pointer"
            >
              {store.settings.theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t.themeDark}</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>{t.themeLight}</span>
                </>
              )}
            </button>
            <select
              aria-label={t.languageLabel}
              value={store.settings.language}
              onChange={(e) =>
                handleUpdateSettings({
                  language: e.target.value as AppSettings['language'],
                })
              }
              className="px-2 py-2 min-h-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            >
              <option value="en">EN</option>
              <option value="zh-CN">简</option>
              <option value="zh-TW">繁</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header (< 56px, respects 15% sticky height cap) */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-blue-200 dark:border-slate-800 flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <MomoBunny expression="happy" size={32} />
          <span className="text-base font-bold text-slate-900 dark:text-white truncate">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton t={t} compact />
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open menu"
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center border border-blue-200 dark:border-slate-700 bg-blue-50 dark:bg-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Menu Drawer */}
      {mobileDrawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex bg-slate-950/60"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full border-r border-blue-200 dark:border-slate-700 flex flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-blue-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <MomoBunny expression="happy" size={36} />
                  <span className="font-bold text-lg">{t.appName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label={t.close}
                  className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 min-h-[44px] text-sm font-medium border text-left cursor-pointer ${
                        active
                          ? 'bg-purple-200 border-purple-400 text-purple-950 dark:bg-purple-700 dark:text-white font-bold'
                          : 'border-transparent text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-blue-100 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() =>
                  handleUpdateSettings({
                    theme: store.settings.theme === 'light' ? 'dark' : 'light',
                  })
                }
                className="w-full py-2.5 px-3 border border-blue-200 dark:border-slate-700 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                {store.settings.theme === 'light' ? t.themeDark : t.themeLight}
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-7xl w-full mx-auto">
        {/* Offline Banner */}
        {!isOnline && (
          <div
            role="status"
            className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-medium flex items-center gap-2 no-print"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.offlineBanner}</span>
          </div>
        )}

        {/* Integrity / Recovery Notice */}
        {integrityBanner && (
          <div
            role="status"
            className="mb-4 p-3 bg-blue-50 dark:bg-slate-800 border border-blue-300 dark:border-slate-600 text-xs text-slate-800 dark:text-slate-200 flex items-center justify-between gap-4 no-print"
          >
            <span>
              {integrityBanner === 'recovered'
                ? t.dataRecoveredNotice
                : integrityBanner === 'repaired'
                ? t.dataRepairedNotice
                : t.errStorageFull}
            </span>
            <button
              type="button"
              onClick={() => setIntegrityBanner(null)}
              className="font-bold underline shrink-0 cursor-pointer"
            >
              {t.dismiss}
            </button>
          </div>
        )}

        {/* Schema Migration Update Notice */}
        {store.migrationNotice && !store.migrationNotice.acknowledged && (
          <div
            role="status"
            className="mb-4 p-4 bg-purple-50 dark:bg-purple-950/40 border border-purple-300 dark:border-purple-700 text-xs text-purple-950 dark:text-purple-100 flex items-start justify-between gap-4 no-print"
          >
            <div>
              <div className="font-bold">{t.migrationNoticeTitle}</div>
              <p className="mt-1">{t.migrationNoticeBody}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                persistStore((prev) => ({
                  ...prev,
                  migrationNotice: prev.migrationNotice
                    ? { ...prev.migrationNotice, acknowledged: true }
                    : null,
                }))
              }
              className="px-3 py-1.5 bg-purple-200 dark:bg-purple-700 font-bold shrink-0 cursor-pointer"
            >
              {t.dismiss}
            </button>
          </div>
        )}

        {/* Storage Quota Error Banner */}
        {saveError && (
          <div
            role="alert"
            className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 no-print"
          >
            {t.errStorageFull} ({saveError})
          </div>
        )}

        {/* Active Page */}
        {activeTab === 'dashboard' && (
          <DashboardPage
            state={store}
            todayISO={todayISO}
            onNavigate={setActiveTab}
            onOpenAddFood={(dateISO) => {
              setEditingFood(null);
              setFoodDefaultDate(dateISO);
              setFoodModalOpen(true);
            }}
            onOpenAddWeight={() => {
              setEditingWeight(null);
              setWeightModalOpen(true);
            }}
            onOpenAddExercise={() => {
              setEditingExercise(null);
              setExerciseModalOpen(true);
            }}
            onQuickSaveBodyFat={(pct) =>
              handleSaveBodyFat({ date: todayISO, bodyFatPct: pct, note: '' })
            }
            t={t}
          />
        )}

        {activeTab === 'food' && (
          <FoodTrackerPage
            foods={store.foods}
            dailyCalorieGoal={store.profile.dailyCalorieGoal}
            todayISO={todayISO}
            onAddFood={(dateISO) => {
              setEditingFood(null);
              setFoodDefaultDate(dateISO);
              setFoodModalOpen(true);
            }}
            onEditFood={(record) => {
              setEditingFood(record);
              setFoodModalOpen(true);
            }}
            onDeleteFood={(record) =>
              setPendingDelete({
                item: { kind: 'food', record },
                label: `${record.name} · ${Math.round(record.calories)} ${t.kcalUnit}`,
              })
            }
            t={t}
          />
        )}

        {activeTab === 'weight' && (
          <WeightTrackerPage
            profile={store.profile}
            weights={store.weights}
            bodyFats={store.bodyFats}
            units={store.settings.unitSystem}
            language={store.settings.language}
            onAddWeight={() => {
              setEditingWeight(null);
              setWeightModalOpen(true);
            }}
            onEditWeight={(record) => {
              setEditingWeight(record);
              setWeightModalOpen(true);
            }}
            onDeleteWeight={(record) =>
              setPendingDelete({
                item: { kind: 'weight', record },
                label: `${record.date} · ${record.weightKg.toFixed(1)} kg`,
              })
            }
            onSaveBodyFatRecord={handleSaveBodyFat}
            onDeleteBodyFat={(record) =>
              setPendingDelete({
                item: { kind: 'bodyFat', record },
                label: `${record.date} · ${record.bodyFatPct.toFixed(1)}%`,
              })
            }
            t={t}
          />
        )}

        {activeTab === 'exercise' && (
          <ExerciseTrackerPage
            exercises={store.exercises}
            units={store.settings.unitSystem}
            language={store.settings.language}
            onAddExercise={() => {
              setEditingExercise(null);
              setExerciseModalOpen(true);
            }}
            onEditExercise={(record) => {
              setEditingExercise(record);
              setExerciseModalOpen(true);
            }}
            onDeleteExercise={(record) =>
              setPendingDelete({
                item: { kind: 'exercise', record },
                label: `${record.customName || record.type} · ${Math.round(record.caloriesBurned)} ${t.kcalUnit}`,
              })
            }
            t={t}
          />
        )}

        {activeTab === 'reports' && <MonthlyReportsPage state={store} t={t} />}

        {activeTab === 'settings' && (
          <SettingsPage
            state={store}
            onUpdateProfile={handleUpdateProfile}
            onUpdateSettings={handleUpdateSettings}
            onImportState={(nextState) => {
              saveStore(nextState);
              setStore(nextState);
              showToast(t.importSuccessToast);
            }}
            onResetAllData={handleResetAllData}
            t={t}
          />
        )}
      </main>

      {/* Mobile Compact Bottom Tab Bar (52px, total sticky height <= 15% of viewport) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-blue-200 dark:border-slate-800 grid grid-cols-4 no-print"
      >
        {[
          { id: 'dashboard' as NavSection, label: t.navDashboard, icon: <Home className="w-4 h-4" /> },
          { id: 'food' as NavSection, label: t.navFood, icon: <Utensils className="w-4 h-4" /> },
          { id: 'weight' as NavSection, label: t.navWeight, icon: <Scale className="w-4 h-4" /> },
          { id: 'reports' as NavSection, label: t.navReports, icon: <BarChart3 className="w-4 h-4" /> },
        ].map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium px-1 cursor-pointer ${
                active
                  ? 'text-purple-800 dark:text-purple-300 bg-purple-50 dark:bg-slate-800 font-bold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <FoodEntryModal
        open={foodModalOpen}
        initialRecord={editingFood}
        defaultDate={foodDefaultDate}
        onSave={handleSaveFood}
        onClose={() => {
          setFoodModalOpen(false);
          setEditingFood(null);
        }}
        t={t}
      />

      <WeightEntryModal
        open={weightModalOpen}
        initialRecord={editingWeight}
        units={store.settings.unitSystem}
        onSave={handleSaveWeight}
        onClose={() => {
          setWeightModalOpen(false);
          setEditingWeight(null);
        }}
        t={t}
      />

      <ExerciseEntryModal
        open={exerciseModalOpen}
        initialRecord={editingExercise}
        currentWeightKg={store.profile.currentWeightKg}
        units={store.settings.unitSystem}
        onSave={handleSaveExercise}
        onClose={() => {
          setExerciseModalOpen(false);
          setEditingExercise(null);
        }}
        t={t}
      />

      <ConfirmDeleteModal
        open={!!pendingDelete}
        itemLabel={pendingDelete?.label}
        onConfirm={executeConfirmedDelete}
        onCancel={() => setPendingDelete(null)}
        t={t}
      />

      {/* Undo Toast */}
      {undoToast && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 right-4 z-50 bg-slate-900 dark:bg-slate-800 text-white border border-purple-400 px-4 py-3 shadow-lg flex items-center gap-4 text-sm no-print"
        >
          <span>{t.deletedToast}</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="px-3 py-1 bg-purple-300 text-purple-950 font-bold text-xs cursor-pointer"
          >
            {t.undo}
          </button>
        </div>
      )}

      {/* Bunny Success Toast */}
      {toastMsg && !undoToast && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 right-4 z-50 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-purple-400 px-4 py-2.5 shadow-lg flex items-center gap-2.5 text-sm no-print"
        >
          <MomoBunny expression="celebrating" size={32} />
          <span className="font-medium">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
