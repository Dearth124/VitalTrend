import { bpSummary, glucoseSummary } from '../src/content/chartText';
import { bpSeries, bpStats, glucoseSeries, glucoseStats, periodStart, stats } from '../src/logic/charts';
import { greeting } from '../src/logic/format';
import type { Reading } from '../src/types';

// Local times so results don't depend on the computer's time zone.
const now = new Date(2026, 5, 15, 20, 0); // June 15, 8 PM
let id = 1;
const sugar = (day: number, hour: number, value: number, ctx: 'fasting' | 'afterMeal' = 'fasting'): Reading => ({
  id: id++,
  takenAt: new Date(2026, 5, day, hour, 0).toISOString(),
  glucose: value,
  glucoseContext: ctx,
  systolic: null,
  diastolic: null,
});
const bp = (day: number, hour: number, s: number, d: number): Reading => ({
  id: id++,
  takenAt: new Date(2026, 5, day, hour, 0).toISOString(),
  glucose: null,
  glucoseContext: null,
  systolic: s,
  diastolic: d,
});

describe('periodStart', () => {
  test('"last 7 days" starts at midnight 6 days ago (includes today)', () => {
    expect(periodStart(7, now)).toEqual(new Date(2026, 5, 9, 0, 0));
  });
});

describe('glucoseSeries', () => {
  test('no readings → empty (no crash)', () => {
    expect(glucoseSeries([], 'fasting', 7, now)).toEqual([]);
  });

  test('one point per day (daily average), oldest first, only the chosen type', () => {
    const rs = [
      sugar(15, 7, 100),
      sugar(15, 8, 110), // same day → average 105
      sugar(14, 7, 95),
      sugar(14, 19, 180, 'afterMeal'), // other type: ignored
    ];
    const pts = glucoseSeries(rs, 'fasting', 7, now);
    expect(pts.map((p) => p.value)).toEqual([95, 105]);
    expect(pts.map((p) => p.label)).toEqual(['6/14', '6/15']);
  });

  test('7 days vs 30 days', () => {
    const rs = [sugar(15, 7, 100), sugar(9, 7, 100), sugar(8, 23, 100), sugar(1, 7, 100)];
    expect(glucoseSeries(rs, 'fasting', 7, now)).toHaveLength(2); // 15th and 9th
    expect(glucoseSeries(rs, 'fasting', 30, now)).toHaveLength(4);
  });

  test('future readings are left out', () => {
    expect(glucoseSeries([sugar(16, 7, 100)], 'fasting', 7, now)).toEqual([]);
  });
});

describe('stats', () => {
  test('empty → null', () => expect(stats([])).toBeNull());
  test('average is rounded', () => expect(stats([100, 101])).toEqual({ count: 2, average: 101, min: 100, max: 101 }));
  test('glucoseStats uses every reading, not daily averages', () => {
    const rs = [sugar(15, 7, 100), sugar(15, 8, 120), sugar(14, 7, 110)];
    expect(glucoseStats(rs, 'fasting', 7, now)).toEqual({ count: 3, average: 110, min: 100, max: 120 });
  });
});

describe('bpSeries / bpStats', () => {
  test('top and bottom lines always have the same days', () => {
    const rs = [bp(15, 7, 130, 85), bp(13, 7, 120, 78), sugar(14, 7, 100)];
    const s = bpSeries(rs, 7, now);
    expect(s.systolic.map((p) => p.label)).toEqual(s.diastolic.map((p) => p.label));
    expect(s.systolic.map((p) => p.value)).toEqual([120, 130]);
    expect(s.diastolic.map((p) => p.value)).toEqual([78, 85]);
  });

  test('no BP → null stats', () => {
    expect(bpStats([sugar(15, 7, 100)], 7, now)).toBeNull();
  });
});

describe('chart summaries (read aloud by screen readers)', () => {
  test('glucose with readings', () => {
    expect(glucoseSummary('fasting', { count: 6, average: 112, min: 98, max: 125 }, 7)).toBe(
      'In the last 7 days, your average blood sugar before eating was 112 (6 readings). Highest 125, lowest 98.',
    );
  });
  test('glucose with one reading has no highest/lowest', () => {
    expect(glucoseSummary('afterMeal', { count: 1, average: 150, min: 150, max: 150 }, 30)).toBe(
      'In the last 30 days, your average blood sugar 2 hours after a meal was 150 (1 reading).',
    );
  });
  test('no readings', () => {
    expect(glucoseSummary('fasting', null, 7)).toBe('In the last 7 days, no blood sugar readings before eating.');
    expect(bpSummary(null, 30)).toBe('In the last 30 days, no blood pressure readings.');
  });
  test('blood pressure', () => {
    const s = bpStats([bp(15, 7, 130, 85), bp(14, 7, 126, 79)], 7, now);
    expect(bpSummary(s, 7)).toBe(
      'In the last 7 days, your average blood pressure was 128/82 (2 readings). Highest top number 130, lowest 126.',
    );
  });
});

describe('greeting', () => {
  test.each([
    [6, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [16, 'Good afternoon'],
    [17, 'Good evening'],
    [23, 'Good evening'],
  ])('%i:00 → %s', (h, expected) => {
    expect(greeting(new Date(2026, 5, 15, h, 30))).toBe(expected);
  });
});
