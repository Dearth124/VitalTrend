import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { AccessibilityInfo, SectionList, StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { MessageBar } from '../../src/components/MessageBar';
import { Screen } from '../../src/components/Screen';
import { StatusBadge } from '../../src/components/StatusBadge';
import { useData } from '../../src/data/DataContext';
import { usePrefs, useT } from '../../src/data/PrefsContext';
import { contextLabel, describeReading, formatTime, formatWhen } from '../../src/logic/format';
import { groupByDay, readingStatuses } from '../../src/logic/history';
import { formatGlucose, glucoseUnitLabel } from '../../src/logic/units';
import { colors, spacing } from '../../src/theme';
import type { Reading } from '../../src/types';

function ReadingItem({
  reading,
  onEdit,
  onDelete,
}: {
  reading: Reading;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const tr = useT();
  const s = readingStatuses(reading);
  const when = formatWhen(new Date(reading.takenAt));
  return (
    <View style={styles.card}>
      <AppText variant="label">{formatTime(new Date(reading.takenAt))}</AppText>

      {reading.glucose !== null ? (
        <View style={styles.part}>
          <AppText variant="muted">
            {tr.reading.bloodSugar}
            {reading.glucoseContext ? `, ${contextLabel(reading.glucoseContext)}` : ''}
          </AppText>
          <AppText variant="value">
            {formatGlucose(reading.glucose)} <AppText variant="muted">{glucoseUnitLabel()}</AppText>
          </AppText>
          {s.glucose ? <StatusBadge status={s.glucose.status} detail={s.glucose.label} /> : null}
        </View>
      ) : null}

      {reading.systolic !== null && reading.diastolic !== null ? (
        <View style={styles.part}>
          <AppText variant="muted">{tr.reading.bpTopBottom}</AppText>
          <AppText variant="value">
            {reading.systolic}/{reading.diastolic} <AppText variant="muted">{tr.units.mmHg}</AppText>
          </AppText>
          {s.bp ? <StatusBadge status={s.bp.status} detail={s.bp.label} /> : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        <View style={styles.action}>
          <BigButton variant="secondary" label={tr.history.edit} accessibilityLabel={tr.history.editLabel(when)} onPress={onEdit} />
        </View>
        <View style={styles.action}>
          <BigButton
            variant="secondary"
            label={tr.history.delete}
            accessibilityLabel={tr.history.deleteLabel(when)}
            onPress={onDelete}
          />
        </View>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const router = useRouter();
  const tr = useT();
  const hs = tr.history;
  const { language, glucoseUnit } = usePrefs();
  const { readings, loaded, deleteReading, restoreReading, notice, setNotice } = useData();
  // Day titles ("Today", "Mon, Jun 8") follow the language.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sections = useMemo(() => groupByDay(readings), [readings, language]);
  const [toDelete, setToDelete] = useState<Reading | null>(null);
  const [lastDeleted, setLastDeleted] = useState<Reading | null>(null);

  // Leaving this tab clears the Undo bar and any message.
  useFocusEffect(
    useCallback(
      () => () => {
        setLastDeleted(null);
        setNotice(null);
      },
      [setNotice],
    ),
  );

  const confirmDelete = async () => {
    if (!toDelete) return;
    const id = toDelete.id;
    setToDelete(null);
    const removed = await deleteReading(id);
    setNotice(null);
    setLastDeleted(removed);
    AccessibilityInfo.announceForAccessibility(hs.deletedAnnounce);
  };

  const undo = async () => {
    if (!lastDeleted) return;
    await restoreReading(lastDeleted);
    setLastDeleted(null);
    setNotice(hs.broughtBack);
    AccessibilityInfo.announceForAccessibility(hs.broughtBackAnnounce);
  };

  if (loaded && readings.length === 0 && !lastDeleted) {
    return (
      <Screen>
        <AppText variant="title">{hs.title}</AppText>
        <AppText>{hs.empty}</AppText>
        <BigButton label={tr.home.addReading} onPress={() => router.navigate('/add')} />
      </Screen>
    );
  }

  return (
    <View style={styles.page}>
      <SectionList
        sections={sections}
        keyExtractor={(r) => String(r.id)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        // Redraw the cards when the language or units change.
        extraData={`${language}-${glucoseUnit}`}
        ListHeaderComponent={<AppText variant="title">{hs.title}</AppText>}
        renderSectionHeader={({ section }) => (
          <AppText variant="heading" style={styles.dayHeader}>
            {section.title}
          </AppText>
        )}
        renderItem={({ item }) => (
          <ReadingItem
            reading={item}
            onEdit={() => router.push({ pathname: '/edit/[id]', params: { id: String(item.id) } })}
            onDelete={() => setToDelete(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      />

      {lastDeleted ? (
        <MessageBar text={hs.deleted} onUndo={undo} onClose={() => setLastDeleted(null)} />
      ) : notice ? (
        <MessageBar text={notice} onClose={() => setNotice(null)} />
      ) : null}

      <ConfirmDialog
        visible={toDelete !== null}
        title={hs.confirmTitle}
        message={toDelete ? `${describeReading(toDelete)}\n${formatWhen(new Date(toDelete.takenAt))}` : ''}
        confirmLabel={hs.delete}
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, paddingBottom: spacing.xl * 2 },
  dayHeader: { marginTop: spacing.lg, marginBottom: spacing.sm },
  card: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  part: { gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  action: { flexGrow: 1, minWidth: 140 },
});
