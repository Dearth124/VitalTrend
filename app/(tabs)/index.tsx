import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { ChoiceButtons } from '../../src/components/ChoiceButtons';
import { LatestReading } from '../../src/components/LatestReading';
import { RiskCard } from '../../src/components/RiskCard';
import { Screen } from '../../src/components/Screen';
import { TrendChart } from '../../src/components/TrendChart';
import { BP, GLUCOSE } from '../../src/config/thresholds';
import { bpSummary, glucoseSummary } from '../../src/content/chartText';
import { diabetesCardText, heartCardText } from '../../src/content/riskText';
import { useData } from '../../src/data/DataContext';
import { usePrefs, useT } from '../../src/data/PrefsContext';
import { bpSeries, bpStats, glucoseSeries, glucoseStats, type Period } from '../../src/logic/charts';
import { greeting } from '../../src/logic/format';
import { assessDiabetesRisk, assessHeartRisk } from '../../src/logic/risk';
import { formatGlucose, glucoseToDisplay } from '../../src/logic/units';
import { chartColors, colors, spacing } from '../../src/theme';
import type { GlucoseContext } from '../../src/types';

const GLUCOSE_CONTEXTS: { context: GlucoseContext; normalTop: number }[] = [
  { context: 'fasting', normalTop: GLUCOSE.fasting.normalBelow },
  { context: 'afterMeal', normalTop: GLUCOSE.afterMeal.normalBelow },
];

export default function HomeScreen() {
  const router = useRouter();
  const tr = useT();
  const h = tr.home;
  const { glucoseUnit, language } = usePrefs();
  const { readings, profile, loaded } = useData();
  const [period, setPeriod] = useState<Period>(7);
  // "Now" is refreshed each time Home is opened, so "last 7 days" stays correct.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));

  const risk = useMemo(
    () => ({
      diabetes: assessDiabetesRisk(readings, profile, now),
      heart: assessHeartRisk(readings, profile, now),
    }),
    [readings, profile, now],
  );

  const charts = useMemo(() => {
    const sugar = GLUCOSE_CONTEXTS.map((g) => ({
      ...g,
      name: g.context === 'fasting' ? h.fastingSeries : h.afterMealSeries,
      // Saved in mg/dL; shown in the user's unit.
      points: glucoseSeries(readings, g.context, period, now).map((p) => ({ ...p, value: glucoseToDisplay(p.value) })),
      summary: glucoseSummary(g.context, glucoseStats(readings, g.context, period, now), period),
    })).filter((g) => g.points.length > 0);
    return {
      sugar,
      bp: bpSeries(readings, period, now),
      bpSummary: bpSummary(bpStats(readings, period, now), period),
    };
    // language and glucoseUnit change the words and numbers shown
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readings, period, now, language, glucoseUnit]);

  if (!loaded) {
    return (
      <Screen>
        <AppText>{tr.common.loading}</AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      {/* 1. Greeting + latest reading */}
      <AppText variant="title">{tr.greeting.exclaim(greeting(now))}</AppText>
      <LatestReading reading={readings[0] ?? null} />

      {/* 2. Risk cards */}
      <RiskCard text={diabetesCardText(risk.diabetes)} level={risk.diabetes.level} />
      <RiskCard text={heartCardText(risk.heart)} level={risk.heart.level} />

      {/* 3. The main action */}
      <BigButton huge label={h.addReading} onPress={() => router.navigate('/add')} />

      {/* 4. Trends */}
      <AppText variant="heading">{h.trends}</AppText>
      <ChoiceButtons<'7' | '30'>
        horizontal
        label={h.show}
        choices={[
          { value: '7', label: h.last7 },
          { value: '30', label: h.last30 },
        ]}
        selected={String(period) as '7' | '30'}
        onSelect={(v) => setPeriod(Number(v) as Period)}
      />

      <View style={styles.chartCard}>
        <AppText variant="heading">{tr.reading.bloodSugar}</AppText>
        {charts.sugar.length === 0 ? (
          <AppText>{h.noSugar(period)}</AppText>
        ) : (
          charts.sugar.map((g) => (
            <View key={g.context} style={styles.subChart}>
              <TrendChart
                series={[{ name: g.name, color: chartColors.line1, points: g.points }]}
                references={[{ value: glucoseToDisplay(g.normalTop), label: h.refLine(formatGlucose(g.normalTop)) }]}
                summary={g.summary}
              />
            </View>
          ))
        )}
      </View>

      <View style={styles.chartCard}>
        <AppText variant="heading">{tr.reading.bloodPressure}</AppText>
        <TrendChart
          series={[
            { name: h.sysSeries, color: chartColors.line1, points: charts.bp.systolic },
            { name: h.diaSeries, color: chartColors.line2, points: charts.bp.diastolic },
          ]}
          references={[
            { value: BP.elevated.systolicAtOrAbove, label: h.bpRefTop(String(BP.elevated.systolicAtOrAbove)) },
            { value: BP.stage1.diastolicAtOrAbove, label: h.bpRefBottom(String(BP.stage1.diastolicAtOrAbove)) },
          ]}
          summary={charts.bpSummary}
        />
      </View>

      <AppText variant="small">{tr.app.disclaimer}</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chartCard: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
  },
  subChart: { gap: spacing.sm },
});
