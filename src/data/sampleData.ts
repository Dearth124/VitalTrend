import type { NewReading } from '../types';

/**
 * Demo readings for the last `days` days (only reachable from Settings).
 * Uses a fixed "random" sequence so the same data comes out every time.
 * Pattern: a morning "before eating" sugar + BP, and an evening
 * "after a meal" sugar every other day. Numbers drift slightly upward.
 */
export function generateSampleReadings(now: Date = new Date(), days = 30): NewReading[] {
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const between = (lo: number, hi: number) => Math.round(lo + rand() * (hi - lo));

  const out: NewReading[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const drift = Math.round(((days - d) / days) * 8); // slow upward drift
    const morning = new Date(now);
    morning.setDate(now.getDate() - d);
    morning.setHours(7, between(0, 45), 0, 0);
    if (morning.getTime() > now.getTime()) continue; // never create future readings

    const systolic = between(118, 136) + drift;
    out.push({
      takenAt: morning.toISOString(),
      glucose: between(92, 112) + drift,
      glucoseContext: 'fasting',
      systolic,
      diastolic: Math.min(between(74, 86), systolic - 30),
    });

    if (d % 2 === 0) {
      const evening = new Date(morning);
      evening.setHours(19, between(0, 45), 0, 0);
      if (evening.getTime() <= now.getTime()) {
        out.push({
          takenAt: evening.toISOString(),
          glucose: between(125, 160) + drift,
          glucoseContext: 'afterMeal',
          systolic: null,
          diastolic: null,
        });
      }
    }
  }
  return out;
}
