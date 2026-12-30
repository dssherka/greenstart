import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlantRow } from '@/components/plant-row';
import { PrimaryButton } from '@/components/primary-button';
import { Card } from '@/components/screen';
import { Brand, Spacing } from '@/constants/theme';
import { isCompleteProfile } from '@/data/profile';
import { recommendPlants } from '@/data/recommend';
import { useOnboardingDraft } from '@/state/onboarding-draft';
import { useProfile } from '@/state/profile';

/**
 * Completion screen. Testers weren't sure when a task had finished, so setup ends with
 * a clear checkmark, a success vibration, and the plants their answers unlocked.
 */
export default function DoneScreen() {
  const { draft } = useOnboardingDraft();
  const { saveProfile } = useProfile();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const profile = isCompleteProfile(draft) ? draft : null;

  useEffect(() => {
    if (profile) {
      // Vibration is a nice extra; ignore devices that don't support it.
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    // Run once when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!profile) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <Text style={styles.body}>A few answers are missing.</Text>
        <PrimaryButton label="Go back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const plants = recommendPlants(profile);

  async function finish() {
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      // Saving flips the root guard, which swaps onboarding for the main tabs.
      await saveProfile(profile);
    } catch {
      setError("Couldn't save your answers. Please try again.");
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.check}>
            <Ionicons name="checkmark" size={44} color={Brand.primaryDark} />
          </View>
          <Text accessibilityRole="header" style={styles.title}>
            You&apos;re all set!
          </Text>
          <Text style={styles.body}>
            {plants.length > 0
              ? `${plants.length} plants suit your garden in ${profile.location}:`
              : 'No sample plants match these answers yet. Try changing your sunlight or space.'}
          </Text>
        </View>

        {plants.length > 0 ? (
          <Card>
            {plants.map((plant) => (
              <PlantRow key={plant.id} plant={plant} />
            ))}
          </Card>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label={saving ? 'Saving…' : 'Start Growing'} onPress={finish} disabled={saving} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  center: {
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  check: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: Brand.primary,
    backgroundColor: Brand.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: Brand.text,
  },
  body: {
    fontSize: 17,
    lineHeight: 24,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  footer: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  error: {
    fontSize: 15,
    color: '#C0392B',
    textAlign: 'center',
  },
});
