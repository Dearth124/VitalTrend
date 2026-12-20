import { compareNewestFirst, rowToReading } from '../src/db/mapping';
import type { Reading } from '../src/types';

const r = (id: number, takenAt: string): Reading => ({
  id,
  takenAt,
  glucose: 100,
  glucoseContext: 'fasting',
  systolic: null,
  diastolic: null,
});

describe('compareNewestFirst', () => {
  test('sorts by date AND time, newest first', () => {
    const list = [
      r(1, '2026-06-10T08:00:00.000Z'),
      r(2, '2026-06-12T07:00:00.000Z'),
      r(3, '2026-06-12T19:30:00.000Z'),
      r(4, '2026-06-11T23:59:00.000Z'),
    ];
    expect(list.sort(compareNewestFirst).map((x) => x.id)).toEqual([3, 2, 4, 1]);
  });

  test('same time → the one saved later comes first', () => {
    const t = '2026-06-12T07:00:00.000Z';
    expect([r(5, t), r(9, t)].sort(compareNewestFirst).map((x) => x.id)).toEqual([9, 5]);
  });
});

describe('rowToReading', () => {
  test('maps columns to fields', () => {
    expect(
      rowToReading({ id: 1, taken_at: 'x', glucose: 99, glucose_context: 'afterMeal', systolic: 120, diastolic: 80 }),
    ).toEqual({ id: 1, takenAt: 'x', glucose: 99, glucoseContext: 'afterMeal', systolic: 120, diastolic: 80 });
  });

  test('unknown meal choice, or no sugar → null meal choice', () => {
    expect(
      rowToReading({ id: 1, taken_at: 'x', glucose: 99, glucose_context: 'brunch', systolic: null, diastolic: null })
        .glucoseContext,
    ).toBeNull();
    expect(
      rowToReading({ id: 1, taken_at: 'x', glucose: null, glucose_context: 'fasting', systolic: 120, diastolic: 80 })
        .glucoseContext,
    ).toBeNull();
  });
});
