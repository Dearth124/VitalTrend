import { Redirect, Tabs } from 'expo-router';
import { usePrefs, useT } from '../../src/data/PrefsContext';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize } from '../../src/theme';

/** Tab icons are emoji with a word label underneath (never an icon alone). */
function TabIcon({ symbol }: { symbol: string }) {
  return (
    <Text style={{ fontSize: 26 }} importantForAccessibility="no" accessibilityElementsHidden>
      {symbol}
    </Text>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { onboarded } = usePrefs();
  const tr = useT();
  // First launch: show the welcome screens before anything else.
  if (!onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: fontSize.small, fontWeight: '700' },
        tabBarStyle: { height: 76 + insets.bottom, paddingTop: 8, paddingBottom: insets.bottom + 8 },
        tabBarItemStyle: { minHeight: 56 },
        headerTitleStyle: { fontSize: fontSize.heading, fontWeight: '700' },
        headerTitleAlign: 'center',
      }}
    >
      <Tabs.Screen name="index" options={{ title: tr.tabs.home, tabBarIcon: () => <TabIcon symbol="🏠" /> }} />
      <Tabs.Screen name="add" options={{ title: tr.tabs.add, tabBarIcon: () => <TabIcon symbol="➕" /> }} />
      <Tabs.Screen name="history" options={{ title: tr.tabs.history, tabBarIcon: () => <TabIcon symbol="📋" /> }} />
      <Tabs.Screen name="settings" options={{ title: tr.tabs.settings, tabBarIcon: () => <TabIcon symbol="⚙️" /> }} />
    </Tabs>
  );
}
