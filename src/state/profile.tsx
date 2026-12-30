import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { isCompleteProfile, type Profile } from '@/data/profile';
import { STORAGE_KEYS } from '@/data/storage-keys';

const STORAGE_KEY = STORAGE_KEYS.profile;

type ProfileContextValue = {
  /** The saved onboarding answers, or null before onboarding is finished. */
  profile: Profile | null;
  /** False until saved data has been read from storage. */
  isLoaded: boolean;
  /** True while the user is redoing onboarding to change their answers. */
  isEditing: boolean;
  saveProfile: (profile: Profile) => Promise<void>;
  /** Reopen onboarding with the saved answers filled in. */
  editProfile: () => void;
  /** Leave onboarding without changing anything (only possible when a profile exists). */
  cancelEditing: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        // Ignore anything that isn't a valid profile, e.g. data from an older app version.
        setProfile(isCompleteProfile(parsed) ? parsed : null);
      })
      .catch(() => setProfile(null))
      .finally(() => setIsLoaded(true));
  }, []);

  async function saveProfile(next: Profile) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setProfile(next);
    setIsEditing(false);
  }

  return (
    <ProfileContext
      value={{
        profile,
        isLoaded,
        isEditing,
        saveProfile,
        editProfile: () => setIsEditing(true),
        cancelEditing: () => setIsEditing(false),
      }}>
      {children}
    </ProfileContext>
  );
}

export function useProfile() {
  const value = use(ProfileContext);
  if (!value) throw new Error('useProfile must be used inside <ProfileProvider>');
  return value;
}
