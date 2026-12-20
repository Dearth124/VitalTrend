import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import { useT } from '../data/PrefsContext';
import { localeTag } from '../i18n';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';
import { BigButton } from './BigButton';

interface Props {
  label: string;
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
}

/** A big button that opens the phone's time picker. */
export function TimePickerButton({ label, hour, minute, onChange }: Props) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const value = new Date();
  value.setHours(hour, minute, 0, 0);
  const [draft, setDraft] = useState(value);

  const start = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'time',
        is24Hour: false,
        onChange: (e, picked) => {
          if (e.type === 'set' && picked) onChange(picked.getHours(), picked.getMinutes());
        },
      });
    } else {
      setDraft(value);
      setOpen(true);
    }
  };

  return (
    <>
      <BigButton variant="secondary" label={label} onPress={start} />
      {Platform.OS === 'ios' ? (
        <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
          <View style={styles.backdrop}>
            <View style={styles.sheet}>
              <AppText variant="heading">{tr.form.pickTime}</AppText>
              <DateTimePicker
                value={draft}
                mode="time"
                display="spinner"
                themeVariant="light"
                locale={localeTag()}
                onChange={(_e, picked) => picked && setDraft(picked)}
              />
              <BigButton
                label={tr.common.done}
                onPress={() => {
                  onChange(draft.getHours(), draft.getMinutes());
                  setOpen(false);
                }}
              />
              <BigButton variant="secondary" label={tr.common.cancel} onPress={() => setOpen(false)} />
            </View>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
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
