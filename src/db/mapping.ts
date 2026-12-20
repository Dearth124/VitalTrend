import type { Reading } from '../types';

// Pure helpers (no database code), so they can be tested with Jest.

/** How a reading looks inside the SQLite table (snake_case columns). */
export interface ReadingRow {
  id: number;
  taken_at: string;
  glucose: number | null;
  glucose_context: string | null;
  systolic: number | null;
  diastolic: number | null;
}

export function rowToReading(row: ReadingRow): Reading {
  const ctx = row.glucose_context === 'fasting' || row.glucose_context === 'afterMeal' ? row.glucose_context : null;
  return {
    id: row.id,
    takenAt: row.taken_at,
    glucose: row.glucose,
    glucoseContext: row.glucose === null ? null : ctx,
    systolic: row.systolic,
    diastolic: row.diastolic,
  };
}

/** Newest first, by date + time. Same time → the one saved later comes first. */
export function compareNewestFirst(a: Reading, b: Reading): number {
  const diff = Date.parse(b.takenAt) - Date.parse(a.takenAt);
  return diff !== 0 ? diff : b.id - a.id;
}
