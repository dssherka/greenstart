import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { ProfileProvider, useProfile } from '@/state/profile';

// Keep the splash screen up until the saved profile has been read.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ProfileProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </ProfileProvider>
  );
}

function RootNavigator() {
  const { profile, isLoaded, isEditing } = useProfile();
  const isOnboarded = profile !== null && !isEditing;

  useEffect(() => {
    if (isLoaded) SplashScreen.hide();
  }, [isLoaded]);

  return (
    <>
      {/* First launch (or "Change garden setup") shows onboarding; otherwise the main tabs. */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isOnboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="plant/[id]" />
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
