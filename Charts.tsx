import React, { useMemo, useState } from 'react';
import { TranslationDict } from '../i18n/translations';
import { UnitSystem, WeightRecord } from '../types/momo';
import {
  formatCalories,
  formatDisplayDate,
  formatShortDayMonth,
  kgToLbs,
} from '../utils/calculations';

interface WeightProgressChartProps {
  records: WeightRecord[];
  targetWeightKg: number | null;
  units: UnitSystem;
  t: TranslationDict;
  height?: number;
}

export const WeightProgressChart: React.FC<WeightProgressChartProps> = ({
  records,
  targetWeightKg,
  units,
  t,
  height = 240,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const sorted = useMemo(
    () => [...records].sort((a, b) => a.date.localeCompare(b.date)),
    [records]
  );

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-blue-200 dark:border-slate-700 bg-blue-50/40 dark:bg-slate-800/40 text-center">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.noWeightRecords}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.noWeightRecordsSub}</p>
      </div>
    );
  }

  const W = 680;
  const H = height;
  const PAD_L = 54;
  const PAD_R = 24;
  const PAD_T = 24;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const unitLabel = units === 'imperial' ? 'lbs' : 'kg';
  const values = sorted.map((r) => (units === 'imperial' ? kgToLbs(r.weightKg) : r.weightKg));
  const targetVal =
    targetWeightKg !== null
      ? units === 'imperial'
        ? kgToLbs(targetWeightKg)
        : targetWeightKg
      : null;

  const allY = targetVal !== null ? [...values, targetVal] : values;
  const minVal = Math.floor(Math.min(...allY) - 1);
  const maxVal = Math.ceil(Math.max(...allY) + 1);
  const span = Math.max(2, maxVal - minVal);

  const getX = (idx: number) =>
    sorted.length === 1 ? PAD_L + plotW / 2 : PAD_L + (idx / (sorted.length - 1)) * plotW;
  const getY = (val: number) => PAD_T + plotH - ((val - minVal) / span) * plotH;

  const pathD = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`)
    .join(' ');

  const areaD =
    values.length > 1
      ? `${pathD} L ${getX(values.length - 1).toFixed(1)} ${(PAD_T + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(PAD_T + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => minVal + r * span);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : sorted.length - 1;
  const activeRecord = sorted[activeIdx];
  const activeVal = values[activeIdx];

  return (
    <figure className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300">
        <span className="font-medium tabular-nums">
          {formatDisplayDate(activeRecord.date)} · {activeVal.toFixed(1)} {unitLabel}
        </span>
        {targetVal !== null && (
          <span className="text-purple-800 dark:text-purple-300 font-medium tabular-nums">
            {t.targetWeight}: {targetVal.toFixed(1)} {unitLabel}
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={t.chartSummaryWeight}
        >
          {/* Horizontal gridlines */}
          {yTicks.map((tv, i) => {
            const yPos = getY(tv);
            return (
              <g key={i}>
                <line
                  x1={PAD_L}
                  y1={yPos}
                  x2={W - PAD_R}
                  y2={yPos}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={PAD_L - 8}
                  y={yPos + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px]"
                >
                  {tv.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Target reference line */}
          {targetVal !== null && (
            <line
              x1={PAD_L}
              y1={getY(targetVal)}
              x2={W - PAD_R}
              y2={getY(targetVal)}
              stroke="#8B5CF6"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
          )}

          {/* Area tint */}
          {areaD && <path d={areaD} fill="#93C5FD" fillOpacity="0.22" />}

          {/* Line */}
          {values.length > 1 && (
            <path
              d={pathD}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points */}
          {values.map((v, idx) => {
            const cx = getX(idx);
            const cy = getY(v);
            const isLast = idx === values.length - 1;
            const isHover = idx === hoveredIdx;
            return (
              <g
                key={sorted[idx].id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                tabIndex={0}
                role="button"
                aria-label={`${formatDisplayDate(sorted[idx].date)}: ${v.toFixed(1)} ${unitLabel}`}
                className="cursor-pointer outline-none"
              >
                <circle cx={cx} cy={cy} r="12" fill="transparent" />
                <rect
                  x={cx - (isHover || isLast ? 4.5 : 3.5)}
                  y={cy - (isHover || isLast ? 4.5 : 3.5)}
                  width={isHover || isLast ? 9 : 7}
                  height={isHover || isLast ? 9 : 7}
                  fill={isHover || isLast ? '#7C3AED' : '#FFFFFF'}
                  stroke="#1D4ED8"
                  strokeWidth="2"
                />
                {/* Tiny bunny-ear decoration on the latest data point */}
                {isLast && (
                  <g transform={`translate(${cx}, ${cy - 14})`}>
                    <ellipse cx="-3" cy="-2" rx="1.6" ry="4" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="1" />
                    <ellipse cx="3" cy="-2" rx="1.6" ry="4" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="1" />
                    <circle cx="0" cy="3" r="4" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="1" />
                  </g>
                )}
              </g>
            );
          })}

          {/* X-axis labels (first, middle, last) */}
          {sorted.length > 0 && (
            <>
              <text
                x={getX(0)}
                y={H - 8}
                textAnchor="start"
                className="fill-slate-500 dark:fill-slate-400 text-[11px]"
              >
                {formatShortDayMonth(sorted[0].date)}
              </text>
              {sorted.length > 2 && (
                <text
                  x={getX(Math.floor(sorted.length / 2))}
                  y={H - 8}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px]"
                >
                  {formatShortDayMonth(sorted[Math.floor(sorted.length / 2)].date)}
                </text>
              )}
              {sorted.length > 1 && (
                <text
                  x={getX(sorted.length - 1)}
                  y={H - 8}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px]"
                >
                  {formatShortDayMonth(sorted[sorted.length - 1].date)}
                </text>
              )}
            </>
          )}
        </svg>
      </div>
      <figcaption className="sr-only">
        {t.chartSummaryWeight} Latest: {values[values.length - 1].toFixed(1)} {unitLabel} on{' '}
        {formatDisplayDate(sorted[sorted.length - 1].date)}.
      </figcaption>
    </figure>
  );
};

interface DailyCalorieBar {
  date: string;
  calories: number;
}

interface CalorieSummaryChartProps {
  days: DailyCalorieBar[];
  goal: number;
  t: TranslationDict;
  height?: number;
}

export const CalorieSummaryChart: React.FC<CalorieSummaryChartProps> = ({
  days,
  goal,
  t,
  height = 220,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (days.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-blue-200 dark:border-slate-700 bg-blue-50/40 dark:bg-slate-800/40 text-center">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.noDataForMonth}</p>
      </div>
    );
  }

  const W = 680;
  const H = height;
  const PAD_L = 56;
  const PAD_R = 20;
  const PAD_T = 20;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const maxCal = Math.max(goal * 1.15, ...days.map((d) => d.calories), 500);
  const barGap = Math.max(2, Math.min(8, plotW / (days.length * 4)));
  const barW = Math.max(6, (plotW - barGap * (days.length - 1)) / days.length);

  const getY = (cal: number) => PAD_T + plotH - (cal / maxCal) * plotH;
  const goalY = getY(goal);

  const active = hoveredIdx !== null ? days[hoveredIdx] : days[days.length - 1];

  return (
    <figure className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300">
        <span className="font-medium tabular-nums">
          {formatDisplayDate(active.date)} · {formatCalories(active.calories)} {t.kcalUnit}
        </span>
        <span className="text-purple-800 dark:text-purple-300 font-medium tabular-nums">
          {t.dailyCalorieGoal}: {formatCalories(goal)} {t.kcalUnit}
        </span>
      </div>

      <div className="w-full overflow-hidden border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={t.chartSummaryCalories}
        >
          {[0, 0.5, 1].map((r, i) => {
            const val = maxCal * r;
            const yPos = getY(val);
            return (
              <g key={i}>
                <line
                  x1={PAD_L}
                  y1={yPos}
                  x2={W - PAD_R}
                  y2={yPos}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={PAD_L - 8}
                  y={yPos + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px]"
                >
                  {Math.round(val)}
                </text>
              </g>
            );
          })}

          {days.map((d, idx) => {
            const x = PAD_L + idx * (barW + barGap);
            const y = getY(d.calories);
            const barH = Math.max(2, PAD_T + plotH - y);
            const over = d.calories > goal;
            const isHover = hoveredIdx === idx;
            return (
              <g
                key={d.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                tabIndex={0}
                role="button"
                aria-label={`${formatDisplayDate(d.date)}: ${Math.round(d.calories)} ${t.kcalUnit}`}
                className="cursor-pointer outline-none"
              >
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  fill={over ? (isHover ? '#7C3AED' : '#C4B5FD') : isHover ? '#2563EB' : '#93C5FD'}
                  stroke={over ? '#6D28D9' : '#3B82F6'}
                  strokeWidth="1"
                />
                {(days.length <= 12 || idx === 0 || idx === days.length - 1 || idx % 5 === 0) && (
                  <text
                    x={x + barW / 2}
                    y={H - 10}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                  >
                    {d.date.slice(8, 10)}
                  </text>
                )}
              </g>
            );
          })}

          <line
            x1={PAD_L}
            y1={goalY}
            x2={W - PAD_R}
            y2={goalY}
            stroke="#7C3AED"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
        </svg>
      </div>
      <figcaption className="sr-only">{t.chartSummaryCalories}</figcaption>
    </figure>
  );
};
