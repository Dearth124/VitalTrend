import { BP, GLUCOSE, SAFETY } from '../config/thresholds';
import type { GlucoseContext } from '../types';

// ---------------------------------------------------------------------------
// One reading → one category. No averages here (see risk.ts for those).
// ---------------------------------------------------------------------------

export type GlucoseCategory = 'low' | 'normal' | 'prediabetes' | 'diabetes';
export type BpCategory = 'normal' | 'elevated' | 'stage1' | 'stage2' | 'severe';

/** The 3 statuses the user sees: ✓ Normal, ⚠ Watch, ❗ See your doctor. */
export type Status = 'normal' | 'watch' | 'doctor';

export function classifyGlucose(value: number, context: GlucoseContext): GlucoseCategory {
  if (value < SAFETY.lowSugarBelow) return 'low';
  const t = context === 'fasting' ? GLUCOSE.fasting : GLUCOSE.afterMeal;
  if (value >= t.diabetesAtOrAbove) return 'diabetes';
  if (value >= t.normalBelow) return 'prediabetes';
  return 'normal';
}

/** Checks from most serious to least, so the first match wins. */
export function classifyBp(systolic: number, diastolic: number): BpCategory {
  if (systolic > BP.severe.systolicAbove || diastolic > BP.severe.diastolicAbove) return 'severe';
  if (systolic >= BP.stage2.systolicAtOrAbove || diastolic >= BP.stage2.diastolicAtOrAbove) return 'stage2';
  if (systolic >= BP.stage1.systolicAtOrAbove || diastolic >= BP.stage1.diastolicAtOrAbove) return 'stage1';
  // Diastolic is already known to be < 80 here.
  if (systolic >= BP.elevated.systolicAtOrAbove) return 'elevated';
  return 'normal';
}

export function glucoseStatus(category: GlucoseCategory): Status {
  switch (category) {
    case 'normal':
      return 'normal';
    case 'prediabetes':
      return 'watch';
    case 'low':
    case 'diabetes':
      return 'doctor';
  }
}

export function bpStatus(category: BpCategory): Status {
  switch (category) {
    case 'normal':
      return 'normal';
    case 'elevated':
    case 'stage1':
      return 'watch';
    case 'stage2':
    case 'severe':
      return 'doctor';
  }
}

/** Higher number = more serious. Used to pick the "worse" of two results. */
export const GLUCOSE_SEVERITY: Record<GlucoseCategory, number> = {
  low: 0, // low sugar is handled by safety alerts, not the diabetes risk card
  normal: 0,
  prediabetes: 1,
  diabetes: 2,
};

// ---------------------------------------------------------------------------
// Safety alerts: shown right after saving, full-screen.
// ---------------------------------------------------------------------------

export type SafetyAlert = 'bpSevere' | 'lowSugar' | 'veryHighSugar';

export function safetyAlerts(reading: {
  glucose: number | null;
  systolic: number | null;
  diastolic: number | null;
}): SafetyAlert[] {
  const alerts: SafetyAlert[] = [];
  const { glucose, systolic, diastolic } = reading;
  if (
    (systolic !== null && systolic > SAFETY.bpSevereSystolicAbove) ||
    (diastolic !== null && diastolic > SAFETY.bpSevereDiastolicAbove)
  ) {
    alerts.push('bpSevere');
  }
  if (glucose !== null && glucose < SAFETY.lowSugarBelow) alerts.push('lowSugar');
  if (glucose !== null && glucose > SAFETY.veryHighSugarAbove) alerts.push('veryHighSugar');
  return alerts;
}
