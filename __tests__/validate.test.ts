import { parseWholeNumber, validateReading, type ReadingInput } from '../src/logic/validate';
import { NOW } from '../test/helpers';

const blank: ReadingInput = { glucose: '', glucoseContext: null, systolic: '', diastolic: '', takenAt: NOW };
const check = (patch: Partial<ReadingInput>) => validateReading({ ...blank, ...patch }, NOW);
const errorsOf = (patch: Partial<ReadingInput>) => {
  const r = check(patch);
  return r.ok ? {} : r.errors;
};

describe('parseWholeNumber', () => {
  test.each([
    ['', null],
    ['  ', null],
    ['120', 120],
    [' 95 ', 95],
    ['12a', 'invalid'],
    ['9.5', 'invalid'],
    ['-5', 'invalid'],
  ])('"%s" → %p', (input, expected) => {
    expect(parseWholeNumber(input)).toBe(expected);
  });
});

describe('validateReading', () => {
  test('nothing typed → asks for something', () => {
    expect(errorsOf({}).form).toMatch(/blood sugar, your blood pressure, or both/);
  });

  test('blood sugar alone is fine', () => {
    const r = check({ glucose: '105', glucoseContext: 'fasting' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toEqual({
        takenAt: NOW.toISOString(),
        glucose: 105,
        glucoseContext: 'fasting',
        systolic: null,
        diastolic: null,
      });
    }
  });

  test('blood pressure alone is fine, and no meal choice is stored', () => {
    const r = check({ systolic: '128', diastolic: '82', glucoseContext: 'afterMeal' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.glucoseContext).toBeNull();
  });

  test.each([
    ['19', false],
    ['20', true],
    ['600', true],
    ['601', false],
  ])('blood sugar %s → ok=%p', (glucose, ok) => {
    expect(check({ glucose, glucoseContext: 'fasting' }).ok).toBe(ok);
  });

  test('blood sugar without before/after choice', () => {
    expect(errorsOf({ glucose: '100' }).glucoseContext).toMatch(/Before eating/);
  });

  test('letters in a number', () => {
    expect(errorsOf({ glucose: '1o0', glucoseContext: 'fasting' }).glucose).toMatch(/whole number/);
  });

  test('top number without bottom number', () => {
    expect(errorsOf({ systolic: '120' }).diastolic).toMatch(/bottom number/);
  });

  test('bottom number without top number', () => {
    expect(errorsOf({ diastolic: '80' }).systolic).toMatch(/top number/);
  });

  test.each([
    ['59', '40', 'systolic'],
    ['261', '90', 'systolic'],
    ['120', '29', 'diastolic'],
  ])('%s/%s → error on %s', (systolic, diastolic, field) => {
    expect(errorsOf({ systolic, diastolic })).toHaveProperty(field);
  });

  test('60/30 and 260/180 are the outer limits that are allowed', () => {
    expect(check({ systolic: '60', diastolic: '30' }).ok).toBe(true);
    expect(check({ systolic: '260', diastolic: '180' }).ok).toBe(true);
  });

  test('bottom number higher than top → "did you switch them?"', () => {
    expect(errorsOf({ systolic: '80', diastolic: '120' }).diastolic).toMatch(/switch/);
  });

  test('bottom number equal to top → error', () => {
    expect(errorsOf({ systolic: '100', diastolic: '100' }).diastolic).toMatch(/smaller/);
  });

  test('date in the future → error; a few minutes ahead is allowed', () => {
    const tomorrow = new Date(NOW.getTime() + 24 * 3600 * 1000);
    const twoMin = new Date(NOW.getTime() + 2 * 60 * 1000);
    expect(errorsOf({ glucose: '100', glucoseContext: 'fasting', takenAt: tomorrow }).takenAt).toBeDefined();
    expect(check({ glucose: '100', glucoseContext: 'fasting', takenAt: twoMin }).ok).toBe(true);
  });
});
