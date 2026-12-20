// ---------------------------------------------------------------------------
// Units of measurement.
// The app ALWAYS stores blood sugar in mg/dL and height/weight in inches/pounds.
// Converting happens only when showing numbers or reading what the user typed,
// so changing units never changes saved data.
// Blood pressure is mmHg everywhere in the world, so it never changes.
// ---------------------------------------------------------------------------

export type GlucoseUnit = 'mgdl' | 'mmol';
export type BodyUnits = 'imperial' | 'metric';

/** 1 mmol/L of glucose = 18 mg/dL (the standard clinical conversion). */
export const MGDL_PER_MMOL = 18;
export const CM_PER_INCH = 2.54;
export const LB_PER_KG = 2.20462;

let current: { glucose: GlucoseUnit; body: BodyUnits } = { glucose: 'mgdl', body: 'imperial' };

/** Called by the preferences when the user picks units. */
export function setUnits(u: Partial<typeof current>): void {
  current = { ...current, ...u };
}

export function getUnits(): { glucose: GlucoseUnit; body: BodyUnits } {
  return current;
}

// --- blood sugar -------------------------------------------------------------

/** mg/dL → the number to show: whole mg/dL, or mmol/L with 1 decimal. */
export function glucoseToDisplay(mgdl: number, unit: GlucoseUnit = current.glucose): number {
  return unit === 'mmol' ? Math.round((mgdl / MGDL_PER_MMOL) * 10) / 10 : Math.round(mgdl);
}

/** mg/dL → text to show, e.g. "126" or "7.0". */
export function formatGlucose(mgdl: number, unit: GlucoseUnit = current.glucose): string {
  const v = glucoseToDisplay(mgdl, unit);
  return unit === 'mmol' ? v.toFixed(1) : String(v);
}

/** What the user typed (in their unit) → mg/dL for saving. */
export function glucoseFromDisplay(value: number, unit: GlucoseUnit = current.glucose): number {
  return unit === 'mmol' ? Math.round(value * MGDL_PER_MMOL) : Math.round(value);
}

export function glucoseUnitLabel(unit: GlucoseUnit = current.glucose): string {
  return unit === 'mmol' ? 'mmol/L' : 'mg/dL';
}

// --- height and weight ------------------------------------------------------

export const inchesToCm = (inches: number) => inches * CM_PER_INCH;
export const cmToInches = (cm: number) => cm / CM_PER_INCH;
export const poundsToKg = (lb: number) => lb / LB_PER_KG;
export const kgToPounds = (kg: number) => kg * LB_PER_KG;
