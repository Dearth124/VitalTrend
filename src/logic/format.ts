import { localeTag, t } from '../i18n';
import type { GlucoseContext } from '../types';
import { formatGlucose } from './units';

// Turning dates and readings into friendly words, in the user's language.

/** "before eating" / "2 hours after a meal" in the current language. */
export function contextLabel(context: GlucoseContext): string {
  return context === 'fasting' ? t().reading.fasting : t().reading.afterMeal;
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "Today", "Yesterday" (translated), or null for older days. */
export function dayLabel(d: Date, now: Date = new Date()): string | null {
  if (sameDay(d, now)) return t().reading.today;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return t().reading.yesterday;
  return null;
}

export function formatDate(d: Date, now: Date = new Date()): string {
  return d.toLocaleDateString(localeTag(), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

export function formatTime(d: Date): string {
  return d.toLocaleTimeString(localeTag(), { hour: 'numeric', minute: '2-digit' });
}

/** "Today at 8:15 AM", "Yesterday at 7:02 PM", "Mon, Nov 24 at 9:00 AM". */
export function formatWhen(d: Date, now: Date = new Date()): string {
  return t().reading.at(dayLabel(d, now) ?? formatDate(d, now), formatTime(d));
}

/** "Good morning" before noon, "Good afternoon" until 5 PM, then "Good evening". */
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  const g = t().greeting;
  if (h < 12) return g.morning;
  if (h < 17) return g.afternoon;
  return g.evening;
}

/** "Blood sugar 105 (before eating) · Blood pressure 128/82" (sugar shown in the user's unit). */
export function describeReading(r: {
  glucose: number | null;
  glucoseContext: GlucoseContext | null;
  systolic: number | null;
  diastolic: number | null;
}): string {
  const s = t().reading;
  const parts: string[] = [];
  if (r.glucose !== null) {
    const value = formatGlucose(r.glucose);
    parts.push(r.glucoseContext ? s.sugarPart(value, contextLabel(r.glucoseContext)) : s.sugarPartNoContext(value));
  }
  if (r.systolic !== null && r.diastolic !== null) parts.push(s.bpPart(r.systolic, r.diastolic));
  return parts.join(' · ');
}
