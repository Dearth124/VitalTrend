import type { SQLiteDatabase } from 'expo-sqlite';
import type { NewReading, Reading } from '../types';
import { compareNewestFirst, rowToReading, type ReadingRow } from './mapping';

// ---------------------------------------------------------------------------
// The on-device database. Nothing here ever leaves the phone.
// ---------------------------------------------------------------------------

export const DATABASE_NAME = 'vitaltrend.db';

/**
 * Creates or upgrades the tables. `user_version` is a number SQLite stores
 * for us, so we know which upgrades have already run.
 */
export async function migrate(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS readings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        taken_at TEXT NOT NULL,
        glucose INTEGER,
        glucose_context TEXT CHECK (glucose_context IN ('fasting', 'afterMeal') OR glucose_context IS NULL),
        systolic INTEGER,
        diastolic INTEGER
      );
      CREATE INDEX IF NOT EXISTS idx_readings_taken_at ON readings (taken_at);
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
      PRAGMA user_version = 1;
    `);
  }
  // Future upgrades go here: if (version < 2) { ... PRAGMA user_version = 2; }
}

// --- readings --------------------------------------------------------------

const COLUMNS = 'id, taken_at, glucose, glucose_context, systolic, diastolic';

export async function getAllReadings(db: SQLiteDatabase): Promise<Reading[]> {
  const rows = await db.getAllAsync<ReadingRow>(`SELECT ${COLUMNS} FROM readings`);
  return rows.map(rowToReading).sort(compareNewestFirst);
}

export async function insertReading(db: SQLiteDatabase, r: NewReading): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO readings (taken_at, glucose, glucose_context, systolic, diastolic) VALUES (?, ?, ?, ?, ?)',
    r.takenAt,
    r.glucose,
    r.glucoseContext,
    r.systolic,
    r.diastolic,
  );
  return result.lastInsertRowId;
}

export async function updateReading(db: SQLiteDatabase, id: number, r: NewReading): Promise<void> {
  await db.runAsync(
    'UPDATE readings SET taken_at = ?, glucose = ?, glucose_context = ?, systolic = ?, diastolic = ? WHERE id = ?',
    r.takenAt,
    r.glucose,
    r.glucoseContext,
    r.systolic,
    r.diastolic,
    id,
  );
}

export async function deleteReading(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM readings WHERE id = ?', id);
}

/** Puts a deleted reading back with its old id (used by Undo). */
export async function restoreReading(db: SQLiteDatabase, r: Reading): Promise<void> {
  await db.runAsync(
    'INSERT OR REPLACE INTO readings (id, taken_at, glucose, glucose_context, systolic, diastolic) VALUES (?, ?, ?, ?, ?, ?)',
    r.id,
    r.takenAt,
    r.glucose,
    r.glucoseContext,
    r.systolic,
    r.diastolic,
  );
}

export async function insertManyReadings(db: SQLiteDatabase, readings: NewReading[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const r of readings) await insertReading(db, r);
  });
}

export async function deleteAllReadings(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM readings');
}

// --- settings (small values saved as JSON) ---------------------------------

export async function getSetting<T>(db: SQLiteDatabase, key: string): Promise<T | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  if (!row) return null;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return null;
  }
}

export async function setSetting(db: SQLiteDatabase, key: string, value: unknown): Promise<void> {
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, JSON.stringify(value));
}
