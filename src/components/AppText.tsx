import { StyleSheet, Text, type TextProps } from 'react-native';
import { useTextScale } from '../data/PrefsContext';
import { colors, fontSize } from '../theme';

type Variant = 'body' | 'muted' | 'small' | 'label' | 'heading' | 'title' | 'value' | 'number';

/** [size in points, line height as a multiple of size] for each kind of text. */
const SIZES: Record<Variant, [number, number]> = {
  body: [fontSize.body, 1.4],
  muted: [fontSize.body, 1.4],
  small: [fontSize.small, 1.4],
  label: [fontSize.label, 1.3],
  heading: [fontSize.heading, 1.3],
  title: [fontSize.title, 1.25],
  value: [fontSize.value, 1.25],
  number: [fontSize.number, 1.2],
};

/**
 * All text in the app goes through here so sizes stay big and consistent.
 * Sizes grow with the in-app "Text size" setting AND the phone's own setting.
 */
export function AppText({ variant = 'body', style, ...rest }: TextProps & { variant?: Variant }) {
  const scale = useTextScale();
  const [size, lh] = SIZES[variant];
  return (
    <Text
      accessibilityRole={variant === 'heading' || variant === 'title' ? 'header' : undefined}
      style={[styles.base, styles[variant], { fontSize: size * scale, lineHeight: size * scale * lh }, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colors.text },
  body: {},
  muted: { color: colors.textMuted },
  small: { color: colors.textMuted },
  label: { fontWeight: '600' },
  heading: { fontWeight: '700' },
  title: { fontWeight: '700' },
  value: { fontWeight: '700' },
  number: { fontWeight: '700' },
});
