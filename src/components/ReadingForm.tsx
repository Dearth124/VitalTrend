import { useState, type ReactNode } from 'react';
import { AccessibilityInfo, Keyboard, StyleSheet, View } from 'react-native';
import { usePrefs, useT } from '../data/PrefsContext';
import { formatGlucose, glucoseUnitLabel } from '../logic/units';
import { validateReading, type ReadingField } from '../logic/validate';
import { colors, spacing } from '../theme';
import type { GlucoseContext, NewReading, Reading } from '../types';
import { AppText } from './AppText';
import { BigButton } from './BigButton';
import { ChoiceButtons } from './ChoiceButtons';
import { DateTimeRow } from './DateTimeRow';
import { KeypadDoneBar, NumberField } from './NumberField';

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="heading">{title}</AppText>
      <AppText variant="muted">{hint}</AppText>
      {children}
    </View>
  );
}

interface Props {
  /** Pass a reading to edit it; leave empty to add a new one. */
  initial?: Reading;
  submitLabel: string;
  onSubmit: (value: NewReading) => Promise<void>;
  /** Called whenever the user changes anything (used to hide "Saved ✓"). */
  onEdit?: () => void;
}

/** The Add / Edit form. Used by the Add tab and the Edit screen. */
export function ReadingForm({ initial, submitLabel, onSubmit, onEdit }: Props) {
  const tr = useT();
  const f = tr.form;
  const { glucoseUnit } = usePrefs();
  // Blood sugar is typed in the user's unit (mg/dL or mmol/L).
  const [glucose, setGlucose] = useState(initial?.glucose != null ? formatGlucose(initial.glucose) : '');
  const [context, setContext] = useState<GlucoseContext | null>(initial?.glucoseContext ?? null);
  const [systolic, setSystolic] = useState(initial?.systolic?.toString() ?? '');
  const [diastolic, setDiastolic] = useState(initial?.diastolic?.toString() ?? '');
  // null = "right now": the exact time is taken when Save is tapped.
  const [takenAt, setTakenAt] = useState<Date | null>(initial ? new Date(initial.takenAt) : null);
  const [errors, setErrors] = useState<Partial<Record<ReadingField, string>>>({});
  const [saving, setSaving] = useState(false);

  /** Wraps a setter so changing a field also clears its error message. */
  const edit =
    <T,>(set: (v: T) => void, field: ReadingField) =>
    (v: T) => {
      set(v);
      onEdit?.();
      setErrors((e) => {
        const { [field]: _removed, form: _form, ...rest } = e;
        return rest;
      });
    };

  const submit = async () => {
    Keyboard.dismiss();
    const result = validateReading(
      { glucose, glucoseContext: context, systolic, diastolic, takenAt: takenAt ?? new Date() },
      new Date(),
      glucoseUnit,
    );
    if (!result.ok) {
      setErrors(result.errors);
      AccessibilityInfo.announceForAccessibility(tr.common.notSavedAnnounce(Object.values(result.errors).join(' ')));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSubmit(result.value);
    } catch {
      setErrors({ form: f.saveError });
    } finally {
      setSaving(false);
    }
  };

  const fieldErrorCount = Object.keys(errors).filter((k) => k !== 'form').length;

  return (
    <View style={styles.form}>
      <KeypadDoneBar />
      <DateTimeRow value={takenAt} onChange={edit(setTakenAt, 'takenAt')} error={errors.takenAt} />

      <Section title={tr.reading.bloodSugar} hint={f.sugarSkip}>
        <NumberField
          label={tr.reading.bloodSugar}
          unit={glucoseUnitLabel(glucoseUnit)}
          decimal={glucoseUnit === 'mmol'}
          value={glucose}
          onChangeText={edit(setGlucose, 'glucose')}
          error={errors.glucose}
        />
        <ChoiceButtons<GlucoseContext>
          label={f.whenChecked}
          choices={[
            { value: 'fasting', label: f.beforeEating, hint: f.fastingHint },
            { value: 'afterMeal', label: f.afterMealChoice },
          ]}
          selected={context}
          onSelect={edit(setContext, 'glucoseContext')}
          error={errors.glucoseContext}
        />
      </Section>

      <Section title={tr.reading.bloodPressure} hint={f.bpSkip}>
        <NumberField
          label={f.topNumber}
          hint={f.systolicHint}
          unit={tr.units.mmHg}
          value={systolic}
          onChangeText={edit(setSystolic, 'systolic')}
          error={errors.systolic}
        />
        <NumberField
          label={f.bottomNumber}
          hint={f.diastolicHint}
          unit={tr.units.mmHg}
          value={diastolic}
          onChangeText={edit(setDiastolic, 'diastolic')}
          error={errors.diastolic}
        />
      </Section>

      {errors.form || fieldErrorCount > 0 ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite">
          <AppText variant="label" style={styles.errorText}>
            {tr.common.notSavedYet}
          </AppText>
          <AppText>{errors.form ?? tr.common.checkMarked}</AppText>
        </View>
      ) : null}

      <BigButton label={saving ? tr.common.saving : submitLabel} onPress={submit} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  section: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  errorBox: {
    borderWidth: 3,
    borderColor: colors.error,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
    backgroundColor: '#FDE8E8',
  },
  errorText: { color: colors.error },
});
