import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { Brand, Spacing } from '@/constants/theme';
import { useProfile } from '@/state/profile';

export default function WelcomeScreen() {
  const { isEditing, cancelEditing } = useProfile();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.hero}>
        <Text style={styles.logo}>🌱</Text>
        <Text style={styles.title}>GreenStart</Text>
        <Text style={styles.subtitle}>Your personal garden guide</Text>
        <Text style={styles.body}>
          {isEditing
            ? 'Your current answers are filled in. Change only what you need.'
            : "Answer 4 quick questions and we'll suggest plants that suit your space, light and experience."}
        </Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          label={isEditing ? 'Update My Garden' : 'Get Started'}
          onPress={() => router.push('/onboarding/location')}
        />
        {isEditing ? (
          // A way out for anyone who opened setup by mistake (forgiving of errors, per the Robert persona).
          <Pressable role="button" onPress={cancelEditing} hitSlop={8} style={styles.cancel}>
            <Text style={styles.cancelText}>Keep my current setup</Text>
          </Pressable>
        ) : (
          <Text style={styles.time}>Takes about a minute</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  logo: {
    fontSize: 72,
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: Brand.text,
  },
  subtitle: {
    fontSize: 18,
    color: Brand.primaryDark,
    fontWeight: '600',
  },
  body: {
    fontSize: 17,
    lineHeight: 24,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.two,
  },
  footer: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  time: {
    fontSize: 14,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  cancelText: {
    fontSize: 17,
    fontWeight: '600',
    color: Brand.primaryDark,
  },
});
