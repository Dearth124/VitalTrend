import { SAFETY } from '../config/thresholds';
import { t } from '../i18n';
import type { SafetyAlert } from '../logic/classify';
import { formatGlucose, glucoseUnitLabel } from '../logic/units';

// Words for the full-screen safety messages shown right after saving, in the
// user's language. No specific phone number is given: the message says to
// call emergency services, so it is right in every country.

export interface AlertContent {
  title: string;
  /** Plain steps, shown in order. */
  steps: string[];
  /** The "call for help" sentence, shown in bold. */
  urgent: string;
}

export function alertContent(type: SafetyAlert): AlertContent {
  const a = t().alert;
  switch (type) {
    case 'bpSevere':
      return { title: a.bpSevereTitle, steps: a.bpSevereSteps, urgent: a.bpSevereUrgent };
    case 'lowSugar': {
      const limit = `${formatGlucose(SAFETY.lowSugarBelow)} ${glucoseUnitLabel()}`;
      return { title: a.lowSugarTitle, steps: a.lowSugarSteps(limit), urgent: a.lowSugarUrgent };
    }
    case 'veryHighSugar':
      return { title: a.veryHighSugarTitle, steps: a.veryHighSugarSteps, urgent: a.veryHighSugarUrgent };
  }
}

/** Most urgent first. */
export const ALERT_ORDER: SafetyAlert[] = ['bpSevere', 'lowSugar', 'veryHighSugar'];

export function parseAlertTypes(text: string | undefined): SafetyAlert[] {
  const wanted = new Set((text ?? '').split(','));
  return ALERT_ORDER.filter((a) => wanted.has(a));
}
