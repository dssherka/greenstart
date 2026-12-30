import { Stack } from 'expo-router';

import { OnboardingDraftProvider } from '@/state/onboarding-draft';
import { useProfile } from '@/state/profile';

export default function OnboardingLayout() {
  const { profile } = useProfile();

  return (
    <OnboardingDraftProvider initial={profile ?? {}}>
      <Stack screenOptions={{ headerShown: false }} />
    </OnboardingDraftProvider>
  );
}
