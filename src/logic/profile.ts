import { INPUT_LIMITS } from '../config/thresholds';
import { t } from '../i18n';
import type { Profile } from '../types';
import { bmiFromImperial, totalInches } from './bmi';
import { cmToInches, getUnits, inchesToCm, kgToPounds, poundsToKg, type BodyUnits } from './units';
import { parseDecimal, parseWholeNumber } from './validate';

export { parseDecimal } from './validate';

// ---------------------------------------------------------------------------
// Checking the health profile form, and describing a saved profile in words.
// Every field is optional. Height/weight can be typed in feet+inches+pounds
// or in cm+kg; they are always SAVED as inches and pounds.
// ---------------------------------------------------------------------------

export type ProfileField = 'age' | 'feet' | 'inches' | 'weight' | 'bmi' | 'heightCm' | 'weightKg';

export interface ProfileInput {
  age: string;
  /** 'calc' = work BMI out from height + weight; 'typed' = user types their BMI. */
  bmiMode: 'calc' | 'typed';
  /** Which height/weight boxes are shown. Defaults to feet/inches/pounds. */
  units?: BodyUnits;
  feet: string;
  inches: string;
  weight: string;
  heightCm?: string;
  weightKg?: string;
  bmi: string;
  smoker: boolean | null;
  familyHistory: boolean | null;
}

export type ProfileResult =
  | { ok: true; value: Profile }
  | { ok: false; errors: Partial<Record<ProfileField, string>> };

/** The allowed cm / kg range, worked out from the inch / pound limits. */
export const METRIC_LIMITS = {
  heightCm: {
    min: Math.ceil(inchesToCm(INPUT_LIMITS.heightInches.min)),
    max: Math.floor(inchesToCm(INPUT_LIMITS.heightInches.max)),
  },
  weightKg: {
    min: Math.ceil(poundsToKg(INPUT_LIMITS.weightPounds.min)),
    max: Math.floor(poundsToKg(INPUT_LIMITS.weightPounds.max)),
  },
};

export function validateProfile(input: ProfileInput): ProfileResult {
  const p = t().profile;
  const errors: Partial<Record<ProfileField, string>> = {};
  const out: Profile = {
    age: null,
    bmi: null,
    heightInches: null,
    weightPounds: null,
    smoker: input.smoker,
    familyHistory: input.familyHistory,
  };

  // --- age ---
  const age = parseWholeNumber(input.age);
  const A = INPUT_LIMITS.age;
  if (age === 'invalid') errors.age = p.wholeNumber;
  else if (age !== null && (age < A.min || age > A.max)) errors.age = p.ageRange(A.min, A.max);
  else out.age = age;

  if (input.bmiMode === 'typed') {
    // --- BMI typed in ---
    const bmi = parseDecimal(input.bmi);
    const B = INPUT_LIMITS.bmi;
    if (bmi === 'invalid' || (bmi !== null && (bmi < B.min || bmi > B.max))) errors.bmi = p.bmiRange(B.min, B.max);
    else out.bmi = bmi;
  } else if ((input.units ?? 'imperial') === 'metric') {
    // --- BMI from cm + kg ---
    const cm = parseWholeNumber(input.heightCm ?? '');
    const kg = parseDecimal(input.weightKg ?? '');
    if (cm === 'invalid') errors.heightCm = p.wholeNumber;
    if (kg === 'invalid') errors.weightKg = t().validate.decimalNumber;
    if (!errors.heightCm && !errors.weightKg && (cm !== null || kg !== null)) {
      const H = METRIC_LIMITS.heightCm;
      const W = METRIC_LIMITS.weightKg;
      if (cm === null) errors.heightCm = p.alsoHeight;
      else if ((cm as number) < H.min || (cm as number) > H.max) errors.heightCm = p.heightWrong;
      if (kg === null) errors.weightKg = p.alsoWeight;
      else if ((kg as number) < W.min || (kg as number) > W.max) errors.weightKg = p.weightRange(W.min, W.max, t().units.kg);
      if (!errors.heightCm && !errors.weightKg) {
        const m = (cm as number) / 100;
        out.heightInches = cmToInches(cm as number);
        out.weightPounds = kgToPounds(kg as number);
        out.bmi = Math.round(((kg as number) / (m * m)) * 10) / 10;
      }
    }
  } else {
    // --- BMI from feet + inches + pounds ---
    const feet = parseWholeNumber(input.feet);
    const inches = parseWholeNumber(input.inches);
    const weight = parseWholeNumber(input.weight);
    const anyHeight = feet !== null || inches !== null;

    if (feet === 'invalid') errors.feet = p.wholeNumber;
    if (inches === 'invalid') errors.inches = p.wholeNumber;
    if (weight === 'invalid') errors.weight = p.wholeNumber;

    if (!errors.feet && !errors.inches && !errors.weight && (anyHeight || weight !== null)) {
      if (feet === null) errors.feet = p.alsoFeet;
      if (inches !== null && (inches as number) > 11) errors.inches = p.inchesRange;
      if (weight === null) errors.weight = p.alsoWeight;

      if (!errors.feet && !errors.inches && !errors.weight) {
        const h = totalInches(feet as number, (inches as number | null) ?? 0);
        const H = INPUT_LIMITS.heightInches;
        const W = INPUT_LIMITS.weightPounds;
        if (h < H.min || h > H.max) errors.feet = p.heightWrong;
        if ((weight as number) < W.min || (weight as number) > W.max) {
          errors.weight = p.weightRange(W.min, W.max, t().units.pounds);
        }
        if (!errors.feet && !errors.weight) {
          out.heightInches = h;
          out.weightPounds = weight as number;
          out.bmi = bmiFromImperial(h, weight as number);
        }
      }
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value: out };
}

/** Fills the form from a saved profile, in the chosen units. */
export function profileToInput(p: Profile, units: BodyUnits = getUnits().body): ProfileInput {
  const typed = p.bmi !== null && p.heightInches === null;
  const totalIn = p.heightInches !== null ? Math.round(p.heightInches) : null;
  return {
    age: p.age?.toString() ?? '',
    bmiMode: typed ? 'typed' : 'calc',
    units,
    feet: totalIn !== null ? String(Math.floor(totalIn / 12)) : '',
    inches: totalIn !== null ? String(totalIn % 12) : '',
    weight: p.weightPounds !== null ? String(Math.round(p.weightPounds)) : '',
    heightCm: p.heightInches !== null ? String(Math.round(inchesToCm(p.heightInches))) : '',
    weightKg: p.weightPounds !== null ? String(Math.round(poundsToKg(p.weightPounds) * 10) / 10) : '',
    bmi: typed ? String(p.bmi) : '',
    smoker: p.smoker,
    familyHistory: p.familyHistory,
  };
}

/** Lines for the Settings screen and the PDF, e.g. "Age: 68". */
export function profileSummary(p: Profile, units: BodyUnits = getUnits().body): string[] {
  const s = t().profile;
  const u = t().units;
  const none = s.notEntered;
  let height = none;
  let weight = none;
  if (p.heightInches !== null) {
    const total = Math.round(p.heightInches);
    height =
      units === 'metric'
        ? `${Math.round(inchesToCm(p.heightInches))} ${u.cm}`
        : `${Math.floor(total / 12)} ${u.ftShort} ${total % 12} ${u.inShort}`;
  }
  if (p.weightPounds !== null) {
    weight =
      units === 'metric'
        ? `${Math.round(poundsToKg(p.weightPounds) * 10) / 10} ${u.kg}`
        : `${Math.round(p.weightPounds)} ${u.lbShort}`;
  }
  return [
    s.sumAge(p.age !== null ? String(p.age) : none),
    s.sumHeight(height),
    s.sumWeight(weight),
    s.sumBmi(p.bmi !== null ? String(p.bmi) : none),
    s.sumSmoking(p.smoker === null ? none : p.smoker ? s.smoker : s.nonSmoker),
    s.sumFamily(p.familyHistory === null ? none : p.familyHistory ? s.familyYes : s.none),
  ];
}
