import { StyleSheet, View } from 'react-native';
import { useT } from '../data/PrefsContext';
import { contextLabel, formatWhen } from '../logic/format';
import { readingStatuses } from '../logic/history';
import { formatGlucose, glucoseUnitLabel } from '../logic/units';
import { colors, spacing } from '../theme';
import type { Reading } from '../types';
import { AppText } from './AppText';
import { StatusBadge } from './StatusBadge';

/** Top of Home: the newest reading in big numbers with its status word. */
export function LatestReading({ reading }: { reading: Reading | null }) {
  const tr = useT();
  if (!reading) {
    return (
      <View style={styles.card}>
        <AppText variant="heading">{tr.home.latestTitle}</AppText>
        <AppText>{tr.home.latestNone}</AppText>
      </View>
    );
  }
  const s = readingStatuses(reading);
  return (
    <View style={styles.card}>
      <AppText variant="heading">{tr.home.latestTitle}</AppText>
      <AppText variant="muted">{formatWhen(new Date(reading.takenAt))}</AppText>

      {reading.glucose !== null ? (
        <View style={styles.part}>
          <AppText variant="label">
            {tr.reading.bloodSugar}
            {reading.glucoseContext ? (
              <AppText variant="small"> ({contextLabel(reading.glucoseContext)})</AppText>
            ) : null}
          </AppText>
          <AppText variant="number">
            {formatGlucose(reading.glucose)} <AppText variant="muted">{glucoseUnitLabel()}</AppText>
          </AppText>
          {s.glucose ? <StatusBadge status={s.glucose.status} detail={s.glucose.label} /> : null}
        </View>
      ) : null}

      {reading.systolic !== null && reading.diastolic !== null ? (
        <View style={styles.part}>
          <AppText variant="label">
            {tr.reading.bloodPressure} <AppText variant="small">{tr.reading.topBottomHint}</AppText>
          </AppText>
          <AppText variant="number">
            {reading.systolic}/{reading.diastolic} <AppText variant="muted">{tr.units.mmHg}</AppText>
          </AppText>
          {s.bp ? <StatusBadge status={s.bp.status} detail={s.bp.label} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  part: { gap: spacing.xs, marginTop: spacing.sm },
});
