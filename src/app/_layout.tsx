import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

// Defines the background weather refresh at startup, so the OS can run it while the app is closed.
import '@/tasks/weather-refresh';

import { Brand } from '@/constants/theme';
import { GardenProvider, useGarden } from '@/state/garden';
import { ProfileProvider, useProfile } from '@/state/profile';

// Keep the splash screen up until the saved profile and garden have been read.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ProfileProvider>
      <GardenProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </GardenProvider>
    </ProfileProvider>
  );
}

function RootNavigator() {
  const { profile, isLoaded: profileLoaded, isEditing } = useProfile();
  const { isLoaded: gardenLoaded } = useGarden();
  const isLoaded = profileLoaded && gardenLoaded;
  const isOnboarded = profile !== null && !isEditing;

  useEffect(() => {
    if (isLoaded) SplashScreen.hide();
  }, [isLoaded]);

  return (
    <>
      {/* First launch (or "Change garden setup") shows onboarding; otherwise the main app. */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isOnboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="plant/[id]/index" />
          <Stack.Screen name="plant/[id]/log" />
          <Stack.Screen name="diagnosis/[plantId]/index" />
          <Stack.Screen name="diagnosis/[plantId]/result" />
          <Stack.Screen name="confirm" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!isOnboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
      </Stack>
      {/* Web has no native splash screen, so cover the brief read from storage instead. */}
      {!isLoaded ? <View style={styles.loadingCover} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  loadingCover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.background,
  },
});
