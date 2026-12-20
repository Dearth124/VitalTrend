import { StyleSheet, View } from 'react-native';
import { useT } from '../data/PrefsContext';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';

// Based on American Heart Association advice for measuring blood pressure at
// home, and ADA meanings of "fasting" and "2 hours after a meal".
// The words themselves live in src/i18n (tips.bp and tips.sugar).

function TipList({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((tip, i) => (
        <View key={tip} style={styles.item}>
          <AppText variant="label" style={styles.num}>
            {i + 1}.
          </AppText>
          <AppText style={styles.text}>{tip}</AppText>
        </View>
      ))}
    </View>
  );
}

export function ReadingTips() {
  const tr = useT();
  return (
    <View style={styles.wrap}>
      <AppText variant="heading">{tr.tips.bpTitle}</AppText>
      <TipList items={tr.tips.bp} />
      <AppText variant="heading">{tr.tips.sugarTitle}</AppText>
      <TipList items={tr.tips.sugar} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  list: { gap: spacing.sm, padding: spacing.md, borderRadius: 12, backgroundColor: colors.surface },
  item: { flexDirection: 'row', gap: spacing.sm },
  num: { minWidth: 32 },
  text: { flex: 1 },
});
