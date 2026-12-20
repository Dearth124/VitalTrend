import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { DataProvider } from '../src/data/DataContext';
import { PrefsProvider, useT } from '../src/data/PrefsContext';
import { DATABASE_NAME, migrate } from '../src/db/database';
import { configureNotifications } from '../src/notifications/reminder';
import { colors, fontSize } from '../src/theme';

configureNotifications();

/** The screens that sit above the tabs. Titles follow the chosen language. */
function Screens() {
  const tr = useT();
  const header = (title: string) => ({
    headerShown: true,
    title,
    headerBackTitle: tr.common.back,
    headerTitleStyle: { fontSize: fontSize.heading, fontWeight: '700' as const },
  });
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      <Stack.Screen name="edit/[id]" options={header(tr.headers.editReading)} />
      <Stack.Screen name="profile" options={header(tr.headers.profile)} />
      <Stack.Screen name="tips" options={header(tr.headers.tips)} />
      {/* Safety message: covers the whole screen; must be closed with its button. */}
      <Stack.Screen name="alert" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
    </Stack>
  );
}

// The outer "frame" of the app: opens the on-phone database, loads
// preferences and data for every screen.
export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
      <PrefsProvider>
        <DataProvider>
          <StatusBar style="dark" />
          {/* On a wide computer screen, keep the app phone-width and centered. */}
          <View style={Platform.OS === 'web' ? styles.webColumn : styles.fill}>
            <Screens />
          </View>
        </DataProvider>
      </PrefsProvider>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  webColumn: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
});
