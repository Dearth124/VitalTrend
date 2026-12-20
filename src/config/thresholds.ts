/**
 * ALL medical numbers used by VitalTrend live in this one file.
 * If a guideline changes, change it here and run `npm test`.
 *
 * VitalTrend is NOT a validated risk calculator. These cut-offs sort
 * readings into published categories. They do not diagnose anything.
 */

// ---------------------------------------------------------------------------
// BLOOD SUGAR (mg/dL)
// Source: American Diabetes Association (ADA), "Standards of Care in
// Diabetes", Section 2: Diagnosis and Classification of Diabetes.
//   Fasting plasma glucose: normal < 100, prediabetes 100–125, diabetes ≥ 126
//   2-hour plasma glucose:  normal < 140, prediabetes 140–199, diabetes ≥ 200
// NOTE: the ADA 2-hour numbers come from a lab test (75 g oral glucose
// tolerance test), not an ordinary meal. The app uses them for "2 hours after
// a meal" readings but words those results more cautiously ("may be linked").
// ---------------------------------------------------------------------------
export const GLUCOSE = {
  fasting: {
    normalBelow: 100, // < 100 = normal
    diabetesAtOrAbove: 126, // 100–125 = prediabetes range, ≥ 126 = diabetes range
  },
  afterMeal: {
    normalBelow: 140, // < 140 = normal
    diabetesAtOrAbove: 200, // 140–199 = prediabetes range, ≥ 200 = diabetes range
  },
} as const;

// ---------------------------------------------------------------------------
// BLOOD PRESSURE (mmHg)
// Source: American Heart Association (AHA) / American College of Cardiology
// blood pressure categories (2017 guideline; the 2025 AHA/ACC update kept
// these categories and calls > 180 / > 120 "severe hypertension").
//   Normal:          systolic < 120  AND diastolic < 80
//   Elevated:        systolic 120–129 AND diastolic < 80
//   High, Stage 1:   systolic 130–139 OR  diastolic 80–89
//   High, Stage 2:   systolic ≥ 140   OR  diastolic ≥ 90
//   Severe / crisis: systolic > 180   AND/OR diastolic > 120
// ---------------------------------------------------------------------------
export const BP = {
  elevated: { systolicAtOrAbove: 120 },
  stage1: { systolicAtOrAbove: 130, diastolicAtOrAbove: 80 },
  stage2: { systolicAtOrAbove: 140, diastolicAtOrAbove: 90 },
  severe: { systolicAbove: 180, diastolicAbove: 120 },
} as const;

// ---------------------------------------------------------------------------
// SAFETY ALERTS: shown full-screen right after saving a reading.
// Low blood sugar: ADA defines "level 1 hypoglycemia" as < 70 mg/dL.
// Very high blood sugar: > 300 mg/dL is a common "call your doctor today" cut-off.
// Severe BP: same as the AHA severe category above.
// ---------------------------------------------------------------------------
export const SAFETY = {
  lowSugarBelow: 70,
  veryHighSugarAbove: 300,
  bpSevereSystolicAbove: BP.severe.systolicAbove,
  bpSevereDiastolicAbove: BP.severe.diastolicAbove,
} as const;

// No emergency phone number is stored: numbers differ by country, so safety
// messages tell the user to "call emergency services" instead.

// ---------------------------------------------------------------------------
// UNITS: every number in this file is in mg/dL (blood sugar), mmHg (blood
// pressure), inches and pounds. Users who choose mmol/L, cm or kg see the
// same limits converted (see src/logic/units.ts); the limits never change.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// INPUT LIMITS: block numbers that can't be real (most likely typing mistakes).
// ---------------------------------------------------------------------------
export const INPUT_LIMITS = {
  glucose: { min: 20, max: 600 },
  systolic: { min: 60, max: 260 },
  diastolic: { min: 30, max: 180 },
  age: { min: 18, max: 120 },
  bmi: { min: 10, max: 80 },
  heightInches: { min: 36, max: 96 },
  weightPounds: { min: 50, max: 700 },
} as const;

// ---------------------------------------------------------------------------
// RISK CARDS: how readings are combined.
// ---------------------------------------------------------------------------
export const RISK_WINDOW = {
  /** Risk cards use the average of this many recent days. */
  days: 14,
  /** Minimum readings (of one type) inside the window before a card is shown. */
  minReadings: 3,
  /** Trend arrow: last N days compared with the N days before that. */
  trendDays: 7,
  /** Each half of the trend comparison needs at least this many readings. */
  trendMinReadingsEachHalf: 2,
  /** Changes smaller than this count as "Steady". */
  trendSteadyBand: {
    glucose: 5, // mg/dL
    systolic: 3, // mmHg
  },
} as const;

// ---------------------------------------------------------------------------
// PROFILE RISK FACTORS
// Diabetes: ADA risk factors include older age, overweight (BMI ≥ 25; ADA uses
// ≥ 23 for Asian American adults) and a parent or sibling with diabetes.
// ADA now suggests screening from age 35; this app uses 45 as requested.
// Heart: AHA lists smoking, older age, family history, obesity (BMI ≥ 30) and
// diabetes as major risk factors for heart disease.
//
// Rule (agreed): risk factors only RAISE a card (by one level) when the
// readings themselves are above normal. With normal readings the card stays
// "Low" and simply lists the factors as "things that add to your risk".
// ---------------------------------------------------------------------------
export const PROFILE_FACTORS = {
  diabetes: { ageAtOrAbove: 45, bmiAtOrAbove: 25 },
  heart: { ageAtOrAbove: 55, bmiAtOrAbove: 30 },
} as const;
