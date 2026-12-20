import { useState } from 'react';
import { AccessibilityInfo, Keyboard, StyleSheet, View } from 'react-native';
import { usePrefs, useT } from '../data/PrefsContext';
import { bmiFromImperial, totalInches } from '../logic/bmi';
import { profileToInput, validateProfile, type ProfileField, type ProfileInput } from '../logic/profile';
import { parseDecimal } from '../logic/validate';
import { colors, spacing } from '../theme';
import type { Profile } from '../types';
import { AppText } from './AppText';
import { BigButton } from './BigButton';
import { ChoiceButtons } from './ChoiceButtons';
import { KeypadDoneBar, NumberField } from './NumberField';

interface Props {
  initial: Profile;
  submitLabel: string;
  onSubmit: (p: Profile) => Promise<void>;
}

type YesNo = 'yes' | 'no';
const toYesNo = (v: boolean | null): YesNo | null => (v === null ? null : v ? 'yes' : 'no');

/** Live BMI preview while typing height and weight (null if not ready yet). */
function previewBmi(i: ProfileInput): number | null {
  if (i.bmiMode !== 'calc') return null;
  if (i.units === 'metric') {
    const cm = Number(i.heightCm);
    const kg = parseDecimal(i.weightKg ?? '');
    if (!cm || typeof kg !== 'number' || cm < 90 || cm > 250) return null;
    return Math.round((kg / (cm / 100) ** 2) * 10) / 10;
  }
  if (!i.feet || !i.weight) return null;
  return bmiFromImperial(totalInches(Number(i.feet), Number(i.inches || 0)), Number(i.weight));
}

/** Health profile: every question is optional. */
export function ProfileForm({ initial, submitLabel, onSubmit }: Props) {
  const tr = useT();
  const p = tr.profile;
  const { bodyUnits } = usePrefs();
  const [input, setInput] = useState<ProfileInput>(() => profileToInput(initial, bodyUnits));
  const [errors, setErrors] = useState<Partial<Record<ProfileField, string>>>({});
  const [saving, setSaving] = useState(false);

  // If the units are changed in Settings while this form is open, refill it.
  if (input.units !== bodyUnits) {
    setInput(profileToInput(initial, bodyUnits));
  }

  const set =
    <K extends keyof ProfileInput>(key: K, field?: ProfileField) =>
    (value: ProfileInput[K]) => {
      setInput((i) => ({ ...i, [key]: value }));
      if (field) setErrors((e) => ({ ...e, [field]: undefined }));
    };

  const preview = previewBmi(input);

  const submit = async () => {
    Keyboard.dismiss();
    const result = validateProfile(input);
    if (!result.ok) {
      setErrors(result.errors);
      AccessibilityInfo.announceForAccessibility(tr.common.notSavedAnnounce(Object.values(result.errors).join(' ')));
      return;
    }
    setSaving(true);
    try {
      await onSubmit(result.value);
    } finally {
      setSaving(false);
    }
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <View style={styles.form}>
      <KeypadDoneBar />
      <AppText variant="muted">{p.optional}</AppText>

      <NumberField label={p.age} unit={tr.units.years} value={input.age} onChangeText={set('age', 'age')} error={errors.age} />

      <View style={styles.section}>
        <AppText variant="heading">{p.heightWeight}</AppText>
        {input.bmiMode === 'calc' ? (
          <>
            <AppText variant="muted">{p.bmiExplain}</AppText>
            {input.units === 'metric' ? (
              <>
                <NumberField label={p.height} unit={tr.units.cm} value={input.heightCm ?? ''} onChangeText={set('heightCm', 'heightCm')} error={errors.heightCm} />
                <NumberField label={p.weight} unit={tr.units.kg} decimal value={input.weightKg ?? ''} onChangeText={set('weightKg', 'weightKg')} error={errors.weightKg} />
              </>
            ) : (
              <>
                <NumberField label={p.heightFeet} unit={tr.units.feet} value={input.feet} onChangeText={set('feet', 'feet')} error={errors.feet} />
                <NumberField label={p.heightInches} hint={p.inchesHint} unit={tr.units.inches} value={input.inches} onChangeText={set('inches', 'inches')} error={errors.inches} />
                <NumberField label={p.weight} unit={tr.units.pounds} value={input.weight} onChangeText={set('weight', 'weight')} error={errors.weight} />
              </>
            )}
            {preview !== null ? <AppText variant="label">{p.yourBmi(String(preview))}</AppText> : null}
            <BigButton variant="secondary" label={p.knowBmi} onPress={() => set('bmiMode')('typed')} />
          </>
        ) : (
          <>
            <NumberField label={p.bmi} hint={p.bmiHint} unit="" decimal value={input.bmi} onChangeText={set('bmi', 'bmi')} error={errors.bmi} />
            <BigButton variant="secondary" label={p.useHeightWeight} onPress={() => set('bmiMode')('calc')} />
          </>
        )}
      </View>

      <ChoiceButtons<YesNo>
        label={p.smokeQ}
        choices={[
          { value: 'no', label: p.nonSmoker },
          { value: 'yes', label: p.smoker },
        ]}
        selected={toYesNo(input.smoker)}
        onSelect={(v) => set('smoker')(v === 'yes')}
      />

      <ChoiceButtons<YesNo>
        label={p.familyQ}
        choices={[
          { value: 'no', label: p.none },
          { value: 'yes', label: p.familyYes, hint: p.familyHint },
        ]}
        selected={toYesNo(input.familyHistory)}
        onSelect={(v) => set('familyHistory')(v === 'yes')}
      />

      {hasErrors ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite">
          <AppText variant="label" style={{ color: colors.error }}>
            {tr.common.notSavedYet}
          </AppText>
          <AppText>{tr.common.checkMarked}</AppText>
        </View>
      ) : null}

      <BigButton label={saving ? tr.common.saving : submitLabel} onPress={submit} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  section: { gap: spacing.md, padding: spacing.md, borderRadius: 12, backgroundColor: colors.surface },
  errorBox: {
    borderWidth: 3,
    borderColor: colors.error,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
    backgroundColor: '#FDE8E8',
  },
});
