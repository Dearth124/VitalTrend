import type { BodyUnits, GlucoseUnit } from '../logic/units';

// The country only picks sensible starting units (and the date format).
// It does NOT change the health ranges: every country uses the same
// ADA/AHA ranges (see thresholds.ts). No emergency phone numbers are shown.

export type CountryCode = 'US' | 'CA' | 'MX' | 'GB' | 'IE' | 'AU' | 'NZ' | 'IN' | 'PH' | 'CN' | 'ES' | 'OTHER';

export const COUNTRIES: { code: CountryCode; glucose: GlucoseUnit; body: BodyUnits }[] = [
  { code: 'US', glucose: 'mgdl', body: 'imperial' },
  { code: 'CA', glucose: 'mmol', body: 'metric' },
  { code: 'MX', glucose: 'mgdl', body: 'metric' },
  { code: 'GB', glucose: 'mmol', body: 'metric' },
  { code: 'IE', glucose: 'mmol', body: 'metric' },
  { code: 'AU', glucose: 'mmol', body: 'metric' },
  { code: 'NZ', glucose: 'mmol', body: 'metric' },
  { code: 'IN', glucose: 'mgdl', body: 'metric' },
  { code: 'PH', glucose: 'mgdl', body: 'metric' },
  { code: 'CN', glucose: 'mmol', body: 'metric' },
  { code: 'ES', glucose: 'mgdl', body: 'metric' },
  { code: 'OTHER', glucose: 'mmol', body: 'metric' },
];

export function isCountryCode(x: unknown): x is CountryCode {
  return COUNTRIES.some((c) => c.code === x);
}

export function defaultUnitsFor(code: CountryCode): { glucose: GlucoseUnit; body: BodyUnits } {
  const c = COUNTRIES.find((x) => x.code === code) ?? COUNTRIES[COUNTRIES.length - 1];
  return { glucose: c.glucose, body: c.body };
}
