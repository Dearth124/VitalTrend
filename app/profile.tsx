import { useRouter } from 'expo-router';
import { BigButton } from '../src/components/BigButton';
import { ProfileForm } from '../src/components/ProfileForm';
import { Screen } from '../src/components/Screen';
import { useData } from '../src/data/DataContext';
import { useT } from '../src/data/PrefsContext';

/** Settings → Edit profile. */
export default function EditProfileScreen() {
  const router = useRouter();
  const tr = useT();
  const { profile, saveProfile, setNotice } = useData();
  return (
    <Screen>
      <ProfileForm
        initial={profile}
        submitLabel={tr.profile.saveProfile}
        onSubmit={async (p) => {
          await saveProfile(p);
          setNotice(tr.profile.saved);
          router.back();
        }}
      />
      <BigButton variant="secondary" label={tr.common.cancel} onPress={() => router.back()} />
    </Screen>
  );
}
