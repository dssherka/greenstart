import { router } from 'expo-router';

import { OnboardingStep } from '@/components/onboarding-step';
import { OptionList } from '@/components/option-card';
import { EXPERIENCE_OPTIONS } from '@/data/profile';
import { useOnboardingDraft } from '@/state/onboarding-draft';

export default function ExperienceStep() {
  const { draft, update } = useOnboardingDraft();

  return (
    <OnboardingStep
      step={4}
      title="How much gardening have you done?"
      subtitle="No wrong answer here!"
      nextLabel="See My Plants!"
      nextDisabled={!draft.experience}
      onNext={() => router.push('/onboarding/done')}>
      <OptionList
        options={EXPERIENCE_OPTIONS}
        selected={draft.experience}
        onSelect={(experience) => update({ experience })}
      />
    </OnboardingStep>
  );
}
