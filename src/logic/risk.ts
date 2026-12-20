import { PROFILE_FACTORS, RISK_WINDOW } from '../config/thresholds';
import type { GlucoseContext, Profile, Reading } from '../types';
import {
  classifyBp,
  classifyGlucose,
  GLUCOSE_SEVERITY,
  type BpCategory,
  type GlucoseCategory,
} from './classify';

// ---------------------------------------------------------------------------
// Risk cards: built from the AVERAGE of recent readings, never one reading.
// ---------------------------------------------------------------------------

export type RiskLevel = 'low' | 'moderate' | 'high';
export type Trend = 'up' | 'steady' | 'down';
export type RiskFactor =
  | 'age45'
  | 'age55'
  | 'bmi25'
  | 'bmi30'
  | 'familyHistory'
  | 'smoker'
  | 'highGlucose';

const DAY_MS = 24 * 60 * 60 * 1000;
const LEVELS: RiskLevel[] = ['low', 'moderate', 'high'];

export interface GlucoseSummary {
  context: GlucoseContext;
  average: number; // rounded to a whole number
  count: number;
  category: GlucoseCategory;
}

export interface DiabetesRisk {
  enough: boolean;
  level: RiskLevel | null;
  /** True when profile factors raised the level by one. */
  raised: boolean;
  /** Profile factors that apply (shown as reasons). */
  factors: RiskFactor[];
  /** The summary the card is based on (the worse of the two contexts). */
  basis: GlucoseSummary | null;
  /** Every context that had enough readings. */
  summaries: GlucoseSummary[];
  trend: Trend | null;
}

export interface HeartRisk {
  enough: boolean;
  level: RiskLevel | null;
  raised: boolean;
  factors: RiskFactor[];
  averageSystolic: number | null;
  averageDiastolic: number | null;
  category: BpCategory | null;
  count: number;
  trend: Trend | null;
}

// --- small helpers ---------------------------------------------------------

function average(values: number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** Readings taken in the window (now − fromDaysAgo, now − toDaysAgo]. */
function inWindow(readings: Reading[], now: Date, fromDaysAgo: number, toDaysAgo = 0): Reading[] {
  const start = now.getTime() - fromDaysAgo * DAY_MS;
  const end = now.getTime() - toDaysAgo * DAY_MS;
  return readings.filter((r) => {
    const t = new Date(r.takenAt).getTime();
    return t > start && t <= end;
  });
}

function raiseOne(level: RiskLevel): RiskLevel {
  return LEVELS[Math.min(LEVELS.indexOf(level) + 1, LEVELS.length - 1)];
}

/** Factors only raise a card whose readings are already above normal. */
function applyFactors(base: RiskLevel, factors: RiskFactor[]): { level: RiskLevel; raised: boolean } {
  const raised = base !== 'low' && factors.length > 0;
  return { level: raised ? raiseOne(base) : base, raised };
}

/** Compares the last 7 days with the 7 days before. */
export function computeTrend(
  readings: Reading[],
  pick: (r: Reading) => number | null,
  steadyBand: number,
  now: Date,
): Trend | null {
  const days = RISK_WINDOW.trendDays;
  const values = (rs: Reading[]) => rs.map(pick).filter((v): v is number => v !== null);
  const recent = values(inWindow(readings, now, days));
  const prior = values(inWindow(readings, now, days * 2, days));
  const min = RISK_WINDOW.trendMinReadingsEachHalf;
  if (recent.length < min || prior.length < min) return null;
  const diff = average(recent) - average(prior);
  if (Math.abs(diff) < steadyBand) return 'steady';
  return diff > 0 ? 'up' : 'down';
}

// --- profile factors -------------------------------------------------------

export function diabetesFactors(profile: Profile): RiskFactor[] {
  const f: RiskFactor[] = [];
  const t = PROFILE_FACTORS.diabetes;
  if (profile.age !== null && profile.age >= t.ageAtOrAbove) f.push('age45');
  if (profile.bmi !== null && profile.bmi >= t.bmiAtOrAbove) f.push('bmi25');
  if (profile.familyHistory === true) f.push('familyHistory');
  return f;
}

export function heartFactors(profile: Profile, glucoseCategory: GlucoseCategory | null): RiskFactor[] {
  const f: RiskFactor[] = [];
  const t = PROFILE_FACTORS.heart;
  if (profile.smoker === true) f.push('smoker');
  if (profile.age !== null && profile.age >= t.ageAtOrAbove) f.push('age55');
  if (profile.familyHistory === true) f.push('familyHistory');
  if (profile.bmi !== null && profile.bmi >= t.bmiAtOrAbove) f.push('bmi30');
  if (glucoseCategory === 'diabetes') f.push('highGlucose');
  return f;
}

// --- blood sugar -----------------------------------------------------------

/**
 * Averages "before eating" and "after a meal" readings SEPARATELY (they have
 * different normal ranges) and returns a summary for each context that has
 * enough readings.
 */
export function glucoseSummaries(readings: Reading[], now: Date): GlucoseSummary[] {
  const recent = inWindow(readings, now, RISK_WINDOW.days);
  const contexts: GlucoseContext[] = ['fasting', 'afterMeal'];
  const out: GlucoseSummary[] = [];
  for (const context of contexts) {
    const values = recent
      .filter((r) => r.glucose !== null && r.glucoseContext === context)
      .map((r) => r.glucose as number);
    if (values.length < RISK_WINDOW.minReadings) continue;
    const avg = Math.round(average(values));
    out.push({ context, average: avg, count: values.length, category: classifyGlucose(avg, context) });
  }
  return out;
}

const GLUCOSE_TO_LEVEL: Record<GlucoseCategory, RiskLevel> = {
  low: 'low',
  normal: 'low',
  prediabetes: 'moderate',
  diabetes: 'high',
};

export function assessDiabetesRisk(readings: Reading[], profile: Profile, now: Date = new Date()): DiabetesRisk {
  const factors = diabetesFactors(profile);
  const summaries = glucoseSummaries(readings, now);
  if (summaries.length === 0) {
    return { enough: false, level: null, raised: false, factors, basis: null, summaries, trend: null };
  }

  // Worse category wins; on a tie, prefer "before eating" (it comes first).
  const basis = summaries.reduce((worst, s) =>
    GLUCOSE_SEVERITY[s.category] > GLUCOSE_SEVERITY[worst.category] ? s : worst,
  );
  const { level, raised } = applyFactors(GLUCOSE_TO_LEVEL[basis.category], factors);

  // Trend uses whichever context has more readings, so it isn't mixing the two.
  const trendContext = summaries.reduce((most, s) => (s.count > most.count ? s : most)).context;
  const trend = computeTrend(
    readings,
    (r) => (r.glucoseContext === trendContext ? r.glucose : null),
    RISK_WINDOW.trendSteadyBand.glucose,
    now,
  );

  return { enough: true, level, raised, factors, basis, summaries, trend };
}

// --- blood pressure --------------------------------------------------------

const BP_TO_LEVEL: Record<BpCategory, RiskLevel> = {
  normal: 'low',
  elevated: 'moderate',
  stage1: 'moderate',
  stage2: 'high',
  severe: 'high',
};

export function assessHeartRisk(readings: Reading[], profile: Profile, now: Date = new Date()): HeartRisk {
  const worstGlucose = assessDiabetesRisk(readings, profile, now).basis?.category ?? null;
  const factors = heartFactors(profile, worstGlucose);
  const bp = inWindow(readings, now, RISK_WINDOW.days).filter(
    (r) => r.systolic !== null && r.diastolic !== null,
  );

  if (bp.length < RISK_WINDOW.minReadings) {
    return {
      enough: false,
      level: null,
      raised: false,
      factors,
      averageSystolic: null,
      averageDiastolic: null,
      category: null,
      count: bp.length,
      trend: null,
    };
  }

  const averageSystolic = Math.round(average(bp.map((r) => r.systolic as number)));
  const averageDiastolic = Math.round(average(bp.map((r) => r.diastolic as number)));
  const category = classifyBp(averageSystolic, averageDiastolic);
  const { level, raised } = applyFactors(BP_TO_LEVEL[category], factors);
  const trend = computeTrend(readings, (r) => r.systolic, RISK_WINDOW.trendSteadyBand.systolic, now);

  return {
    enough: true,
    level,
    raised,
    factors,
    averageSystolic,
    averageDiastolic,
    category,
    count: bp.length,
    trend,
  };
}
