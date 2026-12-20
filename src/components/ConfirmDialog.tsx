import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useT } from '../data/PrefsContext';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';
import { BigButton } from './BigButton';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  /** Red button for things that delete data. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * "Are you sure?" with BIG buttons. The phone's built-in pop-ups have small
 * buttons (especially on Android), so we use this instead.
 * "Cancel" comes first and is the safe choice.
 */
export function ConfirmDialog({ visible, title, message, confirmLabel, destructive, onConfirm, onCancel }: Props) {
  const tr = useT();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.box} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.content}>
            <AppText variant="heading">{title}</AppText>
            <AppText>{message}</AppText>
            <BigButton variant="secondary" label={tr.common.cancel} onPress={onCancel} />
            <BigButton variant={destructive ? 'danger' : 'primary'} label={confirmLabel} onPress={onConfirm} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  box: { maxHeight: '90%', backgroundColor: colors.background, borderRadius: 16 },
  content: { padding: spacing.lg, gap: spacing.lg },
});
