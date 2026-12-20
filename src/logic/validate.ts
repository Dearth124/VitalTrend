import { INPUT_LIMITS } from '../config/thresholds';
import { t } from '../i18n';
import type { GlucoseContext, NewReading } from '../types';
import { formatGlucose, getUnits, glucoseFromDisplay, glucoseUnitLabel, type GlucoseUnit } from './units';

// ---------------------------------------------------------------------------
// Checks what the user typed on the Add screen, with friendly messages.
// Blood sugar is typed in the user's unit (mg/dL or mmol/L) and saved in mg/dL.
// ---------------------------------------------------------------------------

export type ReadingField = 'glucose' | 'glucoseContext' | 'systolic' | 'diastolic' | 'takenAt' | 'form';

export interface ReadingInput {
  glucose: string;
  glucoseContext: GlucoseContext | null;
  systolic: string;
  diastolic: string;
  takenAt: Date;
}

export type ValidationResult =
  | { ok: true; value: NewReading }
  | { ok: false; errors: Partial<Record<ReadingField, string>> };

/** '' → null (left empty), '120' → 120, anything else → 'invalid'. */
export function parseWholeNumber(text: string): number | null | 'invalid' {
  const s = text.trim();
  if (s === '') return null;
  if (!/^\d+$/.test(s)) return 'invalid';
  return Number(s);
}

/** '' → null, '27.5' or '27,5' → 27.5, anything else → 'invalid'. At most one decimal place. */
export function parseDecimal(text: string): number | null | 'invalid' {
  const s = text.trim().replace(',', '.');
  if (s === '') return null;
  if (!/^\d{1,3}(\.\d)?$/.test(s)) return 'invalid';
  return Number(s);
}

/** Small allowance so a phone clock a little ahead doesn't block saving. */
const FUTURE_SLACK_MS = 5 * 60 * 1000;

export function validateReading(
  input: ReadingInput,
  now: Date = new Date(),
  unit: GlucoseUnit = getUnits().glucose,
): ValidationResult {
  const v = t().validate;
  const errors: Partial<Record<ReadingField, string>> = {};
  const typedGlucose = unit === 'mmol' ? parseDecimal(input.glucose) : parseWholeNumber(input.glucose);
  const glucose = typeof typedGlucose === 'number' ? glucoseFromDisplay(typedGlucose, unit) : typedGlucose;
  const systolic = parseWholeNumber(input.systolic);
  const diastolic = parseWholeNumber(input.diastolic);

  // --- blood sugar ---
  if (glucose === 'invalid') {
    errors.glucose = unit === 'mmol' ? v.decimalNumber : v.wholeNumber;
  } else if (glucose !== null) {
    const { min, max } = INPUT_LIMITS.glucose;
    if (glucose < min || glucose > max) {
      errors.glucose = v.glucoseRange(formatGlucose(min, unit), formatGlucose(max, unit), glucoseUnitLabel(unit));
    } else if (input.glucoseContext === null) {
      errors.glucoseContext = v.chooseContext;
    }
  }

  // --- blood pressure ---
  if (systolic === 'invalid') errors.systolic = v.wholeNumber;
  if (diastolic === 'invalid') errors.diastolic = v.wholeNumber;
  if (systolic !== 'invalid' && diastolic !== 'invalid') {
    if (systolic !== null && diastolic === null) {
      errors.diastolic = v.alsoBottom;
    } else if (systolic === null && diastolic !== null) {
      errors.systolic = v.alsoTop;
    } else if (systolic !== null && diastolic !== null) {
      const s = INPUT_LIMITS.systolic;
      const d = INPUT_LIMITS.diastolic;
      if (systolic < s.min || systolic > s.max) errors.systolic = v.sysRange(s.min, s.max);
      if (diastolic < d.min || diastolic > d.max) errors.diastolic = v.diaRange(d.min, d.max);
      if (!errors.systolic && !errors.diastolic && diastolic >= systolic) errors.diastolic = v.switched;
    }
  }

  // --- date ---
  if (input.takenAt.getTime() > now.getTime() + FUTURE_SLACK_MS) errors.takenAt = v.future;

  // --- at least one thing ---
  if (glucose === null && systolic === null && diastolic === null) errors.form = v.nothing;

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const hasGlucose = glucose !== null;
  return {
    ok: true,
    value: {
      takenAt: input.takenAt.toISOString(),
      glucose: hasGlucose ? (glucose as number) : null,
      glucoseContext: hasGlucose ? input.glucoseContext : null,
      systolic: systolic as number | null,
      diastolic: diastolic as number | null,
    },
  };
}
