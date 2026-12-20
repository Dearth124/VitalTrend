import { BP, GLUCOSE } from '../config/thresholds';
import { bpCategoryLabel, glucoseCategoryLabel, statusLabel } from '../content/riskText';
import { compareNewestFirst } from '../db/mapping';
import { getLanguage, t } from '../i18n';
import {
  bpSeries,
  bpStats,
  glucoseSeries,
  glucoseStats,
  niceMax,
  periodStart,
  shortDate,
  readingsInPeriod,
  type ChartPoint,
  type Stats,
} from '../logic/charts';
import { classifyBp, classifyGlucose } from '../logic/classify';
import { contextLabel, formatDate, formatTime } from '../logic/format';
import { readingStatuses } from '../logic/history';
import { profileSummary } from '../logic/profile';
import { formatGlucose, glucoseToDisplay, glucoseUnitLabel } from '../logic/units';
import type { GlucoseContext, Profile, Reading } from '../types';

// ---------------------------------------------------------------------------
// The "Share with my doctor" report, written as a web page (HTML) that the
// phone turns into a PDF. Page 1: summary + charts. Then: every reading.
// Written in the user's language and blood sugar unit.
// Pure functions only, so it can be tested without a phone.
// ---------------------------------------------------------------------------

export type ReportPeriod = 30 | 90;

/** Makes text safe to put inside HTML. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- simple SVG line chart (prints well, even in black and white) ----------

export interface SvgSeries {
  name: string;
  color: string;
  /** Dashed line, so two lines can be told apart on a black-and-white printout. */
  dashed?: boolean;
  points: ChartPoint[];
}

export function svgLineChart(opts: {
  series: SvgSeries[];
  references?: number[];
  start: Date;
  end: Date;
  width?: number;
  height?: number;
}): string {
  const { series, references = [], start, end } = opts;
  const W = opts.width ?? 520;
  const H = opts.height ?? 170;
  const L = 40;
  const R = 12;
  const T = 10;
  const B = 24;
  const values = series.flatMap((s) => s.points.map((p) => p.value));
  if (values.length === 0) return '';

  const max = niceMax([...values, ...references]);
  const span = Math.max(1, end.getTime() - start.getTime());
  const x = (d: Date) => L + ((d.getTime() + 12 * 3600 * 1000 - start.getTime()) / span) * (W - L - R);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const f = (n: number) => n.toFixed(1);

  const parts: string[] = [];
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    parts.push(
      `<line x1="${L}" y1="${f(y(v))}" x2="${W - R}" y2="${f(y(v))}" stroke="#DDD" stroke-width="1"/>`,
      `<text x="${L - 6}" y="${f(y(v) + 4)}" font-size="10" text-anchor="end" fill="#333">${Math.round(v * 10) / 10}</text>`,
    );
  }
  for (const ref of references) {
    parts.push(
      `<line x1="${L}" y1="${f(y(ref))}" x2="${W - R}" y2="${f(y(ref))}" stroke="#555" stroke-width="1.5" stroke-dasharray="4 4"/>`,
    );
  }
  for (const s of series) {
    if (s.points.length === 0) continue;
    const pts = s.points.map((p) => `${f(x(p.date))},${f(y(p.value))}`).join(' ');
    const dash = s.dashed ? ' stroke-dasharray="7 4"' : '';
    parts.push(`<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.5"${dash}/>`);
    for (const p of s.points) {
      parts.push(`<circle cx="${f(x(p.date))}" cy="${f(y(p.value))}" r="3" fill="${s.color}"/>`);
    }
  }
  parts.push(
    `<text x="${L}" y="${H - 6}" font-size="10" fill="#333">${shortDate(start)}</text>`,
    `<text x="${W - R}" y="${H - 6}" font-size="10" text-anchor="end" fill="#333">${shortDate(end)}</text>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`;
}

// --- the report --------------------------------------------------------------

/** mg/dL chart points → points in the user's unit. */
const toDisplay = (points: ChartPoint[]) => points.map((p) => ({ ...p, value: glucoseToDisplay(p.value) }));

function glucoseRow(label: string, context: GlucoseContext, s: Stats | null): string {
  const r = t().report;
  if (!s) return `<tr><td>${escapeHtml(label)}</td><td colspan="3">${escapeHtml(r.noReadings)}</td></tr>`;
  const cat = glucoseCategoryLabel(classifyGlucose(s.average, context));
  return (
    `<tr><td>${escapeHtml(label)}</td><td><b>${formatGlucose(s.average)}</b> ${glucoseUnitLabel()} (${escapeHtml(cat)})</td>` +
    `<td>${s.count}</td><td>${formatGlucose(s.min)}–${formatGlucose(s.max)}</td></tr>`
  );
}

function bpRow(s: { systolic: Stats; diastolic: Stats } | null): string {
  const r = t().report;
  if (!s) return `<tr><td>${escapeHtml(r.bp)}</td><td colspan="3">${escapeHtml(r.noReadings)}</td></tr>`;
  const cat = bpCategoryLabel(classifyBp(s.systolic.average, s.diastolic.average));
  return (
    `<tr><td>${escapeHtml(r.bp)}</td><td><b>${s.systolic.average}/${s.diastolic.average}</b> mmHg (${escapeHtml(cat)})</td>` +
    `<td>${s.systolic.count}</td><td>${s.systolic.min}–${s.systolic.max} / ${s.diastolic.min}–${s.diastolic.max}</td></tr>`
  );
}

function readingRow(r: Reading, now: Date): string {
  const rep = t().report;
  const d = new Date(r.takenAt);
  const s = readingStatuses(r);
  const status = [
    s.glucose ? rep.statusSugar(statusLabel(s.glucose.status).word) : '',
    s.bp ? rep.statusBp(statusLabel(s.bp.status).word) : '',
  ]
    .filter(Boolean)
    .join('; ');
  const cells = [
    formatDate(d, now),
    formatTime(d),
    r.glucose !== null ? formatGlucose(r.glucose) : '',
    r.glucoseContext ? contextLabel(r.glucoseContext) : '',
    r.systolic !== null && r.diastolic !== null ? `${r.systolic}/${r.diastolic}` : '',
    status,
  ];
  return `<tr>${cells.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`;
}

function chartBlock(title: string, svg: string, legend: string): string {
  if (!svg) return '';
  return `<div class="chart"><h3>${escapeHtml(title)}</h3>${svg}<p class="legend">${escapeHtml(legend)}</p></div>`;
}

export function buildReportHtml(
  readings: Reading[],
  profile: Profile,
  period: ReportPeriod,
  now: Date = new Date(),
): string {
  const r = t().report;
  const unit = glucoseUnitLabel();
  const start = periodStart(period, now);
  const inPeriod = readingsInPeriod(readings, period, now).sort(compareNewestFirst);
  const fasting = glucoseStats(readings, 'fasting', period, now);
  const afterMeal = glucoseStats(readings, 'afterMeal', period, now);
  const bp = bpStats(readings, period, now);
  const bpLines = bpSeries(readings, period, now);

  const charts = [
    chartBlock(
      r.fastingChart(unit),
      svgLineChart({
        series: [{ name: 'fasting', color: '#0B4F9C', points: toDisplay(glucoseSeries(readings, 'fasting', period, now)) }],
        references: [glucoseToDisplay(GLUCOSE.fasting.normalBelow)],
        start,
        end: now,
      }),
      r.legendSugar(formatGlucose(GLUCOSE.fasting.normalBelow)),
    ),
    chartBlock(
      r.afterMealChart(unit),
      svgLineChart({
        series: [{ name: 'afterMeal', color: '#0B4F9C', points: toDisplay(glucoseSeries(readings, 'afterMeal', period, now)) }],
        references: [glucoseToDisplay(GLUCOSE.afterMeal.normalBelow)],
        start,
        end: now,
      }),
      r.legendSugar(formatGlucose(GLUCOSE.afterMeal.normalBelow)),
    ),
    chartBlock(
      r.bpChart,
      svgLineChart({
        series: [
          { name: 'systolic', color: '#0B4F9C', points: bpLines.systolic },
          { name: 'diastolic', color: '#A84300', dashed: true, points: bpLines.diastolic },
        ],
        references: [BP.elevated.systolicAtOrAbove, BP.stage1.diastolicAtOrAbove],
        start,
        end: now,
      }),
      r.legendBp(BP.elevated.systolicAtOrAbove, BP.stage1.diastolicAtOrAbove),
    ),
  ].join('');

  const rows = inPeriod.map((x) => readingRow(x, now)).join('');
  const lang = getLanguage() === 'zh' ? 'zh-Hans' : getLanguage();
  const sub = r.sub(formatDate(start, now), formatDate(now, now), period, inPeriod.length, formatDate(now, now));

  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  @page { margin: 0.5in; }
  body { font-family: -apple-system, Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans SC", Helvetica, Arial, sans-serif; font-size: 11pt; color: #111; }
  h1 { font-size: 20pt; margin: 0 0 4px; }
  h2 { font-size: 14pt; margin: 18px 0 6px; border-bottom: 1px solid #999; padding-bottom: 2px; }
  h3 { font-size: 11pt; margin: 10px 0 4px; }
  .sub, .legend, .note { color: #333; font-size: 9.5pt; margin: 2px 0; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #999; padding: 4px 6px; text-align: left; vertical-align: top; }
  th { background: #EEE; }
  .profile { columns: 2; margin: 0; padding-left: 18px; }
  .chart { break-inside: avoid; page-break-inside: avoid; }
  .readings { page-break-before: always; break-before: page; font-size: 10pt; }
  .disclaimer { margin-top: 16px; font-size: 9pt; color: #333; border-top: 1px solid #999; padding-top: 6px; }
</style></head>
<body>
  <h1>${escapeHtml(r.title)}</h1>
  <p class="sub">${escapeHtml(sub)}</p>

  <h2>${escapeHtml(r.summary)}</h2>
  <table>
    <tr><th></th><th>${escapeHtml(r.avgCategory)}</th><th>${escapeHtml(r.readings)}</th><th>${escapeHtml(r.range)}</th></tr>
    ${glucoseRow(r.sugarFasting, 'fasting', fasting)}
    ${glucoseRow(r.sugarAfterMeal, 'afterMeal', afterMeal)}
    ${bpRow(bp)}
  </table>
  <p class="note">${escapeHtml(r.note)}</p>

  <h2>${escapeHtml(r.profile)}</h2>
  <ul class="profile">${profileSummary(profile).map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>

  ${charts ? `<h2>${escapeHtml(r.charts)}</h2>${charts}` : ''}

  <div class="readings">
    <h2>${escapeHtml(r.all)}</h2>
    ${
      rows
        ? `<table><tr><th>${escapeHtml(r.colDate)}</th><th>${escapeHtml(r.colTime)}</th><th>${escapeHtml(r.colSugar(unit))}</th>` +
          `<th>${escapeHtml(r.colWhen)}</th><th>${escapeHtml(r.colBp)}</th><th>${escapeHtml(r.colStatus)}</th></tr>${rows}</table>`
        : `<p>${escapeHtml(r.none)}</p>`
    }
  </div>

  <p class="disclaimer">${escapeHtml(t().app.disclaimer)}</p>
</body></html>`;
}
