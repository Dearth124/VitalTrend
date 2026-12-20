import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { useT } from '../data/PrefsContext';
import { niceMax, type ChartPoint } from '../logic/charts';
import { chartColors, colors, spacing } from '../theme';
import { AppText } from './AppText';

export interface ChartSeries {
  name: string;
  color: string;
  points: ChartPoint[];
}

interface Props {
  /** One line, or two lines that share the same days (top + bottom number). */
  series: [ChartSeries] | [ChartSeries, ChartSeries];
  /** Dashed "top of normal" lines, one per series. */
  references?: { value: number; label: string }[];
  /** Plain-words summary. Shown under the chart AND read by screen readers. */
  summary: string;
  height?: number;
}

const Y_AXIS_WIDTH = 44;
const SIDE_SPACE = 28; // room so the first and last date labels aren't cut off


/**
 * A simple line chart with no animation, no scrolling and no tapping.
 * Screen readers skip the drawing and read the summary instead.
 */
export function TrendChart({ series, references = [], summary, height = 200 }: Props) {
  const tr = useT();
  const [width, setWidth] = useState(0);
  const n = series[0].points.length;
  const chartWidth = Math.max(0, width - Y_AXIS_WIDTH - spacing.sm);
  const spacingX = n > 1 ? (chartWidth - SIDE_SPACE * 2) / (n - 1) : 0;
  // Show at most ~5 date labels so they don't overlap.
  const every = Math.max(1, Math.ceil(n / 5));
  const toData = (points: ChartPoint[]) =>
    points.map((p, i) => ({ value: p.value, label: i % every === 0 || i === n - 1 ? p.label : '' }));
  const allValues = [...series.flatMap((s) => s.points.map((p) => p.value)), ...references.map((r) => r.value)];
  const [ref1, ref2] = references;
  const refConfig = { color: chartColors.reference, dashWidth: 6, dashGap: 6, thickness: 2 };

  return (
    <View style={styles.wrap}>
      <View
        accessible={n > 0}
        accessibilityRole={n > 0 ? 'image' : undefined}
        accessibilityLabel={n > 0 ? `${tr.home.chart} ${summary}` : undefined}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {n === 0 ? null : width > 0 ? (
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <LineChart
              data={toData(series[0].points)}
              data2={series[1] ? toData(series[1].points) : undefined}
              width={chartWidth}
              height={height}
              initialSpacing={SIDE_SPACE}
              endSpacing={SIDE_SPACE}
              spacing={spacingX}
              disableScroll
              maxValue={niceMax(allValues)}
              noOfSections={4}
              color1={series[0].color}
              color2={series[1]?.color}
              thickness={4}
              dataPointsColor1={series[0].color}
              dataPointsColor2={series[1]?.color}
              dataPointsRadius={5}
              yAxisLabelWidth={Y_AXIS_WIDTH}
              // "8" not "8.000"; "2.5" stays "2.5".
              formatYLabel={(label: string) => String(Math.round(Number(label) * 10) / 10)}
              yAxisTextStyle={styles.axisText}
              xAxisLabelTextStyle={styles.axisText}
              xAxisLabelsHeight={24}
              yAxisColor={chartColors.axis}
              xAxisColor={chartColors.axis}
              rulesColor="#D5D9E0"
              showReferenceLine1={!!ref1}
              referenceLine1Position={ref1?.value}
              referenceLine1Config={refConfig}
              showReferenceLine2={!!ref2}
              referenceLine2Position={ref2?.value}
              referenceLine2Config={refConfig}
            />
          </View>
        ) : (
          <View style={{ height }} />
        )}
      </View>

      {/* Legend: words next to each line color (never color alone). */}
      {n > 0 ? (
        <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {series.map((s) => (
            <View key={s.name} style={styles.legendRow}>
              <View style={[styles.swatch, { backgroundColor: s.color }]} />
              <AppText variant="small" style={styles.legendText}>
                {s.name}
              </AppText>
            </View>
          ))}
          {references.length > 0 ? (
            <View style={styles.legendRow}>
              <View style={styles.dashed} />
              <AppText variant="small" style={styles.legendText}>
                {references.map((r) => r.label).join(' · ')}
              </AppText>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* When a chart is drawn, screen readers already heard this summary above. */}
      <AppText
        importantForAccessibility={n > 0 ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={n > 0}
      >
        {summary}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  axisText: { fontSize: 16, color: colors.textMuted },
  legend: { gap: spacing.xs },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  swatch: { width: 32, height: 6, borderRadius: 3 },
  dashed: { width: 32, height: 0, borderTopWidth: 3, borderStyle: 'dashed', borderColor: chartColors.reference },
  legendText: { color: colors.text, flexShrink: 1 },
});
