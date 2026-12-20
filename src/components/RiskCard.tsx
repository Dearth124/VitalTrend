import { StyleSheet, View } from 'react-native';
import type { CardText } from '../content/riskText';
import { useT } from '../data/PrefsContext';
import type { RiskLevel } from '../logic/risk';
import { colors, levelColors, spacing } from '../theme';
import { AppText } from './AppText';

/**
 * One risk card. Color is never the only signal: the icon and the word
 * ("✓ Low", "⚠ Moderate", "❗ High") are always shown too.
 */
export function RiskCard({ text, level }: { text: CardText; level: RiskLevel | null }) {
  const tr = useT();
  const c = level ? levelColors[level] : { bg: colors.surface, border: colors.border, text: colors.text };
  const spoken = [
    text.title,
    text.levelWord ? tr.risk.levelSpoken(text.levelWord) : '',
    text.body,
    text.reasons,
    text.trendSpoken ? tr.risk.trendSpoken(text.trendSpoken) : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <View
      accessible
      accessibilityLabel={spoken}
      style={[styles.card, { backgroundColor: c.bg, borderColor: c.border }]}
    >
      <AppText variant="heading">{text.title}</AppText>
      {text.levelWord ? (
        <AppText variant="title" style={{ color: c.text }}>
          {text.icon} {text.levelWord}
        </AppText>
      ) : null}
      <AppText>{text.body}</AppText>
      {text.reasons ? <AppText>{text.reasons}</AppText> : null}
      {text.trend ? <AppText variant="label">{text.trend}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 3, borderLeftWidth: 12, borderRadius: 12, padding: spacing.md, gap: spacing.sm },
});
