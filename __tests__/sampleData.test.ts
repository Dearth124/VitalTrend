import { generateSampleReadings } from '../src/data/sampleData';
import { assessDiabetesRisk, assessHeartRisk } from '../src/logic/risk';
import { validateReading } from '../src/logic/validate';
import { NOW, profile } from '../test/helpers';

describe('sample data', () => {
  const sample = generateSampleReadings(NOW).map((r, i) => ({ ...r, id: i + 1 }));

  test('never creates readings in the future', () => {
    for (const r of sample) expect(new Date(r.takenAt).getTime()).toBeLessThanOrEqual(NOW.getTime());
  });

  test('every sample reading passes the same checks as typed readings', () => {
    for (const r of sample) {
      const result = validateReading(
        {
          glucose: r.glucose === null ? '' : String(r.glucose),
          glucoseContext: r.glucoseContext,
          systolic: r.systolic === null ? '' : String(r.systolic),
          diastolic: r.diastolic === null ? '' : String(r.diastolic),
          takenAt: new Date(r.takenAt),
        },
        NOW,
      );
      expect(result.ok).toBe(true);
    }
  });

  test('is enough to fill both risk cards and trend arrows', () => {
    const d = assessDiabetesRisk(sample, profile(), NOW);
    const h = assessHeartRisk(sample, profile(), NOW);
    expect(d.enough).toBe(true);
    expect(h.enough).toBe(true);
    expect(d.trend).not.toBeNull();
    expect(h.trend).not.toBeNull();
  });
});
