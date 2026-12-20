/** "fasting" = before eating; "afterMeal" = about 2 hours after a meal. */
export type GlucoseContext = 'fasting' | 'afterMeal';

/** One saved reading. Blood sugar and blood pressure are each optional. */
export interface Reading {
  id: number;
  /** When the reading was taken, as an ISO 8601 string (date + time). */
  takenAt: string;
  glucose: number | null;
  glucoseContext: GlucoseContext | null;
  systolic: number | null; // top number
  diastolic: number | null; // bottom number
}

/** A reading before it is saved (no id yet). */
export type NewReading = Omit<Reading, 'id'>;

export interface Profile {
  age: number | null;
  /** Either typed in, or worked out from height and weight. */
  bmi: number | null;
  heightInches: number | null;
  weightPounds: number | null;
  smoker: boolean | null;
  /** Diabetes or heart disease in a parent, brother or sister. */
  familyHistory: boolean | null;
}

export const EMPTY_PROFILE: Profile = {
  age: null,
  bmi: null,
  heightInches: null,
  weightPounds: null,
  smoker: null,
  familyHistory: null,
};
