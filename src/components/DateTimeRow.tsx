import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import { useT } from '../data/PrefsContext';
import { localeTag } from '../i18n';
import { formatWhen } from '../logic/format';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';
import { BigButton } from './BigButton';

type Mode = 'date' | 'time';

/** Keep the time when the date changes, and the date when the time changes. */
function merge(base: Date, picked: Date, mode: Mode): Date {
  const d = new Date(base);
  if (mode === 'date') d.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  else d.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return d;
}

interface Props {
  /** null means "right now" (the time is filled in when Save is tapped). */
  value: Date | null;
  onChange: (d: Date) => void;
  error?: string;
}

export function DateTimeRow({ value, onChange, error }: Props) {
  const tr = useT();
  const f = tr.form;
  const [iosMode, setIosMode] = useState<Mode | null>(null);
  const [draft, setDraft] = useState(new Date());

  const open = (mode: Mode) => {
    const base = value ?? new Date();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: base,
        mode,
        is24Hour: false,
        maximumDate: mode === 'date' ? new Date() : undefined,
        onChange: (e: DateTimePickerEvent, picked?: Date) => {
          if (e.type === 'set' && picked) onChange(merge(base, picked, mode));
        },
      });
    } else {
      setDraft(base);
      setIosMode(mode);
    }
  };

  const shown = value ? formatWhen(value) : f.rightNow;

  return (
    <View style={styles.wrap}>
      <AppText variant="label">{f.when}</AppText>
      <AppText variant="heading" accessibilityLabel={`${f.when}: ${shown}`}>
        {shown}
      </AppText>
      {error ? <AppText style={styles.error}>❗ {error}</AppText> : null}
      <BigButton variant="secondary" label={f.changeDate} onPress={() => open('date')} />
      <BigButton variant="secondary" label={f.changeTime} onPress={() => open('time')} />

      {/* iPhone: the picker appears in a sheet with a big Done button. */}
      {Platform.OS === 'ios' ? (
        <Modal visible={iosMode !== null} transparent animationType="none" onRequestClose={() => setIosMode(null)}>
          <View style={styles.backdrop}>
            <View style={styles.sheet}>
              <AppText variant="heading">{iosMode === 'date' ? f.pickDate : f.pickTime}</AppText>
              {iosMode ? (
                <DateTimePicker
                  value={draft}
                  mode={iosMode}
                  display={iosMode === 'date' ? 'inline' : 'spinner'}
                  maximumDate={iosMode === 'date' ? new Date() : undefined}
                  themeVariant="light"
                  locale={localeTag()}
                  onChange={(_e, picked) => picked && setDraft(picked)}
                />
              ) : null}
              <BigButton
                label={tr.common.done}
                onPress={() => {
                  if (iosMode) onChange(merge(value ?? new Date(), draft, iosMode));
                  setIosMode(null);
                }}
              />
              <BigButton variant="secondary" label={tr.common.cancel} onPress={() => setIosMode(null)} />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  error: { color: colors.error, fontWeight: '600' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: colors.background,
    padding: spacing.md,
    paddingBottom: spacing.xl * 1.5,
    gap: spacing.md,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
});
