import { router } from 'expo-router';

import { OnboardingStep } from '@/components/onboarding-step';
import { OptionList } from '@/components/option-card';
import { SUNLIGHT_OPTIONS } from '@/data/profile';
import { useOnboardingDraft } from '@/state/onboarding-draft';

export default function SunlightStep() {
  const { draft, update } = useOnboardingDraft();

  return (
    <OnboardingStep
      step={2}
      title="How much sun does it get?"
      subtitle="Think about a typical summer day."
      nextDisabled={!draft.sunlight}
      onNext={() => router.push('/onboarding/size')}>
      <OptionList
        options={SUNLIGHT_OPTIONS}
        selected={draft.sunlight}
        onSelect={(sunlight) => update({ sunlight })}
      />
    </OnboardingStep>
  );
}
