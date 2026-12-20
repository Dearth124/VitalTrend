import { StyleSheet, View } from 'react-native';
import { useT } from '../data/PrefsContext';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';
import { BigButton } from './BigButton';

interface Props {
  text: string;
  /** Shows a big "Undo" button when given. */
  onUndo?: () => void;
  onClose: () => void;
}

/**
 * A message pinned to the bottom of the screen, e.g. "Reading deleted [Undo]".
 * It does NOT disappear by itself, so nobody has to rush to tap Undo.
 */
export function MessageBar({ text, onUndo, onClose }: Props) {
  const tr = useT();
  return (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      <AppText variant="label" style={styles.text}>
        {text}
      </AppText>
      <View style={styles.buttons}>
        {onUndo ? (
          <View style={styles.button}>
            <BigButton label={tr.common.undo} onPress={onUndo} />
          </View>
        ) : null}
        <View style={styles.button}>
          <BigButton variant="secondary" label={tr.common.ok} onPress={onClose} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 3,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  text: { color: colors.text },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  button: { flexGrow: 1, minWidth: 140 },
});
