import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { FoodIllustration } from '../components/Illustrations';
import { MomoBunny } from '../components/MomoBunny';
import { TranslationDict } from '../i18n/translations';
import { FoodCategory, FoodRecord } from '../types/momo';
import { formatCalories, formatDisplayDate, shiftDateISO } from '../utils/calculations';
import { getAllFoodImages } from '../utils/imageDb';

interface FoodTrackerPageProps {
  foods: FoodRecord[];
  dailyCalorieGoal: number;
  todayISO: string;
  onAddFood: (dateISO: string) => void;
  onEditFood: (record: FoodRecord) => void;
  onDeleteFood: (record: FoodRecord) => void;
  t: TranslationDict;
}

const CATEGORIES: FoodCategory[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snacks',
  'drinks',
  'others',
];

export const FoodTrackerPage: React.FC<FoodTrackerPageProps> = ({
  foods,
  dailyCalorieGoal,
  todayISO,
  onAddFood,
  onEditFood,
  onDeleteFood,
  t,
}) => {
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [lastToday, setLastToday] = useState(todayISO);
  if (todayISO !== lastToday) {
    setLastToday(todayISO);
    setSelectedDate(todayISO);
  }

  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'gallery'>('list');
  const [imageMap, setImageMap] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    getAllFoodImages().then((entries) => {
      if (!active) return;
      const map: Record<string, string> = {};
      for (const entry of entries) {
        map[entry.id] = entry.dataUrl;
      }
      setImageMap(map);
    });
    return () => {
      active = false;
    };
  }, [foods]);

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

  const dayFoods = useMemo(() => {
    return foods
      .filter((f) => f.date === selectedDate)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [foods, selectedDate]);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dayFoods.filter((f) => {
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (q && !f.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dayFoods, categoryFilter, searchQuery]);

  const totalDayCalories = useMemo(
    () => dayFoods.reduce((sum, f) => sum + f.calories, 0),
    [dayFoods]
  );
  const remaining = dailyCalorieGoal - totalDayCalories;
  const pct = Math.min(100, Math.round((totalDayCalories / Math.max(1, dailyCalorieGoal)) * 100));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.foodTrackerTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t.foodTrackerDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddFood(selectedDate)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:hover:bg-purple-500 dark:text-white border border-purple-400 font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.addFood}</span>
        </button>
      </div>

      {/* Daily Calorie Progress & Date Navigator */}
      <section className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDateISO(d, -1))}
              className="p-2 min-h-[42px] min-w-[42px] flex items-center justify-center border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
              aria-label={t.prevDay}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              aria-label={t.selectDate}
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="px-3 py-2 min-h-[42px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDateISO(d, 1))}
              className="p-2 min-h-[42px] min-w-[42px] flex items-center justify-center border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
              aria-label={t.nextDay}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {selectedDate !== todayISO && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayISO)}
                className="px-3 py-2 min-h-[42px] bg-blue-100 hover:bg-blue-200 text-blue-950 dark:bg-slate-800 dark:text-blue-200 text-xs font-medium cursor-pointer"
              >
                {t.today}
              </button>
            )}
            <span className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              {formatDisplayDate(selectedDate)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm tabular-nums">
            <div>
              <span className="text-slate-500 dark:text-slate-400">{t.caloriesConsumed}: </span>
              <strong className="text-slate-900 dark:text-white">
                {formatCalories(totalDayCalories)} {t.kcalUnit}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {remaining >= 0 ? t.caloriesRemaining : t.caloriesOver}:{' '}
              </span>
              <strong
                className={
                  remaining >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-purple-800 dark:text-purple-300'
                }
              >
                {formatCalories(Math.abs(remaining))} {t.kcalUnit}
              </strong>
            </div>
          </div>
        </div>

        <div className="w-full h-3.5 bg-blue-100 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 overflow-hidden">
          <div
            className={`h-full transition-all ${
              remaining < 0 ? 'bg-purple-400 dark:bg-purple-500' : 'bg-blue-400 dark:bg-blue-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Filters & View Switcher */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 min-h-[38px] text-xs font-medium border cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-blue-200 border-blue-400 text-blue-950 dark:bg-blue-700 dark:border-blue-500 dark:text-white'
                : 'bg-white dark:bg-slate-800 border-blue-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.allCategories}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategoryFilter(c)}
              className={`px-3 py-1.5 min-h-[38px] text-xs font-medium border cursor-pointer ${
                categoryFilter === c
                  ? 'bg-blue-200 border-blue-400 text-blue-950 dark:bg-blue-700 dark:border-blue-500 dark:text-white'
                  : 'bg-white dark:bg-slate-800 border-blue-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {getCategoryLabel(c)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchFoodPlaceholder}
              className="w-full pl-9 pr-3 py-2 min-h-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex border border-blue-300 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label={t.listView}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-purple-200 text-purple-950 dark:bg-purple-700 dark:text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span>{t.listView}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              aria-label={t.galleryView}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium cursor-pointer ${
                viewMode === 'gallery'
                  ? 'bg-purple-200 text-purple-950 dark:bg-purple-700 dark:text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>{t.galleryView}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Food Records Content */}
      {filteredFoods.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-10 text-center flex flex-col items-center">
          <MomoBunny expression="thinking" size={84} />
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            {t.noFoodRecords}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.noFoodRecordsSub}
          </p>
          <button
            type="button"
            onClick={() => onAddFood(selectedDate)}
            className="mt-5 px-5 py-2.5 min-h-[44px] bg-purple-200 hover:bg-purple-300 text-purple-950 dark:bg-purple-600 dark:text-white border border-purple-400 text-sm font-bold cursor-pointer"
          >
            {t.addFood}
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 divide-y divide-blue-100 dark:divide-slate-800">
          {filteredFoods.map((item) => {
            const imgUrl = item.imageId ? imageMap[item.imageId] : null;
            return (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={item.name}
                      className="w-14 h-14 object-cover border border-blue-200 dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <FoodIllustration category={item.category} size={56} />
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {item.name}
                    </h3>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      <span>{getCategoryLabel(item.category)}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatDisplayDate(item.date)}</span>
                      {item.note && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{item.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCalories(item.calories)} {t.kcalUnit}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditFood(item)}
                      className="p-2.5 min-h-[40px] min-w-[40px] border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                      aria-label={`${t.edit} ${item.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFood(item)}
                      className="p-2.5 min-h-[40px] min-w-[40px] border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-400 cursor-pointer"
                      aria-label={`${t.delete} ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFoods.map((item) => {
            const imgUrl = item.imageId ? imageMap[item.imageId] : null;
            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 w-full bg-blue-50 dark:bg-slate-800 border-b border-blue-100 dark:border-slate-700 flex items-center justify-center overflow-hidden">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FoodIllustration category={item.category} size={76} />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {item.name}
                      </h3>
                      <span className="text-sm font-bold text-purple-800 dark:text-purple-300 tabular-nums shrink-0">
                        {formatCalories(item.calories)} {t.kcalUnit}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {getCategoryLabel(item.category)} · {formatDisplayDate(item.date)}
                    </p>
                    {item.note && (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                        {item.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-blue-100 dark:border-slate-800 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEditFood(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-blue-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{t.edit}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFood(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.delete}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
