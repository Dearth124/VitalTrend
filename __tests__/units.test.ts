import { GLUCOSE, SAFETY } from '../src/config/thresholds';
import { classifyGlucose } from '../src/logic/classify';
import {
  cmToInches,
  formatGlucose,
  glucoseFromDisplay,
  glucoseToDisplay,
  glucoseUnitLabel,
  inchesToCm,
  kgToPounds,
  poundsToKg,
} from '../src/logic/units';
import { validateReading } from '../src/logic/validate';

describe('blood sugar conversion', () => {
  test.each([
    [100, '5.6'],
    [126, '7.0'],
    [140, '7.8'],
    [200, '11.1'],
    [70, '3.9'],
  ])('%i mg/dL shows as %s mmol/L', (mgdl, mmol) => {
    expect(formatGlucose(mgdl, 'mmol')).toBe(mmol);
  });

  test('mg/dL is shown as a whole number', () => {
    expect(formatGlucose(126, 'mgdl')).toBe('126');
    expect(glucoseUnitLabel('mgdl')).toBe('mg/dL');
    expect(glucoseUnitLabel('mmol')).toBe('mmol/L');
  });

  // The ADA cut-offs in mmol/L are 5.6, 7.0, 7.8 and 11.1. Typing them must
  // land in the same category as the mg/dL cut-offs.
  test.each([
    [5.5, 'fasting', 'normal'],
    [5.6, 'fasting', 'prediabetes'],
    [6.9, 'fasting', 'prediabetes'],
    [7.0, 'fasting', 'diabetes'],
    [7.7, 'afterMeal', 'normal'],
    [7.8, 'afterMeal', 'prediabetes'],
    [11.1, 'afterMeal', 'diabetes'],
    [3.8, 'fasting', 'low'],
    [3.9, 'fasting', 'normal'],
  ] as const)('%d mmol/L (%s) → %s', (mmol, ctx, expected) => {
    expect(classifyGlucose(glucoseFromDisplay(mmol, 'mmol'), ctx)).toBe(expected);
  });

  test('round trip: typed mmol → saved mg/dL → shown mmol is unchanged', () => {
    for (let tenths = 11; tenths <= 333; tenths++) {
      const mmol = tenths / 10;
      expect(glucoseToDisplay(glucoseFromDisplay(mmol, 'mmol'), 'mmol')).toBe(mmol);
    }
  });

  test('thresholds still read as the ADA numbers in mg/dL', () => {
    expect(GLUCOSE.fasting.normalBelow).toBe(100);
    expect(SAFETY.lowSugarBelow).toBe(70);
  });
});

describe('typing blood sugar in mmol/L', () => {
  const now = new Date('2026-06-15T12:00:00Z');
  const base = { glucoseContext: 'fasting' as const, systolic: '', diastolic: '', takenAt: now };

  test('5.6 is saved as 101 mg/dL', () => {
    const r = validateReading({ ...base, glucose: '5.6' }, now, 'mmol');
    expect(r.ok && r.value.glucose).toBe(101);
  });

  test('a comma works as the decimal mark (5,6)', () => {
    const r = validateReading({ ...base, glucose: '5,6' }, now, 'mmol');
    expect(r.ok && r.value.glucose).toBe(101);
  });

  test('limits are shown in mmol/L', () => {
    const r = validateReading({ ...base, glucose: '40' }, now, 'mmol');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.glucose).toBe(
      'Blood sugar should be between 1.1 and 33.3 mmol/L. Please check the number on your meter.',
    );
  });

  test('two decimals are not allowed', () => {
    const r = validateReading({ ...base, glucose: '5.65' }, now, 'mmol');
    expect(r.ok).toBe(false);
  });
});

describe('height and weight conversion', () => {
  test('cm ↔ inches and kg ↔ pounds', () => {
    expect(inchesToCm(66)).toBeCloseTo(167.64, 2);
    expect(cmToInches(170)).toBeCloseTo(66.929, 3);
    expect(kgToPounds(70)).toBeCloseTo(154.32, 2);
    expect(poundsToKg(154.32)).toBeCloseTo(70, 2);
  });
});
