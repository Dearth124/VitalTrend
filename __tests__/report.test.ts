import { buildReportHtml, escapeHtml, svgLineChart } from '../src/pdf/report';
import type { Reading } from '../src/types';
import { EMPTY_PROFILE } from '../src/types';

const now = new Date(2026, 5, 15, 20, 0);
let id = 1;
const reading = (daysAgo: number, patch: Partial<Reading>): Reading => ({
  id: id++,
  takenAt: new Date(2026, 5, 15 - daysAgo, 8, 0).toISOString(),
  glucose: null,
  glucoseContext: null,
  systolic: null,
  diastolic: null,
  ...patch,
});

describe('escapeHtml', () => {
  test('makes special characters safe', () => {
    expect(escapeHtml('<b>"Tom" & \'Jo\'</b>')).toBe('&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jo&#39;&lt;/b&gt;');
  });
});

describe('svgLineChart', () => {
  const start = new Date(2026, 5, 1);
  test('no points → empty string (chart is left out)', () => {
    expect(svgLineChart({ series: [{ name: 'x', color: '#000', points: [] }], start, end: now })).toBe('');
  });
  test('draws a line, dots and a dashed reference line', () => {
    const svg = svgLineChart({
      series: [
        {
          name: 'x',
          color: '#000',
          points: [
            { date: new Date(2026, 5, 2), value: 100, label: '6/2' },
            { date: new Date(2026, 5, 3), value: 110, label: '6/3' },
          ],
        },
      ],
      references: [100],
      start,
      end: now,
    });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('<polyline');
    expect((svg.match(/<circle/g) ?? []).length).toBe(2);
    expect(svg).toContain('stroke-dasharray');
  });
});

describe('buildReportHtml', () => {
  const readings = [
    reading(1, { glucose: 110, glucoseContext: 'fasting' }),
    reading(2, { glucose: 120, glucoseContext: 'fasting' }),
    reading(3, { systolic: 135, diastolic: 85 }),
    reading(4, { systolic: 125, diastolic: 79 }),
    reading(60, { glucose: 300, glucoseContext: 'afterMeal' }), // only in the 90-day report
  ];

  test('30-day report: averages with categories, readings table, disclaimer', () => {
    const html = buildReportHtml(readings, EMPTY_PROFILE, 30, now);
    expect(html).toContain('<b>115</b> mg/dL (A little high)');
    expect(html).toContain('<b>130/82</b> mmHg (High (stage 1))');
    expect(html).toContain('last 30 days');
    expect(html).toContain('4 readings');
    expect(html).toContain('does not diagnose');
    // The old after-meal reading is outside 30 days.
    expect(html).not.toContain('>300<');
    expect(html).toMatch(/2 hours after a meal<\/td><td colspan="3">No readings/);
  });

  test('90-day report includes older readings', () => {
    const html = buildReportHtml(readings, EMPTY_PROFILE, 90, now);
    expect(html).toContain('>300<');
    expect(html).toContain('5 readings');
  });

  test('no readings → still a valid page, no charts, no crash', () => {
    const html = buildReportHtml([], EMPTY_PROFILE, 30, now);
    expect(html).toContain('No readings in this time.');
    expect(html).not.toContain('<svg');
  });

  test('profile is included', () => {
    const html = buildReportHtml(readings, { ...EMPTY_PROFILE, age: 70, smoker: false }, 30, now);
    expect(html).toContain('Age: 70');
    expect(html).toContain('Smoking: Non-smoker');
  });

  test('wording stays cautious', () => {
    // Check only the visible words, not the page styling (which has "100%").
    const html = buildReportHtml(readings, EMPTY_PROFILE, 90, now).replace(/<style[\s\S]*?<\/style>/, '');
    expect(html).not.toMatch(/you have/i);
    expect(html).not.toMatch(/\d%/);
  });
});
