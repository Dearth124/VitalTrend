import {
  parseDecimal,
  profileSummary,
  profileToInput,
  validateProfile,
  type ProfileInput,
} from '../src/logic/profile';
import { EMPTY_PROFILE } from '../src/types';

const blank: ProfileInput = {
  age: '',
  bmiMode: 'calc',
  feet: '',
  inches: '',
  weight: '',
  bmi: '',
  smoker: null,
  familyHistory: null,
};
const check = (patch: Partial<ProfileInput>) => validateProfile({ ...blank, ...patch });
const errorsOf = (patch: Partial<ProfileInput>) => {
  const r = check(patch);
  return r.ok ? {} : r.errors;
};

describe('parseDecimal', () => {
  test.each([
    ['', null],
    ['27', 27],
    ['27.5', 27.5],
    ['27.55', 'invalid'],
    ['2.7.5', 'invalid'],
    ['abc', 'invalid'],
  ])('"%s" → %p', (input, expected) => expect(parseDecimal(input)).toBe(expected));
});

describe('validateProfile', () => {
  test('everything empty is fine (all optional)', () => {
    const r = check({});
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual(EMPTY_PROFILE);
  });

  test.each([
    ['17', false],
    ['18', true],
    ['120', true],
    ['121', false],
  ])('age %s → ok=%p', (age, ok) => expect(check({ age }).ok).toBe(ok));

  test('height + weight → BMI is worked out', () => {
    const r = check({ feet: '5', inches: '6', weight: '150' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.heightInches).toBe(66);
      expect(r.value.weightPounds).toBe(150);
      expect(r.value.bmi).toBe(24.2);
    }
  });

  test('empty inches counts as 0', () => {
    const r = check({ feet: '6', weight: '180' });
    expect(r.ok && r.value.heightInches).toBe(72);
  });

  test('height without weight, and weight without height', () => {
    expect(errorsOf({ feet: '5', inches: '6' }).weight).toMatch(/weight/);
    expect(errorsOf({ weight: '150' }).feet).toMatch(/height/);
  });

  test('inches over 11', () => {
    expect(errorsOf({ feet: '5', inches: '12', weight: '150' }).inches).toMatch(/0 to 11/);
  });

  test('impossible height or weight', () => {
    expect(errorsOf({ feet: '9', weight: '150' }).feet).toBeDefined();
    expect(errorsOf({ feet: '5', weight: '20' }).weight).toBeDefined();
  });

  test('typed BMI', () => {
    const r = check({ bmiMode: 'typed', bmi: '31.4' });
    expect(r.ok && r.value.bmi).toBe(31.4);
    expect(errorsOf({ bmiMode: 'typed', bmi: '5' }).bmi).toMatch(/between 10 and 80/);
  });

  test('typed mode ignores leftover height/weight', () => {
    const r = check({ bmiMode: 'typed', bmi: '25', feet: '5', weight: '150' });
    expect(r.ok && r.value.heightInches).toBeNull();
  });

  test('yes/no answers are kept', () => {
    const r = check({ smoker: true, familyHistory: false });
    expect(r.ok && r.value.smoker).toBe(true);
    expect(r.ok && r.value.familyHistory).toBe(false);
  });
});

describe('profileToInput (fills the form from a saved profile)', () => {
  test('round trip: saved → form → saved gives the same profile', () => {
    const saved = { age: 68, bmi: 25.8, heightInches: 67, weightPounds: 165, smoker: false, familyHistory: true };
    const r = validateProfile(profileToInput(saved));
    expect(r.ok && r.value).toEqual(saved);
  });

  test('a typed BMI (no height) opens in "I know my BMI" mode', () => {
    expect(profileToInput({ ...EMPTY_PROFILE, bmi: 30 }).bmiMode).toBe('typed');
  });
});

describe('profileSummary', () => {
  test('empty profile', () => {
    expect(profileSummary(EMPTY_PROFILE)).toEqual([
      'Age: not entered',
      'Height: not entered',
      'Weight: not entered',
      'BMI: not entered',
      'Smoking: not entered',
      'Family history: not entered',
    ]);
  });

  test('filled profile', () => {
    expect(
      profileSummary({ age: 68, bmi: 25.8, heightInches: 67, weightPounds: 165, smoker: true, familyHistory: false }),
    ).toEqual([
      'Age: 68',
      'Height: 5 ft 7 in',
      'Weight: 165 lb',
      'BMI: 25.8',
      'Smoking: Current smoker',
      'Family history: None',
    ]);
  });
});
