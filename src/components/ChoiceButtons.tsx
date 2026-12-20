import { Pressable, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, minTouch, spacing } from '../theme';
import { AppText } from './AppText';

export interface Choice<T extends string> {
  value: T;
  label: string;
  /** Smaller words under the label, e.g. "(fasting)". */
  hint?: string;
}

interface Props<T extends string> {
  label: string;
  choices: Choice<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
  error?: string;
  /** Side by side (wraps onto new lines when text is very large). */
  horizontal?: boolean;
}

/**
 * Big "pick one" buttons, stacked so they stay big at any text size.
 * The chosen one shows a filled circle AND the word "Chosen", not just a color.
 */
export function ChoiceButtons<T extends string>({
  label,
  choices,
  selected,
  onSelect,
  error,
  horizontal,
}: Props<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <AppText variant="label">{label}</AppText>
      <View style={horizontal ? styles.row : styles.wrap}>
      {choices.map((c) => {
        const isOn = c.value === selected;
        return (
          <Pressable
            key={c.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isOn }}
            accessibilityLabel={c.hint ? `${c.label} ${c.hint}` : c.label}
            onPress={() => onSelect(c.value)}
            style={({ pressed }) => [
              styles.choice,
              horizontal && styles.choiceHorizontal,
              isOn && styles.choiceOn,
              pressed && styles.pressed,
            ]}
          >
            <AppText variant="label" style={styles.dot}>
              {isOn ? '◉' : '○'}
            </AppText>
            <View style={styles.texts}>
              <AppText variant="label">{c.label}</AppText>
              {c.hint ? <AppText variant="small">{c.hint}</AppText> : null}
              {/* Under the label (not beside it), so narrow buttons never squeeze the words. */}
              {isOn ? (
                <AppText variant="small" style={styles.chosen}>
                  {t().common.chosen}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        );
      })}
      </View>
      {error ? <AppText style={styles.error}>❗ {error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // At least 180 wide (circle + room for a long word like "Español" or "Philippines"),
  // so words are never split mid-word. That gives 2 per row, or 1 per row on small phones.
  choiceHorizontal: { flexGrow: 1, flexShrink: 0, flexBasis: 180, minWidth: 180 },
  choice: {
    minHeight: minTouch + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    backgroundColor: colors.background,
  },
  choiceOn: { borderColor: colors.primary, borderWidth: 4, backgroundColor: '#E3EEFB' },
  pressed: { opacity: 0.75 },
  dot: { fontSize: 28, color: colors.primary },
  texts: { flex: 1 },
  chosen: { color: colors.primary, fontWeight: '700' },
  error: { color: colors.error, fontWeight: '600' },
});
