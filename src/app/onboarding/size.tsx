import { router } from 'expo-router';

import { OnboardingStep } from '@/components/onboarding-step';
import { OptionList } from '@/components/option-card';
import { GARDEN_SIZE_OPTIONS } from '@/data/profile';
import { useOnboardingDraft } from '@/state/onboarding-draft';

export default function GardenSizeStep() {
  const { draft, update } = useOnboardingDraft();

  return (
    <OnboardingStep
      step={3}
      title="How big is your space?"
      subtitle="A rough estimate is fine!"
      nextDisabled={!draft.gardenSize}
      onNext={() => router.push('/onboarding/experience')}>
      <OptionList
        options={GARDEN_SIZE_OPTIONS}
        selected={draft.gardenSize}
        onSelect={(gardenSize) => update({ gardenSize })}
      />
    </OnboardingStep>
  );
}
