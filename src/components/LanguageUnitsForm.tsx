import { StyleSheet, View } from 'react-native';
import { COUNTRIES, type CountryCode } from '../config/countries';
import { usePrefs, useT } from '../data/PrefsContext';
import { LANGUAGES, type Language } from '../i18n';
import type { BodyUnits, GlucoseUnit } from '../logic/units';
import { spacing } from '../theme';
import { AppText } from './AppText';
import { ChoiceButtons } from './ChoiceButtons';

/**
 * Language, country and units. Every choice is saved the moment it's tapped,
 * and the whole app switches right away. Used on first launch and in Settings.
 */
export function LanguageUnitsForm() {
  const tr = useT();
  const s = tr.setup;
  const prefs = usePrefs();

  return (
    <View style={styles.wrap}>
      <ChoiceButtons<Language>
        horizontal
        label={s.languageLabel}
        choices={LANGUAGES.map((l) => ({ value: l.code, label: l.nativeName }))}
        selected={prefs.language}
        onSelect={(v) => void prefs.setLanguage(v)}
      />

      <View style={styles.group}>
        <ChoiceButtons<CountryCode>
          horizontal
          label={s.countryLabel}
          choices={COUNTRIES.map((c) => ({ value: c.code, label: tr.countries[c.code] }))}
          selected={prefs.country}
          onSelect={(v) => void prefs.setCountry(v)}
        />
        <AppText variant="muted">{s.countryHint}</AppText>
      </View>

      <ChoiceButtons<GlucoseUnit>
        label={s.sugarUnitLabel}
        choices={[
          { value: 'mgdl', label: 'mg/dL', hint: s.mgdlHint },
          { value: 'mmol', label: 'mmol/L', hint: s.mmolHint },
        ]}
        selected={prefs.glucoseUnit}
        onSelect={(v) => void prefs.setGlucoseUnit(v)}
      />

      <ChoiceButtons<BodyUnits>
        label={s.bodyUnitLabel}
        choices={[
          { value: 'imperial', label: s.imperial },
          { value: 'metric', label: s.metric },
        ]}
        selected={prefs.bodyUnits}
        onSelect={(v) => void prefs.setBodyUnits(v)}
      />

      <AppText variant="muted">{s.bpNote}</AppText>
      <AppText variant="muted">{tr.app.guidelinesNote}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  group: { gap: spacing.sm },
});
