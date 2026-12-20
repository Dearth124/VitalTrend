import { groupByDay, readingStatuses } from '../src/logic/history';
import type { Reading } from '../src/types';

// Local times, so "Today"/"Yesterday" work in any time zone.
const now = new Date(2026, 5, 15, 20, 0);
const at = (id: number, day: number, hour: number, extra: Partial<Reading> = {}): Reading => ({
  id,
  takenAt: new Date(2026, 5, day, hour, 0).toISOString(),
  glucose: 100,
  glucoseContext: 'fasting',
  systolic: null,
  diastolic: null,
  ...extra,
});

describe('groupByDay', () => {
  test('empty list → no sections (no crash)', () => {
    expect(groupByDay([], now)).toEqual([]);
  });

  test('groups by day, newest day first, newest reading first', () => {
    const sections = groupByDay([at(1, 13, 8), at(2, 15, 7), at(3, 14, 9), at(4, 15, 19)], now);
    expect(sections.map((s) => s.title.startsWith('Today') || s.title.startsWith('Yesterday') ? s.title : 'older')).toEqual([
      'Today',
      'Yesterday',
      'older',
    ]);
    expect(sections[0].data.map((r) => r.id)).toEqual([4, 2]);
    expect(sections[1].data.map((r) => r.id)).toEqual([3]);
    expect(sections[2].data.map((r) => r.id)).toEqual([1]);
  });
});

describe('readingStatuses', () => {
  test('sugar only', () => {
    const s = readingStatuses(at(1, 15, 8, { glucose: 110 }));
    expect(s.glucose).toEqual({ status: 'watch', label: 'A little high' });
    expect(s.bp).toBeNull();
  });

  test('BP only', () => {
    const s = readingStatuses(at(1, 15, 8, { glucose: null, glucoseContext: null, systolic: 145, diastolic: 85 }));
    expect(s.glucose).toBeNull();
    expect(s.bp).toEqual({ status: 'doctor', label: 'High (stage 2)' });
  });

  test('both normal', () => {
    const s = readingStatuses(at(1, 15, 8, { glucose: 90, systolic: 115, diastolic: 75 }));
    expect(s.glucose?.status).toBe('normal');
    expect(s.bp?.status).toBe('normal');
  });
});
