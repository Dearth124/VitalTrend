import { t } from '../i18n';
import type { BpCategory, GlucoseCategory, Status } from '../logic/classify';
import type { DiabetesRisk, HeartRisk, RiskFactor, RiskLevel, Trend } from '../logic/risk';
import { formatGlucose } from '../logic/units';

// ---------------------------------------------------------------------------
// Every sentence the risk cards show, in the user's language (see src/i18n).
// Rules: never say "you have diabetes", never give a % chance.
// ---------------------------------------------------------------------------

const STATUS_ICON: Record<Status, string> = { normal: '✓', watch: '⚠', doctor: '❗' };
const LEVEL_ICON: Record<RiskLevel, string> = { low: '✓', moderate: '⚠', high: '❗' };

export function statusLabel(status: Status): { icon: string; word: string } {
  return { icon: STATUS_ICON[status], word: t().status[status] };
}

export function levelLabel(level: RiskLevel): { icon: string; word: string } {
  return { icon: LEVEL_ICON[level], word: t().level[level] };
}

export const glucoseCategoryLabel = (c: GlucoseCategory): string => t().glucoseCategory[c];
export const bpCategoryLabel = (c: BpCategory): string => t().bpCategory[c];
export const trendLabel = (tr: Trend): string => t().trend[tr];
export const factorLabel = (f: RiskFactor): string => t().factors[f];
export const notEnoughText = (): string => t().risk.notEnough;

/** "a, b and c" (with the right words for each language). */
function joinList(items: string[]): string {
  const r = t().risk;
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(r.listSep)}${r.listAnd}${items[items.length - 1]}`;
}

export interface CardText {
  title: string;
  icon: string | null;
  levelWord: string | null;
  /** Main explanation. */
  body: string;
  /** Why it was raised, or what adds to risk. Empty if nothing. */
  reasons: string;
  trend: string | null;
  /** The trend in words only (no arrow), for screen readers. */
  trendSpoken: string | null;
}

function reasonsText(level: RiskLevel | null, raised: boolean, factors: RiskFactor[]): string {
  if (factors.length === 0) return '';
  const list = joinList(factors.map(factorLabel));
  if (raised) return t().risk.raisedBecause(list);
  if (level === 'low') return t().risk.addsToRisk(list);
  return '';
}

function trendParts(trend: Trend | null) {
  return { trend: trend ? trendLabel(trend) : null, trendSpoken: trend ? t().trendSpoken[trend] : null };
}

export function diabetesCardText(risk: DiabetesRisk): CardText {
  const r = t().risk;
  const title = r.diabetesTitle;
  if (!risk.enough || risk.level === null || risk.basis === null) {
    return { title, icon: null, levelWord: null, body: `${r.notEnough} ${r.sameKind}`, reasons: '', trend: null, trendSpoken: null };
  }
  const when = risk.basis.context === 'fasting' ? r.fastingWhen : r.afterMealWhen;
  let body = `${r.sugarAvg(when, formatGlucose(risk.basis.average))} `;
  if (risk.level === 'low') body += r.normalRange;
  // After-meal limits come from a lab test, so the wording is softer ("may be").
  else body += risk.basis.context === 'afterMeal' ? r.sugarMayBeLinked : r.sugarLinked;
  const label = levelLabel(risk.level);
  return {
    title,
    icon: label.icon,
    levelWord: label.word,
    body,
    reasons: reasonsText(risk.level, risk.raised, risk.factors),
    ...trendParts(risk.trend),
  };
}

export function heartCardText(risk: HeartRisk): CardText {
  const r = t().risk;
  const title = r.heartTitle;
  if (!risk.enough || risk.level === null || risk.averageSystolic === null) {
    return { title, icon: null, levelWord: null, body: r.notEnough, reasons: '', trend: null, trendSpoken: null };
  }
  const body = `${r.bpAvg(`${risk.averageSystolic}/${risk.averageDiastolic}`)} ${
    risk.level === 'low' ? r.normalRange : r.bpLinked
  }`;
  const label = levelLabel(risk.level);
  return {
    title,
    icon: label.icon,
    levelWord: label.word,
    body,
    reasons: reasonsText(risk.level, risk.raised, risk.factors),
    ...trendParts(risk.trend),
  };
}
