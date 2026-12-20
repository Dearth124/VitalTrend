import { dayLabel, describeReading } from '../src/logic/format';

describe('dayLabel', () => {
  const now = new Date(2026, 5, 15, 12, 0); // June 15, noon (local time)

  test('same day → Today', () => {
    expect(dayLabel(new Date(2026, 5, 15, 0, 5), now)).toBe('Today');
  });
  test('day before → Yesterday', () => {
    expect(dayLabel(new Date(2026, 5, 14, 23, 59), now)).toBe('Yesterday');
  });
  test('older → null', () => {
    expect(dayLabel(new Date(2026, 5, 13, 12, 0), now)).toBeNull();
  });
  test('works across a month boundary', () => {
    expect(dayLabel(new Date(2026, 5, 30, 8, 0), new Date(2026, 6, 1, 9, 0))).toBe('Yesterday');
  });
});

describe('describeReading', () => {
  test('sugar only', () => {
    expect(describeReading({ glucose: 105, glucoseContext: 'fasting', systolic: null, diastolic: null })).toBe(
      'Blood sugar 105 (before eating)',
    );
  });
  test('BP only', () => {
    expect(describeReading({ glucose: null, glucoseContext: null, systolic: 128, diastolic: 82 })).toBe(
      'Blood pressure 128/82',
    );
  });
  test('both', () => {
    expect(describeReading({ glucose: 150, glucoseContext: 'afterMeal', systolic: 128, diastolic: 82 })).toBe(
      'Blood sugar 150 (2 hours after a meal) · Blood pressure 128/82',
    );
  });
});
