import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { ReadingForm } from '../../src/components/ReadingForm';
import { Screen } from '../../src/components/Screen';
import { useData } from '../../src/data/DataContext';
import { useT } from '../../src/data/PrefsContext';
import { openSafetyAlertIfNeeded } from '../../src/navigation/safetyAlert';
import type { NewReading } from '../../src/types';

/** Opened from History → Edit. Uses the same form as the Add screen. */
export default function EditReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const tr = useT();
  const { readings, loaded, updateReading, setNotice } = useData();
  const reading = readings.find((r) => r.id === Number(id));

  if (!reading) {
    return (
      <Screen>
        <AppText>{loaded ? tr.edit.notFound : tr.common.loading}</AppText>
        <BigButton variant="secondary" label={tr.common.goBack} onPress={() => router.back()} />
      </Screen>
    );
  }

  const handleSubmit = async (value: NewReading) => {
    await updateReading(reading.id, value);
    setNotice(tr.edit.changesSaved);
    // A dangerous value still gets the safety message. Closing it returns to History.
    if (!openSafetyAlertIfNeeded(router, value, true)) router.back();
  };

  return (
    <Screen>
      <ReadingForm initial={reading} submitLabel={tr.form.saveChanges} onSubmit={handleSubmit} />
      <BigButton variant="secondary" label={tr.common.cancel} onPress={() => router.back()} />
    </Screen>
  );
}
