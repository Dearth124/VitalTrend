import { StyleSheet, View } from 'react-native';
import { useT, useTextScale } from '../data/PrefsContext';
import { localeTag } from '../i18n';
import { formatWhen } from '../logic/format';
import { colors, fontSize, spacing } from '../theme';
import { AppText } from './AppText';

// WEB VERSION of DateTimeRow (Expo picks this file automatically in a browser).
// Uses the browser's own date and time boxes instead of the phone pickers.

interface Props {
  value: Date | null;
  onChange: (d: Date) => void;
  error?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const dateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const timeValue = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function DateTimeRow({ value, onChange, error }: Props) {
  const f = useT().form;
  const scale = useTextScale();
  const current = value ?? new Date();
  const inputStyle = {
    fontSize: fontSize.label * scale,
    padding: 12,
    minHeight: 56,
    border: `3px solid ${colors.border}`,
    borderRadius: 12,
    color: colors.text,
    background: colors.background,
    fontFamily: '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  };

  const setDate = (text: string) => {
    const [y, m, d] = text.split('-').map(Number);
    if (!y || !m || !d) return;
    const next = new Date(current);
    next.setFullYear(y, m - 1, d);
    onChange(next);
  };
  const setTime = (text: string) => {
    const [h, min] = text.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(min)) return;
    const next = new Date(current);
    next.setHours(h, min, 0, 0);
    onChange(next);
  };

  return (
    <View style={styles.wrap}>
      <AppText variant="label">{f.when}</AppText>
      <AppText variant="heading">{value ? formatWhen(value) : f.rightNow}</AppText>
      {error ? <AppText style={styles.error}>❗ {error}</AppText> : null}
      <AppText variant="muted">{f.changeDate}</AppText>
      <input
        type="date"
        lang={localeTag()}
        aria-label={f.changeDate}
        value={dateValue(current)}
        max={dateValue(new Date())}
        onChange={(e: { target: { value: string } }) => setDate(e.target.value)}
        style={inputStyle}
      />
      <AppText variant="muted">{f.changeTime}</AppText>
      <input
        type="time"
        lang={localeTag()}
        aria-label={f.changeTime}
        value={timeValue(current)}
        onChange={(e: { target: { value: string } }) => setTime(e.target.value)}
        style={inputStyle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  error: { color: colors.error, fontWeight: '600' },
});
