import { t } from '../i18n';
import type { Stats } from '../logic/charts';
import { contextLabel } from '../logic/format';
import { formatGlucose } from '../logic/units';
import type { GlucoseContext } from '../types';

// Plain-words summaries shown under each chart. Screen readers read these
// instead of trying to describe the lines. Sugar values are in mg/dL here and
// shown in the user's unit.

export function glucoseSummary(context: GlucoseContext, s: Stats | null, period: number): string {
  const c = t().charts;
  const when = contextLabel(context);
  if (!s) return c.noSugarWhen(period, when);
  const range = s.count > 1 ? c.sugarRange(formatGlucose(s.max), formatGlucose(s.min)) : '';
  return `${c.sugarSummary(period, when, formatGlucose(s.average), c.readings(s.count))}${range}`;
}

export function bpSummary(s: { systolic: Stats; diastolic: Stats } | null, period: number): string {
  const c = t().charts;
  if (!s) return c.noBp(period);
  const range = s.systolic.count > 1 ? c.bpRange(s.systolic.max, s.systolic.min) : '';
  return `${c.bpSummary(period, `${s.systolic.average}/${s.diastolic.average}`, c.readings(s.systolic.count))}${range}`;
}
