import { localeTag } from '../i18n';
import type { GlucoseContext, Reading } from '../types';

// ---------------------------------------------------------------------------
// Data for the Home screen charts. One point per day (the day's average),
// so a day with 3 readings doesn't crowd the chart.
// ---------------------------------------------------------------------------

/** Home screen choices. The helpers below accept any number of days (the PDF uses 30 or 90). */
export type Period = 7 | 30;

export interface ChartPoint {
  /** Midnight (local time) of that day. */
  date: Date;
  value: number;
  /** Short date for under the chart, e.g. "6/15". */
  label: string;
}

export interface Stats {
  count: number;
  average: number;
  min: number;
  max: number;
}

/** Short day label in the user's style: "6/14" (US), "14/6" (UK, Spain), "6/14" or "14/6" elsewhere. */
export function shortDate(d: Date): string {
  try {
    return d.toLocaleDateString(localeTag(), { month: 'numeric', day: 'numeric' });
  } catch {
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }
}

/** A round step size: 1, 2, 2.5, 4 or 5 times a power of ten. */
export function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-9)));
  const n = raw / power;
  const pick = [1, 2, 2.5, 4, 5, 10].find((s) => n <= s + 1e-9) ?? 10;
  return pick * power;
}

/** Top of a chart: 4 equal round steps (e.g. 40/80/120/160 mg/dL, or 2.5/5/7.5/10 mmol/L). */
export function niceMax(values: number[]): number {
  return niceStep((Math.max(...values) * 1.1) / 4) * 4;
}

/** Start of the period: midnight, (period − 1) days ago. "Last 7 days" includes today. */
export function periodStart(period: number, now: Date): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (period - 1));
  return d;
}

function inPeriod(r: Reading, period: number, now: Date): boolean {
  const t = new Date(r.takenAt).getTime();
  return t >= periodStart(period, now).getTime() && t <= now.getTime();
}

/** Readings inside the period (today included), newest first order is kept. */
export function readingsInPeriod(readings: Reading[], period: number, now: Date): Reading[] {
  return readings.filter((r) => inPeriod(r, period, now));
}

function values(readings: Reading[], pick: (r: Reading) => number | null, period: number, now: Date): number[] {
  return readings
    .filter((r) => inPeriod(r, period, now))
    .map(pick)
    .filter((v): v is number => v !== null);
}

export function dailyAverages(
  readings: Reading[],
  pick: (r: Reading) => number | null,
  period: number,
  now: Date,
): ChartPoint[] {
  const groups = new Map<string, { date: Date; values: number[] }>();
  for (const r of readings) {
    if (!inPeriod(r, period, now)) continue;
    const v = pick(r);
    if (v === null) continue;
    const day = new Date(r.takenAt);
    day.setHours(0, 0, 0, 0);
    const key = day.toDateString();
    const g = groups.get(key) ?? { date: day, values: [] };
    g.values.push(v);
    groups.set(key, g);
  }
  return [...groups.values()]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((g) => ({
      date: g.date,
      value: Math.round(g.values.reduce((s, v) => s + v, 0) / g.values.length),
      label: shortDate(g.date),
    }));
}

export function stats(vals: number[]): Stats | null {
  if (vals.length === 0) return null;
  return {
    count: vals.length,
    average: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
    min: Math.min(...vals),
    max: Math.max(...vals),
  };
}

const glucosePick = (context: GlucoseContext) => (r: Reading) => (r.glucoseContext === context ? r.glucose : null);
const hasBp = (r: Reading) => r.systolic !== null && r.diastolic !== null;

export function glucoseSeries(readings: Reading[], context: GlucoseContext, period: number, now: Date): ChartPoint[] {
  return dailyAverages(readings, glucosePick(context), period, now);
}

export function glucoseStats(readings: Reading[], context: GlucoseContext, period: number, now: Date): Stats | null {
  return stats(values(readings, glucosePick(context), period, now));
}

/** Top and bottom numbers come from the same readings, so the days always line up. */
export function bpSeries(readings: Reading[], period: number, now: Date) {
  const withBp = readings.filter(hasBp);
  return {
    systolic: dailyAverages(withBp, (r) => r.systolic, period, now),
    diastolic: dailyAverages(withBp, (r) => r.diastolic, period, now),
  };
}

export function bpStats(readings: Reading[], period: number, now: Date) {
  const withBp = readings.filter(hasBp);
  const systolic = stats(values(withBp, (r) => r.systolic, period, now));
  const diastolic = stats(values(withBp, (r) => r.diastolic, period, now));
  return systolic && diastolic ? { systolic, diastolic } : null;
}
