import { InputAccessoryView, Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useT, useTextScale } from '../data/PrefsContext';
import { colors, fontSize, minTouch, spacing } from '../theme';
import { AppText } from './AppText';

/** iPhone number keypads have no "Done" key, so we add one above the keypad. */
export const KEYPAD_DONE_ID = 'keypad-done';

export function KeypadDoneBar() {
  const tr = useT();
  if (Platform.OS !== 'ios') return null;
  return (
    <InputAccessoryView nativeID={KEYPAD_DONE_ID}>
      <View style={styles.doneBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr.common.doneTyping}
          onPress={Keyboard.dismiss}
          style={styles.doneButton}
        >
          <Text style={styles.doneText}>{tr.common.done}</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}

interface Props {
  label: string;
  /** Smaller words after the label, e.g. "(systolic)". */
  hint?: string;
  unit: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  /** Allow one decimal point (for BMI like 27.5). */
  decimal?: boolean;
}

/**
 * Keeps digits (and one "." if decimal) so stray characters can't get in.
 * A "," (used for decimals in Spanish and other languages) becomes ".".
 */
function clean(text: string, decimal: boolean): string {
  if (!decimal) return text.replace(/[^0-9]/g, '');
  return text
    .replace(/,/g, '.')
    .replace(/[^0-9.]/g, '')
    .replace(/(\..*)\./g, '$1');
}

/** A big number box that opens the number keypad. */
export function NumberField({ label, hint, unit, value, onChangeText, error, decimal = false }: Props) {
  const scale = useTextScale();
  return (
    <View style={styles.wrap}>
      <AppText variant="label">
        {label}
        {hint ? <AppText variant="small"> {hint}</AppText> : null}
      </AppText>
      <View style={styles.row}>
        <TextInput
          value={value}
          onChangeText={(t) => onChangeText(clean(t, decimal))}
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
          inputMode={decimal ? 'decimal' : 'numeric'}
          maxLength={decimal ? 4 : 3}
          inputAccessoryViewID={KEYPAD_DONE_ID}
          accessibilityLabel={[label, hint, unit].filter(Boolean).join(', ')}
          accessibilityHint={error}
          placeholder="—"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            // Wide enough for 3 big digits; fixed so the unit stays beside it.
            { fontSize: fontSize.number * scale, width: 160 * scale },
            error ? styles.inputError : null,
          ]}
        />
        <AppText variant="label" style={styles.unit}>
          {unit}
        </AppText>
      </View>
      {error ? (
        <AppText style={styles.error} accessibilityLiveRegion="polite">
          ❗ {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  input: {
    minWidth: 150,
    minHeight: minTouch + 16,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.number,
    fontWeight: '700',
    color: colors.text,
    backgroundColor: colors.background,
  },
  inputError: { borderColor: colors.error, borderWidth: 4 },
  unit: { color: colors.textMuted },
  error: { color: colors.error, fontWeight: '600' },
  doneBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
  },
  doneButton: { minHeight: minTouch, minWidth: 100, justifyContent: 'center', alignItems: 'center' },
  doneText: { fontSize: fontSize.button, fontWeight: '700', color: colors.primary },
});
