import { useTextScale } from '../data/PrefsContext';
import { colors, fontSize } from '../theme';
import { AppText } from './AppText';

// WEB VERSION of TimePickerButton: the browser's own time box.

interface Props {
  label: string;
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function TimePickerButton({ label, hour, minute, onChange }: Props) {
  const scale = useTextScale();
  return (
    <>
      <AppText variant="muted">{label}</AppText>
      <input
        type="time"
        aria-label={label}
        value={`${pad(hour)}:${pad(minute)}`}
        onChange={(e: { target: { value: string } }) => {
          const [h, m] = e.target.value.split(':').map(Number);
          if (!Number.isNaN(h) && !Number.isNaN(m)) onChange(h, m);
        }}
        style={{
          fontSize: fontSize.label * scale,
          padding: 12,
          minHeight: 56,
          border: `3px solid ${colors.border}`,
          borderRadius: 12,
          color: colors.text,
          background: colors.background,
          fontFamily: '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      />
    </>
  );
}
