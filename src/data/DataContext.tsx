import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as db from '../db/database';
import { EMPTY_PROFILE, type NewReading, type Profile, type Reading } from '../types';
import { generateSampleReadings } from './sampleData';

// ---------------------------------------------------------------------------
// One shared place for the app's data. Any screen can call useData() to read
// readings or save changes, and every screen updates automatically.
// ---------------------------------------------------------------------------

interface DataApi {
  /** Newest first. */
  readings: Reading[];
  profile: Profile;
  loaded: boolean;
  addReading(r: NewReading): Promise<number>;
  updateReading(id: number, r: NewReading): Promise<void>;
  /** Returns the deleted reading so it can be put back with Undo. */
  deleteReading(id: number): Promise<Reading | null>;
  restoreReading(r: Reading): Promise<void>;
  deleteAllReadings(): Promise<void>;
  addSampleReadings(): Promise<void>;
  saveProfile(p: Profile): Promise<void>;
  /** A short message to show on the next screen, e.g. "✓ Changes saved". */
  notice: string | null;
  setNotice(text: string | null): void;
}

const DataContext = createContext<DataApi | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const database = useSQLiteContext();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setReadings(await db.getAllReadings(database));
  }, [database]);

  useEffect(() => {
    (async () => {
      const [rs, p] = await Promise.all([db.getAllReadings(database), db.getSetting<Profile>(database, 'profile')]);
      setReadings(rs);
      setProfile({ ...EMPTY_PROFILE, ...p });
      setLoaded(true);
    })();
  }, [database]);

  const api = useMemo<DataApi>(
    () => ({
      readings,
      profile,
      loaded,
      async addReading(r) {
        const id = await db.insertReading(database, r);
        await refresh();
        return id;
      },
      async updateReading(id, r) {
        await db.updateReading(database, id, r);
        await refresh();
      },
      async deleteReading(id) {
        const found = readings.find((r) => r.id === id) ?? null;
        await db.deleteReading(database, id);
        await refresh();
        return found;
      },
      async restoreReading(r) {
        await db.restoreReading(database, r);
        await refresh();
      },
      async deleteAllReadings() {
        await db.deleteAllReadings(database);
        await refresh();
      },
      async addSampleReadings() {
        await db.insertManyReadings(database, generateSampleReadings());
        await refresh();
      },
      async saveProfile(p) {
        await db.setSetting(database, 'profile', p);
        setProfile(p);
      },
      notice,
      setNotice,
    }),
    [database, readings, profile, loaded, refresh, notice],
  );

  return <DataContext.Provider value={api}>{children}</DataContext.Provider>;
}

export function useData(): DataApi {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}
