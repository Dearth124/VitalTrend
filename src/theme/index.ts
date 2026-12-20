import type { Status } from '../logic/classify';
import type { RiskLevel } from '../logic/risk';

// Colors: dark text on white. Every text/background pair below meets
// WCAG AA (4.5:1) and most meet AAA (7:1).
export const colors = {
  background: '#FFFFFF',
  surface: '#F3F5F8',
  text: '#111111', // ~19:1 on white
  textMuted: '#3D4451', // ~10:1 on white
  border: '#5A6270',
  primary: '#0B4F9C', // button blue; white text on it is ~8.6:1
  onPrimary: '#FFFFFF',
  danger: '#A4161A', // white text on it is ~7.4:1
  error: '#A4161A',
};

/** Chart lines: both are dark enough to see on white (≥ 4.5:1). */
export const chartColors = {
  line1: '#0B4F9C', // dark blue: blood sugar, top number
  line2: '#A84300', // dark orange: bottom number
  reference: '#5A6270', // dashed "top of normal" line
  axis: '#5A6270',
};

/** Colored cards always ALSO show an icon and a word (never color alone). */
export const statusColors: Record<Status, { bg: string; border: string; text: string }> = {
  normal: { bg: '#E7F4EA', border: '#1E6B33', text: '#14532D' },
  watch: { bg: '#FFF4D6', border: '#8A5A00', text: '#5C3D00' },
  doctor: { bg: '#FDE8E8', border: '#B3261E', text: '#7F1D1D' },
};

export const levelColors: Record<RiskLevel, { bg: string; border: string; text: string }> = {
  low: statusColors.normal,
  moderate: statusColors.watch,
  high: statusColors.doctor,
};

/** Point sizes. Phones scale these further with the system text-size setting. */
export const fontSize = {
  small: 18, // only for secondary hints like "(fasting)"
  body: 20,
  label: 22,
  button: 24,
  heading: 26,
  title: 32,
  value: 30, // numbers in lists
  number: 40, // big numbers (latest reading, alerts)
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

/** Smallest size for anything you can tap. */
export const minTouch = 56;
