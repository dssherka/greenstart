import { createContext, use, useState, type ReactNode } from 'react';

import type { Profile } from '@/data/profile';

type Draft = Partial<Profile>;

type DraftContextValue = {
  draft: Draft;
  update: (changes: Draft) => void;
};

const DraftContext = createContext<DraftContextValue | null>(null);

/**
 * Holds onboarding answers while the user moves between steps, so going Back keeps them.
 * When redoing setup, it starts from the saved answers instead of a blank form.
 */
export function OnboardingDraftProvider({ initial, children }: { initial: Draft; children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(initial);
  const update = (changes: Draft) => setDraft((current) => ({ ...current, ...changes }));
  return <DraftContext value={{ draft, update }}>{children}</DraftContext>;
}

export function useOnboardingDraft() {
  const value = use(DraftContext);
  if (!value) throw new Error('useOnboardingDraft must be used inside <OnboardingDraftProvider>');
  return value;
}
