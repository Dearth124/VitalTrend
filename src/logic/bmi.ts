import { INPUT_LIMITS } from '../config/thresholds';

/** 5 feet 6 inches → 66 inches. */
export function totalInches(feet: number, inches: number): number {
  return feet * 12 + inches;
}

/**
 * BMI from height (inches) and weight (pounds), rounded to 1 decimal.
 * Formula (CDC): BMI = 703 × weight(lb) ÷ height(in)².
 * Returns null if the numbers are outside believable limits.
 */
export function bmiFromImperial(heightInches: number, weightPounds: number): number | null {
  const h = INPUT_LIMITS.heightInches;
  const w = INPUT_LIMITS.weightPounds;
  if (!Number.isFinite(heightInches) || !Number.isFinite(weightPounds)) return null;
  if (heightInches < h.min || heightInches > h.max) return null;
  if (weightPounds < w.min || weightPounds > w.max) return null;
  const bmi = (703 * weightPounds) / (heightInches * heightInches);
  return Math.round(bmi * 10) / 10;
}
