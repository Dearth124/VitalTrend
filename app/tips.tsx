import { useRouter } from 'expo-router';
import { BigButton } from '../src/components/BigButton';
import { ReadingTips } from '../src/components/ReadingTips';
import { Screen } from '../src/components/Screen';
import { useT } from '../src/data/PrefsContext';

/** Settings → "How to take a good reading". */
export default function TipsScreen() {
  const router = useRouter();
  const tr = useT();
  return (
    <Screen>
      <ReadingTips />
      <BigButton variant="secondary" label={tr.common.back} onPress={() => router.back()} />
    </Screen>
  );
}
