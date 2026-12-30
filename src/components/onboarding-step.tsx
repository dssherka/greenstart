import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { Brand, Spacing } from '@/constants/theme';

export const ONBOARDING_STEPS = 4;

type OnboardingStepProps = {
  step: number;
  title: string;
  subtitle: string;
  children: ReactNode;
  nextLabel?: string;
  nextDisabled: boolean;
  onNext: () => void;
};

/**
 * Shared layout for each onboarding question.
 * Usability testing found the paper prototype's one-way flow frustrating, so every step
 * has a Back button and a progress bar showing how far along the user is.
 */
export function OnboardingStep({
  step,
  title,
  subtitle,
  children,
  nextLabel = 'Next',
  nextDisabled,
  onNext,
}: OnboardingStepProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
            onPress={() => router.back()}
            style={styles.back}>
            <Ionicons name="chevron-back" size={22} color={Brand.primaryDark} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <View
            accessibilityRole="progressbar"
            accessibilityLabel={`Step ${step} of ${ONBOARDING_STEPS}`}
            accessibilityValue={{ min: 0, max: ONBOARDING_STEPS, now: step }}
            style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(step / ONBOARDING_STEPS) * 100}%` }]} />
          </View>
          <Text style={styles.stepCount}>
            Step {step} of {ONBOARDING_STEPS}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {children}
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton label={nextLabel} onPress={onNext} disabled={nextDisabled} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  flex: {
    flex: 1,
  },
  top: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.two,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: Spacing.one,
  },
  backText: {
    fontSize: 17,
    color: Brand.primaryDark,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Brand.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Brand.primary,
  },
  stepCount: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.text,
  },
  subtitle: {
    fontSize: 17,
    color: Brand.textSecondary,
  },
  footer: {
    padding: Spacing.three,
  },
});
