import { jsPDF } from 'jspdf';
import { getExerciseLabel, getT } from '../i18n/translations';
import { MomoStoreState } from '../types/momo';
import {
  calculateBMI,
  calculateWeightProgressPercent,
  formatBodyFat,
  formatCalories,
  formatDisplayDate,
  formatDuration,
  formatHeight,
  formatMonthYearDisplay,
  formatWeight,
  getBmiCategory,
  getTodayLocalISO,
  kgToLbs,
} from './calculations';

// Renders high-DPI report pages on HTML5 Canvas so English, Simplified Chinese,
// and Traditional Chinese render natively via the browser font engine, then
// embeds them into a local multi-page PDF using jsPDF.
export async function generateMonthlyPdfReport(
  state: MomoStoreState,
  monthStr: string
): Promise<void> {
  const lang = state.settings.language;
  const units = state.settings.unitSystem;
  const t = getT(lang);

  const monthWeights = state.weights
    .filter((w) => w.date.startsWith(monthStr))
    .sort((a, b) => a.date.localeCompare(b.date));
  const monthBodyFats = state.bodyFats
    .filter((b) => b.date.startsWith(monthStr))
    .sort((a, b) => a.date.localeCompare(b.date));
  const monthFoods = state.foods
    .filter((f) => f.date.startsWith(monthStr))
    .sort((a, b) => a.date.localeCompare(b.date));
  const monthExercises = state.exercises
    .filter((e) => e.date.startsWith(monthStr))
    .sort((a, b) => a.date.localeCompare(b.date));

  const dailyCaloriesMap = new Map<string, number>();
  for (const f of monthFoods) {
    dailyCaloriesMap.set(f.date, (dailyCaloriesMap.get(f.date) || 0) + f.calories);
  }
  const dailyCalorieRows = Array.from(dailyCaloriesMap.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );
  const totalIntake = monthFoods.reduce((acc, f) => acc + f.calories, 0);
  const avgIntake = dailyCalorieRows.length > 0 ? totalIntake / dailyCalorieRows.length : 0;
  const totalBurned = monthExercises.reduce((acc, e) => acc + e.caloriesBurned, 0);

  const curBMI = calculateBMI(state.profile.currentWeightKg, state.profile.heightCm);
  const bmiCatKey = getBmiCategory(curBMI);
  const bmiCatLabel =
    bmiCatKey === 'underweight'
      ? t.bmiUnderweight
      : bmiCatKey === 'normal'
      ? t.bmiNormal
      : bmiCatKey === 'overweight'
      ? t.bmiOverweight
      : bmiCatKey === 'obese'
      ? t.bmiObese
      : t.notSet;

  // A4 Canvas at 2x DPI (1240 x 1754 px)
  const W = 1240;
  const H = 1754;
  const MARGIN = 72;
  const CONTENT_W = W - MARGIN * 2;
  const FONT = "'Roboto', 'Noto Sans SC', 'Noto Sans TC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  const pages: HTMLCanvasElement[] = [];

  function newPage(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; y: number } {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    // Top pastel blue header stripe
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(0, 0, W, 18);
    // Footer
    ctx.fillStyle = '#64748B';
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`${t.appName} · ${t.wellnessDisclaimer}`, MARGIN, H - 36);
    ctx.textAlign = 'right';
    ctx.fillText(`Page ${pages.length + 1}`, W - MARGIN, H - 36);
    ctx.textAlign = 'left';

    pages.push(canvas);
    return { canvas, ctx, y: 74 };
  }

  let page = newPage();
  let { ctx, y } = page;

  const ensureSpace = (needed: number) => {
    if (y + needed > H - 80) {
      page = newPage();
      ctx = page.ctx;
      y = page.y;
    }
  };

  // Title banner
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(MARGIN, y, CONTENT_W, 118);
  ctx.strokeStyle = '#93C5FD';
  ctx.lineWidth = 2;
  ctx.strokeRect(MARGIN, y, CONTENT_W, 118);

  ctx.fillStyle = '#1E3A8A';
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText(t.pdfReportTitle, MARGIN + 24, y + 50);

  ctx.fillStyle = '#334155';
  ctx.font = `24px ${FONT}`;
  const monthLabel = formatMonthYearDisplay(monthStr, lang);
  ctx.fillText(
    `${monthLabel}   ·   ${t.pdfGeneratedOn}: ${formatDisplayDate(getTodayLocalISO())}`,
    MARGIN + 24,
    y + 90
  );
  y += 148;

  // Profile & Monthly Summary Box
  ctx.fillStyle = '#0F172A';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(t.pdfProfileSummary, MARGIN, y);
  y += 18;

  const summaryItems: [string, string][] = [
    [t.currentWeight, formatWeight(state.profile.currentWeightKg, units)],
    [t.targetWeight, formatWeight(state.profile.targetWeightKg, units)],
    [t.heightLabel, formatHeight(state.profile.heightCm, units)],
    [t.bmiTitle, curBMI !== null ? `${curBMI.toFixed(1)} (${bmiCatLabel})` : t.notSet],
    [t.bodyFat, formatBodyFat(state.profile.bodyFatPct)],
    [t.dailyCalorieGoal, `${formatCalories(state.profile.dailyCalorieGoal)} ${t.kcalUnit}`],
    [t.totalMonthlyIntake, `${formatCalories(totalIntake)} ${t.kcalUnit}`],
    [t.dailyAverageIntake, `${formatCalories(avgIntake)} ${t.kcalUnit}`],
    [t.totalBurned, `${formatCalories(totalBurned)} ${t.kcalUnit}`],
  ];

  const boxCols = 3;
  const cellW = CONTENT_W / boxCols;
  const cellH = 74;
  const rowsCount = Math.ceil(summaryItems.length / boxCols);
  for (let i = 0; i < summaryItems.length; i++) {
    const col = i % boxCols;
    const row = Math.floor(i / boxCols);
    const bx = MARGIN + col * cellW;
    const by = y + row * cellH;
    ctx.fillStyle = row % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    ctx.fillRect(bx, by, cellW, cellH);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, cellW, cellH);
    ctx.fillStyle = '#475569';
    ctx.font = `18px ${FONT}`;
    ctx.fillText(summaryItems[i][0], bx + 14, by + 26);
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText(summaryItems[i][1], bx + 14, by + 56);
  }
  y += rowsCount * cellH + 34;

  // Weight Progress Line Chart if >= 1 point
  if (monthWeights.length > 0) {
    ensureSpace(270);
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(`${t.weightProgress} (${monthLabel})`, MARGIN, y);
    y += 16;

    const chartH = 200;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(MARGIN, y, CONTENT_W, chartH);
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(MARGIN, y, CONTENT_W, chartH);

    const vals = monthWeights.map((w) =>
      units === 'imperial' ? kgToLbs(w.weightKg) : w.weightKg
    );
    const targetDisplay =
      state.profile.targetWeightKg !== null
        ? units === 'imperial'
          ? kgToLbs(state.profile.targetWeightKg)
          : state.profile.targetWeightKg
        : null;
    const allVals = targetDisplay !== null ? [...vals, targetDisplay] : vals;
    const minV = Math.min(...allVals) - 1;
    const maxV = Math.max(...allVals) + 1;
    const span = Math.max(1, maxV - minV);

    const padX = 64;
    const padY = 28;
    const plotW = CONTENT_W - padX * 2;
    const plotH = chartH - padY * 2;

    if (targetDisplay !== null) {
      const ty = y + padY + plotH - ((targetDisplay - minV) / span) * plotH;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#8B5CF6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(MARGIN + padX, ty);
      ctx.lineTo(MARGIN + padX + plotW, ty);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#6D28D9';
      ctx.font = `16px ${FONT}`;
      ctx.fillText(`${t.targetWeight}: ${targetDisplay.toFixed(1)}`, MARGIN + padX + 6, ty - 6);
    }

    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 3;
    ctx.beginPath();
    monthWeights.forEach((w, idx) => {
      const val = vals[idx];
      const px =
        monthWeights.length === 1
          ? MARGIN + padX + plotW / 2
          : MARGIN + padX + (idx / (monthWeights.length - 1)) * plotW;
      const py = y + padY + plotH - ((val - minV) / span) * plotH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    monthWeights.forEach((w, idx) => {
      const val = vals[idx];
      const px =
        monthWeights.length === 1
          ? MARGIN + padX + plotW / 2
          : MARGIN + padX + (idx / (monthWeights.length - 1)) * plotW;
      const py = y + padY + plotH - ((val - minV) / span) * plotH;
      ctx.fillStyle = '#7C3AED';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      if (idx === 0 || idx === monthWeights.length - 1 || monthWeights.length <= 8) {
        ctx.fillStyle = '#1E293B';
        ctx.font = `15px ${FONT}`;
        ctx.fillText(val.toFixed(1), px - 14, py - 10);
      }
    });

    y += chartH + 34;
  }

  const drawTable = (title: string, headers: string[], rows: string[][], colWidths: number[]) => {
    ensureSpace(120);
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(title, MARGIN, y);
    y += 14;

    if (rows.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = `20px ${FONT}`;
      ctx.fillText(t.noDataForMonth, MARGIN, y + 26);
      y += 56;
      return;
    }

    const rowH = 42;
    const drawHeader = () => {
      ctx.fillStyle = '#DBEAFE';
      ctx.fillRect(MARGIN, y, CONTENT_W, rowH);
      ctx.strokeStyle = '#93C5FD';
      ctx.strokeRect(MARGIN, y, CONTENT_W, rowH);
      ctx.fillStyle = '#1E3A8A';
      ctx.font = `bold 19px ${FONT}`;
      let cx = MARGIN + 12;
      headers.forEach((h, i) => {
        ctx.fillText(h, cx, y + 27);
        cx += colWidths[i];
      });
      y += rowH;
    };

    drawHeader();

    rows.forEach((r, idx) => {
      if (y + rowH > H - 70) {
        page = newPage();
        ctx = page.ctx;
        y = page.y;
        drawHeader();
      }
      ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      ctx.fillRect(MARGIN, y, CONTENT_W, rowH);
      ctx.strokeStyle = '#E2E8F0';
      ctx.strokeRect(MARGIN, y, CONTENT_W, rowH);
      ctx.fillStyle = '#0F172A';
      ctx.font = `18px ${FONT}`;
      let cx = MARGIN + 12;
      r.forEach((cell, i) => {
        const clipped = cell.length > 36 ? cell.slice(0, 35) + '…' : cell;
        ctx.fillText(clipped, cx, y + 27);
        cx += colWidths[i];
      });
      y += rowH;
    });
    y += 30;
  };

  const progressPct = calculateWeightProgressPercent(
    state.weights,
    state.profile.currentWeightKg,
    state.profile.targetWeightKg
  );
  if (progressPct !== null) {
    ensureSpace(40);
    ctx.fillStyle = '#475569';
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`${t.progressToGoal}: ${progressPct}%`, MARGIN, y);
    y += 34;
  }

  // Weight Table
  drawTable(
    t.pdfWeightSection,
    [t.dateLabel, t.weightLabel, t.bmiTitle, t.bodyFatPctLabel, t.noteLabel],
    monthWeights.map((w) => [
      formatDisplayDate(w.date),
      formatWeight(w.weightKg, units),
      w.bmi ? w.bmi.toFixed(1) : '—',
      w.bodyFatPct !== null && w.bodyFatPct !== undefined ? `${w.bodyFatPct.toFixed(1)}%` : '—',
      w.note || '',
    ]),
    [190, 180, 130, 170, CONTENT_W - 670]
  );

  // Body Fat Table
  drawTable(
    t.pdfBmiBodyFatSection,
    [t.dateLabel, t.bodyFatPctLabel, t.noteLabel],
    monthBodyFats.map((b) => [
      formatDisplayDate(b.date),
      `${b.bodyFatPct.toFixed(1)}%`,
      b.note || '',
    ]),
    [220, 220, CONTENT_W - 440]
  );

  // Daily Calorie Table
  drawTable(
    t.pdfFoodSummarySection,
    [t.dateLabel, t.caloriesConsumed, t.dailyCalorieGoal, t.caloriesRemaining],
    dailyCalorieRows.map(([date, kcal]) => {
      const diff = state.profile.dailyCalorieGoal - kcal;
      const diffText =
        diff >= 0
          ? `${formatCalories(diff)} ${t.kcalUnit} (${t.caloriesRemaining})`
          : `${formatCalories(Math.abs(diff))} ${t.kcalUnit} (${t.caloriesOver})`;
      return [
        formatDisplayDate(date),
        `${formatCalories(kcal)} ${t.kcalUnit}`,
        `${formatCalories(state.profile.dailyCalorieGoal)} ${t.kcalUnit}`,
        diffText,
      ];
    }),
    [200, 220, 220, CONTENT_W - 640]
  );

  // Exercise Table
  drawTable(
    t.pdfExerciseSection,
    [t.dateLabel, t.exerciseType, t.totalDuration, t.caloriesBurned],
    monthExercises.map((ex) => [
      formatDisplayDate(ex.date),
      ex.customName || getExerciseLabel(ex.type, t),
      formatDuration(ex.durationMinutes, lang),
      `${formatCalories(ex.caloriesBurned)} ${t.kcalUnit} (${ex.isEstimated ? t.estimatedBadge : t.manualBadge})`,
    ]),
    [190, 270, 220, CONTENT_W - 680]
  );

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  pages.forEach((canvasEl, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvasEl.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH);
  });

  pdf.save(`momo-weight-report-${monthStr}.pdf`);
}
