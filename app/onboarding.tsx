import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../src/components/AppText';
import { BigButton } from '../src/components/BigButton';
import { LanguageUnitsForm } from '../src/components/LanguageUnitsForm';
import { ProfileForm } from '../src/components/ProfileForm';
import { ReadingTips } from '../src/components/ReadingTips';
import { Screen, type ScrollHandle } from '../src/components/Screen';
import { useData } from '../src/data/DataContext';
import { usePrefs, useT } from '../src/data/PrefsContext';
import { colors, spacing } from '../src/theme';

type Step = 1 | 2 | 3 | 4;
const TOTAL = 4;

/**
 * First launch:
 * 1) language, country and units (first, so everything after is in the right language)
 * 2) welcome + disclaimer, 3) profile (skippable), 4) reading tips.
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const tr = useT();
  const o = tr.onboarding;
  const { profile, saveProfile } = useData();
  const { setOnboarded } = usePrefs();
  const [step, setStep] = useState<Step>(1);
  const scrollRef = useRef<ScrollHandle>(null);

  const go = (s: Step) => {
    setStep(s);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const finish = async () => {
    await setOnboarded(true);
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Screen scrollRef={scrollRef}>
        <AppText variant="muted">{o.stepOf(step, TOTAL)}</AppText>

        {step === 1 ? (
          <>
            <AppText variant="title">{tr.setup.title}</AppText>
            <LanguageUnitsForm />
            <BigButton label={tr.common.continue} onPress={() => go(2)} />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <AppText variant="title">{o.welcomeTitle}</AppText>
            <AppText>{o.welcomeIntro}</AppText>
            <View style={styles.notice}>
              <AppText variant="heading">{o.pleaseRead}</AppText>
              <AppText>{tr.app.disclaimer}</AppText>
            </View>
            <AppText>{tr.app.privacyShort}</AppText>
            <BigButton label={o.iUnderstand} onPress={() => go(3)} />
          </>
        ) : null}

        {step === 3 ? (
          <>
            <AppText variant="title">{o.aboutYouTitle}</AppText>
            <AppText>{o.aboutYouIntro}</AppText>
            <ProfileForm
              initial={profile}
              submitLabel={o.saveAndContinue}
              onSubmit={async (p) => {
                await saveProfile(p);
                go(4);
              }}
            />
            <BigButton variant="secondary" label={o.skipForNow} onPress={() => go(4)} />
          </>
        ) : null}

        {step === 4 ? (
          <>
            <AppText variant="title">{o.tipsTitle}</AppText>
            <ReadingTips />
            <AppText variant="muted">{o.tipsNote}</AppText>
            <BigButton label={o.start} onPress={finish} />
          </>
        ) : null}

        {step > 1 ? <BigButton variant="secondary" label={tr.common.back} onPress={() => go((step - 1) as Step)} /> : null}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  notice: {
    borderWidth: 3,
    borderColor: colors.primary,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: '#E3EEFB',
  },
});
