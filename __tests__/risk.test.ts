import { assessDiabetesRisk, assessHeartRisk, computeTrend } from '../src/logic/risk';
import { bp, NOW, profile, sugar } from '../test/helpers';

describe('assessDiabetesRisk', () => {
  test('no readings → not enough, no crash', () => {
    const r = assessDiabetesRisk([], profile(), NOW);
    expect(r.enough).toBe(false);
    expect(r.level).toBeNull();
  });

  test('2 readings → still not enough', () => {
    const r = assessDiabetesRisk([sugar(90, 'fasting', 1), sugar(95, 'fasting', 2)], profile(), NOW);
    expect(r.enough).toBe(false);
  });

  test('readings older than 14 days are ignored', () => {
    const old = [sugar(90, 'fasting', 15), sugar(90, 'fasting', 16), sugar(90, 'fasting', 20)];
    expect(assessDiabetesRisk(old, profile(), NOW).enough).toBe(false);
  });

  test('3 mixed-type readings are not enough (types are averaged separately)', () => {
    const rs = [sugar(90, 'fasting', 1), sugar(95, 'fasting', 2), sugar(130, 'afterMeal', 3)];
    expect(assessDiabetesRisk(rs, profile(), NOW).enough).toBe(false);
  });

  test('normal readings + risk factors → stays Low, factors listed but not raised', () => {
    const rs = [sugar(90, 'fasting', 1), sugar(95, 'fasting', 2), sugar(92, 'fasting', 3)];
    const r = assessDiabetesRisk(rs, profile({ age: 70, bmi: 27, familyHistory: true }), NOW);
    expect(r.level).toBe('low');
    expect(r.raised).toBe(false);
    expect(r.factors).toEqual(['age45', 'bmi25', 'familyHistory']);
    expect(r.basis?.average).toBe(92);
  });

  test('prediabetes range, no factors → Moderate', () => {
    const rs = [sugar(108, 'fasting', 1), sugar(112, 'fasting', 2), sugar(110, 'fasting', 3)];
    const r = assessDiabetesRisk(rs, profile({ age: 30 }), NOW);
    expect(r.level).toBe('moderate');
    expect(r.raised).toBe(false);
  });

  test('prediabetes range + a factor → raised to High', () => {
    const rs = [sugar(108, 'fasting', 1), sugar(112, 'fasting', 2), sugar(110, 'fasting', 3)];
    const r = assessDiabetesRisk(rs, profile({ age: 65 }), NOW);
    expect(r.level).toBe('high');
    expect(r.raised).toBe(true);
  });

  test('High cannot go above High', () => {
    const rs = [sugar(150, 'fasting', 1), sugar(150, 'fasting', 2), sugar(150, 'fasting', 3)];
    const r = assessDiabetesRisk(rs, profile({ age: 65, bmi: 31 }), NOW);
    expect(r.level).toBe('high');
  });

  test('average is rounded before classifying (125.67 → 126 → diabetes range)', () => {
    const rs = [sugar(125, 'fasting', 1), sugar(126, 'fasting', 2), sugar(126, 'fasting', 3)];
    const r = assessDiabetesRisk(rs, profile(), NOW);
    expect(r.basis?.average).toBe(126);
    expect(r.basis?.category).toBe('diabetes');
  });

  test('uses the worse of before-eating and after-meal', () => {
    const rs = [
      sugar(90, 'fasting', 1),
      sugar(92, 'fasting', 2),
      sugar(94, 'fasting', 3),
      sugar(205, 'afterMeal', 1),
      sugar(210, 'afterMeal', 2),
      sugar(215, 'afterMeal', 3),
    ];
    const r = assessDiabetesRisk(rs, profile(), NOW);
    expect(r.summaries).toHaveLength(2);
    expect(r.basis?.context).toBe('afterMeal');
    expect(r.level).toBe('high');
  });
});

describe('assessHeartRisk', () => {
  test('no readings → not enough', () => {
    const r = assessHeartRisk([], profile(), NOW);
    expect(r.enough).toBe(false);
    expect(r.count).toBe(0);
  });

  test('blood sugar-only readings do not count toward heart risk', () => {
    const rs = [sugar(90, 'fasting', 1), sugar(90, 'fasting', 2), sugar(90, 'fasting', 3)];
    expect(assessHeartRisk(rs, profile(), NOW).enough).toBe(false);
  });

  test('normal BP → Low even for a 70-year-old smoker (factors listed)', () => {
    const rs = [bp(115, 75, 1), bp(118, 76, 2), bp(112, 72, 3)];
    const r = assessHeartRisk(rs, profile({ age: 70, smoker: true }), NOW);
    expect(r.level).toBe('low');
    expect(r.raised).toBe(false);
    expect(r.factors).toEqual(['smoker', 'age55']);
  });

  test('stage 1 average, no factors → Moderate', () => {
    const rs = [bp(134, 84, 1), bp(136, 86, 2), bp(135, 85, 3)];
    const r = assessHeartRisk(rs, profile(), NOW);
    expect(r.category).toBe('stage1');
    expect(r.averageSystolic).toBe(135);
    expect(r.averageDiastolic).toBe(85);
    expect(r.level).toBe('moderate');
  });

  test('stage 1 + smoker → High', () => {
    const rs = [bp(134, 84, 1), bp(136, 86, 2), bp(135, 85, 3)];
    const r = assessHeartRisk(rs, profile({ smoker: true }), NOW);
    expect(r.level).toBe('high');
    expect(r.raised).toBe(true);
  });

  test('blood sugar in the diabetes range is a heart factor', () => {
    const rs = [
      bp(125, 78, 1),
      bp(125, 78, 2),
      bp(125, 78, 3),
      sugar(140, 'fasting', 1),
      sugar(140, 'fasting', 2),
      sugar(140, 'fasting', 3),
    ];
    const r = assessHeartRisk(rs, profile({ age: 40 }), NOW);
    expect(r.factors).toEqual(['highGlucose']);
    expect(r.level).toBe('high'); // elevated → moderate, raised to high
  });

  test('BMI 30 counts for heart, BMI 29 does not', () => {
    expect(assessHeartRisk([], profile({ bmi: 30 }), NOW).factors).toEqual(['bmi30']);
    expect(assessHeartRisk([], profile({ bmi: 29.9 }), NOW).factors).toEqual([]);
  });
});

describe('computeTrend (last 7 days vs the 7 days before)', () => {
  const sys = (r: { systolic: number | null }) => r.systolic;

  test('going up', () => {
    const rs = [bp(120, 70, 8), bp(120, 70, 9), bp(130, 70, 1), bp(130, 70, 2)];
    expect(computeTrend(rs, sys, 3, NOW)).toBe('up');
  });

  test('going down', () => {
    const rs = [bp(140, 70, 8), bp(140, 70, 9), bp(130, 70, 1), bp(130, 70, 2)];
    expect(computeTrend(rs, sys, 3, NOW)).toBe('down');
  });

  test('small change → steady', () => {
    const rs = [bp(120, 70, 8), bp(120, 70, 9), bp(122, 70, 1), bp(122, 70, 2)];
    expect(computeTrend(rs, sys, 3, NOW)).toBe('steady');
  });

  test('not enough readings in one half → no arrow', () => {
    const rs = [bp(120, 70, 8), bp(130, 70, 1), bp(130, 70, 2)];
    expect(computeTrend(rs, sys, 3, NOW)).toBeNull();
  });
});
