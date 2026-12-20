import {
  bpStatus,
  classifyBp,
  classifyGlucose,
  glucoseStatus,
  safetyAlerts,
} from '../src/logic/classify';

describe('classifyGlucose: before eating (fasting)', () => {
  test.each([
    [69, 'low'],
    [70, 'normal'],
    [99, 'normal'],
    [100, 'prediabetes'],
    [125, 'prediabetes'],
    [126, 'diabetes'],
    [400, 'diabetes'],
  ])('%i mg/dL → %s', (value, expected) => {
    expect(classifyGlucose(value, 'fasting')).toBe(expected);
  });
});

describe('classifyGlucose: 2 hours after a meal', () => {
  test.each([
    [69, 'low'],
    [139, 'normal'],
    [140, 'prediabetes'],
    [199, 'prediabetes'],
    [200, 'diabetes'],
  ])('%i mg/dL → %s', (value, expected) => {
    expect(classifyGlucose(value, 'afterMeal')).toBe(expected);
  });
});

describe('classifyBp (AHA categories)', () => {
  test.each([
    [119, 79, 'normal'],
    [119, 80, 'stage1'], // bottom number alone makes it stage 1
    [120, 79, 'elevated'],
    [129, 79, 'elevated'],
    [130, 79, 'stage1'],
    [139, 89, 'stage1'],
    [140, 70, 'stage2'],
    [120, 90, 'stage2'],
    [180, 120, 'stage2'], // exactly 180/120 is not yet "severe"
    [181, 90, 'severe'],
    [150, 121, 'severe'],
  ])('%i/%i → %s', (sys, dia, expected) => {
    expect(classifyBp(sys, dia)).toBe(expected);
  });
});

describe('status words', () => {
  test('glucose', () => {
    expect(glucoseStatus('normal')).toBe('normal');
    expect(glucoseStatus('prediabetes')).toBe('watch');
    expect(glucoseStatus('diabetes')).toBe('doctor');
    expect(glucoseStatus('low')).toBe('doctor');
  });
  test('blood pressure', () => {
    expect(bpStatus('normal')).toBe('normal');
    expect(bpStatus('elevated')).toBe('watch');
    expect(bpStatus('stage1')).toBe('watch');
    expect(bpStatus('stage2')).toBe('doctor');
    expect(bpStatus('severe')).toBe('doctor');
  });
});

describe('safetyAlerts', () => {
  const none = { glucose: null, systolic: null, diastolic: null };
  test.each([
    [{ ...none, systolic: 181, diastolic: 90 }, ['bpSevere']],
    [{ ...none, systolic: 180, diastolic: 120 }, []],
    [{ ...none, systolic: 150, diastolic: 121 }, ['bpSevere']],
    [{ ...none, glucose: 69 }, ['lowSugar']],
    [{ ...none, glucose: 70 }, []],
    [{ ...none, glucose: 300 }, []],
    [{ ...none, glucose: 301 }, ['veryHighSugar']],
    [{ glucose: 45, systolic: 200, diastolic: 100 }, ['bpSevere', 'lowSugar']],
    [none, []],
  ])('%o → %o', (reading, expected) => {
    expect(safetyAlerts(reading)).toEqual(expected);
  });
});
