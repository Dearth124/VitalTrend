import { Pressable, StyleSheet, Text } from 'react-native';
import { useTextScale } from '../data/PrefsContext';
import { colors, fontSize, minTouch, spacing } from '../theme';

type Variant = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  /** Extra words for screen readers, e.g. "Opens the phone app". */
  accessibilityHint?: string;
  /** What screen readers say instead of the label, e.g. "Edit reading from today at 8:15 AM". */
  accessibilityLabel?: string;
  /** Extra-big, for the main action on a screen ("+ Add Reading"). */
  huge?: boolean;
}

/** The only button style in the app: big, high-contrast, with a clear label. */
export function BigButton({
  label,
  onPress,
  variant = 'primary',
  disabled,
  accessibilityHint,
  accessibilityLabel,
  huge,
}: Props) {
  const scale = useTextScale();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        huge && styles.huge,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.text,
          huge && styles.hugeText,
          variant === 'secondary' && styles.secondaryText,
          scale !== 1 && { fontSize: (huge ? 30 : fontSize.button) * scale, lineHeight: (huge ? 38 : fontSize.button * 1.3) * scale },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouch + 8,
    minWidth: minTouch,
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.background, borderColor: colors.primary },
  danger: { backgroundColor: colors.danger, borderColor: colors.danger },
  huge: { minHeight: 88, borderRadius: 16 },
  hugeText: { fontSize: 30, lineHeight: 38 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
  text: {
    color: colors.onPrimary,
    fontSize: fontSize.button,
    lineHeight: fontSize.button * 1.3,
    fontWeight: '700',
    textAlign: 'center',
  },
  secondaryText: { color: colors.primary },
});
