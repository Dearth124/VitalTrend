import { StyleSheet, View } from 'react-native';
import { statusLabel } from '../content/riskText';
import { useT } from '../data/PrefsContext';
import type { Status } from '../logic/classify';
import { spacing, statusColors } from '../theme';
import { AppText } from './AppText';

/** "✓ Normal", "⚠ Watch", "❗ See your doctor": icon + word + color together. */
export function StatusBadge({ status, detail }: { status: Status; detail?: string }) {
  useT(); // redraw when the language changes
  const c = statusColors[status];
  const { icon, word } = statusLabel(status);
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.border }]}>
      <AppText variant="label" style={{ color: c.text }}>
        {icon} {word}
        {detail && detail !== word ? <AppText style={{ color: c.text }}> · {detail}</AppText> : null}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
