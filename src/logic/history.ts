import { bpCategoryLabel, glucoseCategoryLabel } from '../content/riskText';
import { compareNewestFirst } from '../db/mapping';
import type { Reading } from '../types';
import { bpStatus, classifyBp, classifyGlucose, glucoseStatus, type Status } from './classify';
import { dayLabel, formatDate } from './format';

export interface DaySection {
  /** e.g. "2026-6-15" (local date), used as a list key. */
  key: string;
  /** "Today", "Yesterday" or "Mon, Jun 8" (in the user's language). */
  title: string;
  data: Reading[];
}

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Groups readings by the day they were taken. Newest day first, newest reading first. */
export function groupByDay(readings: Reading[], now: Date = new Date()): DaySection[] {
  const sections: DaySection[] = [];
  const byKey = new Map<string, DaySection>();
  for (const r of [...readings].sort(compareNewestFirst)) {
    const d = new Date(r.takenAt);
    const key = localDayKey(d);
    let section = byKey.get(key);
    if (!section) {
      section = { key, title: dayLabel(d, now) ?? formatDate(d, now), data: [] };
      byKey.set(key, section);
      sections.push(section);
    }
    section.data.push(r);
  }
  return sections;
}

export interface PartStatus {
  status: Status;
  /** e.g. "A little high". */
  label: string;
}

/** Status of each part of one reading (for badges in the list). */
export function readingStatuses(r: Reading): { glucose: PartStatus | null; bp: PartStatus | null } {
  let glucose: PartStatus | null = null;
  if (r.glucose !== null && r.glucoseContext !== null) {
    const cat = classifyGlucose(r.glucose, r.glucoseContext);
    glucose = { status: glucoseStatus(cat), label: glucoseCategoryLabel(cat) };
  }
  let bp: PartStatus | null = null;
  if (r.systolic !== null && r.diastolic !== null) {
    const cat = classifyBp(r.systolic, r.diastolic);
    bp = { status: bpStatus(cat), label: bpCategoryLabel(cat) };
  }
  return { glucose, bp };
}
