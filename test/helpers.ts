import type { GlucoseContext, Profile, Reading } from '../src/types';
import { EMPTY_PROFILE } from '../src/types';

/** A fixed "today" so tests give the same answer on any day. */
export const NOW = new Date('2026-06-15T12:00:00Z');

let nextId = 1;

export function daysAgo(days: number, hours = 0): string {
  return new Date(NOW.getTime() - (days * 24 + hours) * 60 * 60 * 1000).toISOString();
}

export function sugar(value: number, context: GlucoseContext, ago: number): Reading {
  return { id: nextId++, takenAt: daysAgo(ago), glucose: value, glucoseContext: context, systolic: null, diastolic: null };
}

export function bp(systolic: number, diastolic: number, ago: number): Reading {
  return { id: nextId++, takenAt: daysAgo(ago), glucose: null, glucoseContext: null, systolic, diastolic };
}

export function profile(p: Partial<Profile> = {}): Profile {
  return { ...EMPTY_PROFILE, ...p };
}
