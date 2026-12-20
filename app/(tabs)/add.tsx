import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/AppText';
import { ReadingForm } from '../../src/components/ReadingForm';
import { Screen, type ScrollHandle } from '../../src/components/Screen';
import { useData } from '../../src/data/DataContext';
import { useT } from '../../src/data/PrefsContext';
import { describeReading, formatTime } from '../../src/logic/format';
import { openSafetyAlertIfNeeded } from '../../src/navigation/safetyAlert';
import { spacing, statusColors } from '../../src/theme';
import type { NewReading } from '../../src/types';

export default function AddScreen() {
  const router = useRouter();
  const f = useT().form;
  const { addReading } = useData();
  const scrollRef = useRef<ScrollHandle>(null);
  // Changing the key gives a fresh, empty form after each save.
  const [formKey, setFormKey] = useState(0);
  const [saved, setSaved] = useState<NewReading | null>(null);

  const handleSubmit = async (value: NewReading) => {
    await addReading(value);
    setSaved(value);
    setFormKey((k) => k + 1);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    AccessibilityInfo.announceForAccessibility(f.savedAnnounce(describeReading(value)));

    // Very high or very low readings: show the full-screen safety message.
    openSafetyAlertIfNeeded(router, value);
  };

  return (
    <Screen scrollRef={scrollRef}>
      {saved ? (
        <View style={styles.saved} accessibilityLiveRegion="polite">
          <AppText variant="title" style={styles.savedTitle}>
            {f.saved}
          </AppText>
          <AppText>{describeReading(saved)}</AppText>
          <AppText variant="muted">{f.savedAt(formatTime(new Date(saved.takenAt)))}</AppText>
        </View>
      ) : (
        <AppText variant="title">{f.addTitle}</AppText>
      )}
      <ReadingForm key={formKey} submitLabel={f.save} onSubmit={handleSubmit} onEdit={() => setSaved(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  saved: {
    borderWidth: 3,
    borderLeftWidth: 12,
    borderColor: statusColors.normal.border,
    backgroundColor: statusColors.normal.bg,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  savedTitle: { color: statusColors.normal.text },
});
