import { METRIC_LIMITS, profileSummary, profileToInput, validateProfile, type ProfileInput } from '../src/logic/profile';
import { setLanguage } from '../src/i18n';
import { EMPTY_PROFILE } from '../src/types';

const blank: ProfileInput = {
  age: '',
  bmiMode: 'calc',
  units: 'metric',
  feet: '',
  inches: '',
  weight: '',
  heightCm: '',
  weightKg: '',
  bmi: '',
  smoker: null,
  familyHistory: null,
};
const check = (patch: Partial<ProfileInput>) => validateProfile({ ...blank, ...patch });

afterEach(() => setLanguage('en'));

describe('profile in centimeters and kilograms', () => {
  test('170 cm and 70 kg → BMI 24.2, saved as inches and pounds', () => {
    const r = check({ heightCm: '170', weightKg: '70' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.bmi).toBe(24.2);
      expect(r.value.heightInches).toBeCloseTo(66.93, 2);
      expect(r.value.weightPounds).toBeCloseTo(154.32, 2);
    }
  });

  test('a decimal weight is fine (72.5 kg), and "72,5" too', () => {
    expect(check({ heightCm: '165', weightKg: '72.5' }).ok).toBe(true);
    expect(check({ heightCm: '165', weightKg: '72,5' }).ok).toBe(true);
  });

  test('height without weight, and the other way round', () => {
    const a = check({ heightCm: '170' });
    expect(!a.ok && a.errors.weightKg).toBe('Please also type your weight.');
    const b = check({ weightKg: '70' });
    expect(!b.ok && b.errors.heightCm).toBe('Please also type your height.');
  });

  test('limits are converted from the inch/pound limits', () => {
    expect(METRIC_LIMITS.heightCm).toEqual({ min: 92, max: 243 });
    expect(METRIC_LIMITS.weightKg).toEqual({ min: 23, max: 317 });
    expect(check({ heightCm: '50', weightKg: '70' }).ok).toBe(false);
    expect(check({ heightCm: '170', weightKg: '400' }).ok).toBe(false);
  });

  test('round trip: saved → metric form → saved keeps the same cm and kg', () => {
    const r = check({ heightCm: '170', weightKg: '70', age: '68' });
    if (!r.ok) throw new Error('should be valid');
    const again = profileToInput(r.value, 'metric');
    expect(again.heightCm).toBe('170');
    expect(again.weightKg).toBe('70');
  });

  test('summary in metric and in imperial', () => {
    const p = { ...EMPTY_PROFILE, heightInches: 66.93, weightPounds: 154.32, bmi: 24.2 };
    expect(profileSummary(p, 'metric').slice(1, 3)).toEqual(['Height: 170 cm', 'Weight: 70 kg']);
    expect(profileSummary(p, 'imperial').slice(1, 3)).toEqual(['Height: 5 ft 7 in', 'Weight: 154 lb']);
  });

  test('summary in Hindi', () => {
    setLanguage('hi');
    expect(profileSummary({ ...EMPTY_PROFILE, smoker: false }, 'metric')).toContain('धूम्रपान: धूम्रपान नहीं करता/करती');
  });
});
