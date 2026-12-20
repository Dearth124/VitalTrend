import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../src/components/AppText';
import { BigButton } from '../src/components/BigButton';
import { alertContent, parseAlertTypes } from '../src/content/alertText';
import { useT } from '../src/data/PrefsContext';
import { formatGlucose, glucoseUnitLabel } from '../src/logic/units';
import { colors, spacing, statusColors } from '../src/theme';

/**
 * Full-screen safety message. The user must tap "I understand" to close it.
 * It tells the user to call emergency services. No phone number is shown,
 * because emergency numbers differ from country to country.
 */
export default function SafetyAlertScreen() {
  const router = useRouter();
  const tr = useT();
  const params = useLocalSearchParams<{ types?: string; glucose?: string; systolic?: string; diastolic?: string }>();
  const alerts = parseAlertTypes(params.types);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // The reading arrives in mg/dL / mmHg; sugar is shown in the user's unit.
  const valueFor = (type: string) => {
    if (type === 'bpSevere') return `${params.systolic}/${params.diastolic} ${tr.units.mmHg}`;
    const mgdl = Number(params.glucose);
    return Number.isFinite(mgdl) ? `${formatGlucose(mgdl)} ${glucoseUnitLabel()}` : '';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title" style={styles.important} accessibilityRole="header">
          {tr.alert.important}
        </AppText>

        {alerts.map((type) => {
          const c = alertContent(type);
          return (
            <View key={type} style={styles.block}>
              <AppText variant="heading">{c.title}</AppText>
              <AppText variant="number">{valueFor(type)}</AppText>
              {c.steps.map((s) => (
                <AppText key={s}>{s}</AppText>
              ))}
              <AppText variant="label">{c.urgent}</AppText>
            </View>
          );
        })}

        <BigButton label={tr.alert.iUnderstand} onPress={close} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xl * 2 },
  important: { color: statusColors.doctor.text },
  block: {
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 3,
    borderLeftWidth: 12,
    borderRadius: 12,
    borderColor: statusColors.doctor.border,
    backgroundColor: statusColors.doctor.bg,
  },
});
