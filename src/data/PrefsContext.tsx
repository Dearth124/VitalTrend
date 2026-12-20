import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defaultUnitsFor, isCountryCode, type CountryCode } from '../config/countries';
import { getSetting, setSetting } from '../db/database';
import { deviceLocale, isLanguage, setCountry, setLanguage, t, type Language } from '../i18n';
import type { Strings } from '../i18n/en';
import { setUnits, type BodyUnits, type GlucoseUnit } from '../logic/units';

// ---------------------------------------------------------------------------
// App preferences: language, country, units, first-launch setup done?,
// in-app text size and the daily reminder. Saved in the on-phone database.
// ---------------------------------------------------------------------------

export type TextSize = 'normal' | 'large' | 'xlarge';

/** Multiplies every text size in the app. Stacks with the phone's own text-size setting. */
export const TEXT_SCALE: Record<TextSize, number> = { normal: 1, large: 1.15, xlarge: 1.3 };

export interface Reminder {
  enabled: boolean;
  hour: number; // 0–23
  minute: number;
}

interface PrefsState {
  onboarded: boolean;
  textSize: TextSize;
  reminder: Reminder;
  language: Language;
  country: CountryCode | null;
  glucoseUnit: GlucoseUnit;
  bodyUnits: BodyUnits;
}

interface PrefsApi extends PrefsState {
  setOnboarded(v: boolean): Promise<void>;
  setTextSize(v: TextSize): Promise<void>;
  setReminder(v: Reminder): Promise<void>;
  setLanguage(v: Language): Promise<void>;
  /** Also switches both units to that country's usual ones. */
  setCountry(v: CountryCode): Promise<void>;
  setGlucoseUnit(v: GlucoseUnit): Promise<void>;
  setBodyUnits(v: BodyUnits): Promise<void>;
}

const PrefsContext = createContext<PrefsApi | null>(null);

/** Keeps the translation and unit helpers in step with the saved choices. */
function applyGlobals(s: PrefsState): void {
  setLanguage(s.language);
  setCountry(s.country);
  setUnits({ glucose: s.glucoseUnit, body: s.bodyUnits });
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [state, setState] = useState<PrefsState | null>(null);

  useEffect(() => {
    (async () => {
      const keys = ['onboarded', 'textSize', 'reminder', 'language', 'country', 'glucoseUnit', 'bodyUnits'];
      const [onboarded, textSize, reminder, language, country, glucoseUnit, bodyUnits] = await Promise.all(
        keys.map((k) => getSetting<unknown>(db, k)),
      );
      // First launch: start from the phone's own language and country.
      const device = deviceLocale();
      const savedCountry = isCountryCode(country) ? country : null;
      const startCountry = savedCountry ?? device.country;
      const unitDefaults = startCountry ? defaultUnitsFor(startCountry) : defaultUnitsFor('US');
      const loaded: PrefsState = {
        onboarded: onboarded === true,
        textSize: typeof textSize === 'string' && textSize in TEXT_SCALE ? (textSize as TextSize) : 'normal',
        reminder: { enabled: false, hour: 9, minute: 0, ...(reminder as Partial<Reminder> | null) },
        language: isLanguage(language) ? language : device.language,
        country: startCountry,
        glucoseUnit: glucoseUnit === 'mgdl' || glucoseUnit === 'mmol' ? glucoseUnit : unitDefaults.glucose,
        bodyUnits: bodyUnits === 'imperial' || bodyUnits === 'metric' ? bodyUnits : unitDefaults.body,
      };
      applyGlobals(loaded);
      setState(loaded);
    })();
  }, [db]);

  const api = useMemo<PrefsApi | null>(() => {
    if (!state) return null;
    const save = async (patch: Partial<PrefsState>) => {
      const next = { ...state, ...patch };
      applyGlobals(next); // update helpers BEFORE the screens redraw
      setState(next);
      await Promise.all(Object.entries(patch).map(([k, v]) => setSetting(db, k, v)));
    };
    return {
      ...state,
      setOnboarded: (v) => save({ onboarded: v }),
      setTextSize: (v) => save({ textSize: v }),
      setReminder: (v) => save({ reminder: v }),
      setLanguage: (v) => save({ language: v }),
      setCountry: (v) => {
        const u = defaultUnitsFor(v);
        return save({ country: v, glucoseUnit: u.glucose, bodyUnits: u.body });
      },
      setGlucoseUnit: (v) => save({ glucoseUnit: v }),
      setBodyUnits: (v) => save({ bodyUnits: v }),
    };
  }, [db, state]);

  // Wait until preferences are loaded, so the first screen is the right one.
  if (!api) return null;
  return <PrefsContext.Provider value={api}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsApi {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside <PrefsProvider>');
  return ctx;
}

/**
 * The words in the user's language. Using this hook (instead of plain t())
 * makes the component redraw as soon as the language or units change.
 */
export function useT(): Strings {
  const ctx = useContext(PrefsContext);
  // Reading these ties the component to language/unit changes.
  void ctx?.language;
  void ctx?.glucoseUnit;
  void ctx?.bodyUnits;
  void ctx?.country;
  return t();
}

/** 1, 1.15 or 1.3. Safe to call anywhere (returns 1 outside the provider). */
export function useTextScale(): number {
  const ctx = useContext(PrefsContext);
  return ctx ? TEXT_SCALE[ctx.textSize] : 1;
}
