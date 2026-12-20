import Constants from 'expo-constants';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { ChoiceButtons } from '../../src/components/ChoiceButtons';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { LanguageUnitsForm } from '../../src/components/LanguageUnitsForm';
import { Screen } from '../../src/components/Screen';
import { TimePickerButton } from '../../src/components/TimePickerButton';
import { PRIVACY_POLICY_URL } from '../../src/config/app';
import { useData } from '../../src/data/DataContext';
import { usePrefs, useT, type TextSize } from '../../src/data/PrefsContext';
import { readingsInPeriod } from '../../src/logic/charts';
import { formatTime } from '../../src/logic/format';
import { profileSummary } from '../../src/logic/profile';
import { cancelDailyReminder, scheduleDailyReminder } from '../../src/notifications/reminder';
import { buildReportHtml, type ReportPeriod } from '../../src/pdf/report';
import { printReport, shareReportPdf } from '../../src/pdf/share';
import { colors, spacing, statusColors } from '../../src/theme';
import { EMPTY_PROFILE } from '../../src/types';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="heading">{title}</AppText>
      {children}
    </View>
  );
}

function Done({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <AppText variant="label" style={styles.done} accessibilityLiveRegion="polite">
      {text}
    </AppText>
  );
}

type Pending = 'sample' | 'deleteAll' | null;

export default function SettingsScreen() {
  const router = useRouter();
  const tr = useT();
  const s = tr.settings;
  const { profile, readings, notice, setNotice, addSampleReadings, deleteAllReadings, saveProfile } = useData();
  const { textSize, setTextSize, reminder, setReminder } = usePrefs();
  const [pending, setPending] = useState<Pending>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reminderProblem, setReminderProblem] = useState<'denied' | 'unsupported' | null>(null);
  // Testing tools stay hidden until "Version" is tapped 5 times.
  const [versionTaps, setVersionTaps] = useState(0);
  const [reportDays, setReportDays] = useState<ReportPeriod>(30);
  const [making, setMaking] = useState(false);
  const [reportMessage, setReportMessage] = useState<string | null>(null);

  useFocusEffect(
    useCallback(
      () => () => {
        setNotice(null);
        setMessage(null);
      },
      [setNotice],
    ),
  );

  // --- reminder ---
  const reminderTime = formatTime(new Date(2000, 0, 1, reminder.hour, reminder.minute));
  const turnReminderOn = async () => {
    const result = await scheduleDailyReminder(reminder.hour, reminder.minute);
    if (result !== 'scheduled') {
      setReminderProblem(result);
      return;
    }
    setReminderProblem(null);
    await setReminder({ ...reminder, enabled: true });
  };
  const turnReminderOff = async () => {
    await cancelDailyReminder();
    await setReminder({ ...reminder, enabled: false });
  };
  const changeReminderTime = async (hour: number, minute: number) => {
    let enabled = reminder.enabled;
    if (enabled) {
      const result = await scheduleDailyReminder(hour, minute);
      if (result !== 'scheduled') {
        setReminderProblem(result);
        enabled = false;
      }
    }
    await setReminder({ enabled, hour, minute });
  };

  // --- doctor report ---
  const makeReport = async (how: 'share' | 'print') => {
    setReportMessage(null);
    if (readingsInPeriod(readings, reportDays, new Date()).length === 0) {
      setReportMessage(s.noReadingsPeriod(reportDays));
      return;
    }
    setMaking(true);
    try {
      const html = buildReportHtml(readings, profile, reportDays);
      if (how === 'print') {
        await printReport(html);
      } else if ((await shareReportPdf(html)) === 'unavailable') {
        setReportMessage(s.shareUnavailable);
      }
    } catch {
      setReportMessage(s.reportFailed);
    } finally {
      setMaking(false);
    }
  };

  // --- confirm dialogs ---
  const run = async () => {
    const action = pending;
    setPending(null);
    if (action === 'sample') {
      await addSampleReadings();
      setMessage(s.sampleAdded);
    } else if (action === 'deleteAll') {
      await deleteAllReadings();
      await saveProfile(EMPTY_PROFILE);
      setMessage(s.deletedAll);
    }
  };

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <AppText variant="title">{s.title}</AppText>

      <Section title={s.profileSection}>
        <Done text={notice} />
        {profileSummary(profile).map((line) => (
          <AppText key={line}>{line}</AppText>
        ))}
        <BigButton label={s.editProfile} onPress={() => router.push('/profile')} />
      </Section>

      <Section title={s.languageSection}>
        <LanguageUnitsForm />
      </Section>

      <Section title={s.textSize}>
        <ChoiceButtons<TextSize>
          label={s.textSizeQ}
          choices={[
            { value: 'normal', label: s.normal },
            { value: 'large', label: s.large },
            { value: 'xlarge', label: s.xlarge },
          ]}
          selected={textSize}
          onSelect={(v) => void setTextSize(v)}
        />
        <AppText variant="muted">{s.textPreview}</AppText>
      </Section>

      <Section title={s.reminder}>
        <AppText>{s.reminderIntro}</AppText>
        <ChoiceButtons<'off' | 'on'>
          horizontal
          label={s.reminderLabel}
          choices={[
            { value: 'off', label: s.off },
            { value: 'on', label: s.on },
          ]}
          selected={reminder.enabled ? 'on' : 'off'}
          onSelect={(v) => void (v === 'on' ? turnReminderOn() : turnReminderOff())}
        />
        <AppText variant="label">{s.time(reminderTime)}</AppText>
        <TimePickerButton label={tr.form.changeTime} hour={reminder.hour} minute={reminder.minute} onChange={changeReminderTime} />
        {reminderProblem === 'unsupported' ? (
          <View style={styles.warn}>
            <AppText>{s.reminderUnsupported}</AppText>
          </View>
        ) : null}
        {reminderProblem === 'denied' ? (
          <View style={styles.warn}>
            <AppText>{s.notificationsOff}</AppText>
            <BigButton variant="secondary" label={s.openPhoneSettings} onPress={() => void Linking.openSettings()} />
          </View>
        ) : null}
      </Section>

      <Section title={s.share}>
        <AppText>{s.shareIntro}</AppText>
        <ChoiceButtons<'30' | '90'>
          horizontal
          label={s.include}
          choices={[
            { value: '30', label: s.last30 },
            { value: '90', label: s.last90 },
          ]}
          selected={String(reportDays) as '30' | '90'}
          onSelect={(v) => setReportDays(Number(v) as ReportPeriod)}
        />
        {reportMessage ? (
          <AppText variant="label" accessibilityLiveRegion="polite">
            ❗ {reportMessage}
          </AppText>
        ) : null}
        <BigButton
          label={making ? s.makingReport : s.makeReport}
          accessibilityHint={s.shareHint}
          disabled={making}
          onPress={() => void makeReport('share')}
        />
        <BigButton variant="secondary" label={s.print} disabled={making} onPress={() => void makeReport('print')} />
      </Section>

      <Section title={s.help}>
        <BigButton variant="secondary" label={s.tipsButton} onPress={() => router.push('/tips')} />
      </Section>

      <Section title={s.about}>
        <AppText>{tr.app.disclaimer}</AppText>
        <AppText>{tr.app.privacyShort}</AppText>
        <AppText>{tr.app.guidelinesNote}</AppText>
        <BigButton
          variant="secondary"
          label={s.privacyPolicy}
          accessibilityHint={s.opensWebPage}
          onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
        />
        <AppText variant="muted" onPress={() => setVersionTaps((n) => n + 1)} accessibilityRole="text">
          {s.version(version)}
        </AppText>
      </Section>

      <Section title={s.deleteSection}>
        <Done text={message} />
        <AppText>{s.deleteIntro}</AppText>
        <BigButton variant="danger" label={s.deleteButton} onPress={() => setPending('deleteAll')} />
      </Section>

      {versionTaps >= 5 ? (
        <Section title={s.testing}>
          <BigButton variant="secondary" label={s.addSample} onPress={() => setPending('sample')} />
        </Section>
      ) : null}

      <ConfirmDialog
        visible={pending === 'sample'}
        title={s.sampleTitle}
        message={s.sampleMsg}
        confirmLabel={s.sampleConfirm}
        onConfirm={run}
        onCancel={() => setPending(null)}
      />
      <ConfirmDialog
        visible={pending === 'deleteAll'}
        title={s.deleteAllTitle}
        message={s.deleteAllMsg(readings.length)}
        confirmLabel={s.deleteAllConfirm}
        destructive
        onConfirm={run}
        onCancel={() => setPending(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
  },
  done: { color: statusColors.normal.text },
  warn: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: statusColors.doctor.border,
    backgroundColor: statusColors.doctor.bg,
  },
});
