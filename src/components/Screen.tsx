import type { ComponentRef, ReactNode, RefObject } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme';

/** What a screen's scroll ref points at (lets a screen jump back to the top). */
export type ScrollHandle = ComponentRef<typeof ScrollView>;

/**
 * Every screen scrolls, so nothing gets cut off when the phone's text size
 * is set very large. It also moves up out of the way of the keyboard.
 */
export function Screen({
  children,
  scrollRef,
}: {
  children: ReactNode;
  scrollRef?: RefObject<ScrollHandle | null>;
}) {
  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl * 2, gap: spacing.lg },
});
