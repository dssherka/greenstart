import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { OptionList } from '@/components/option-card';
import { PrimaryButton } from '@/components/primary-button';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { HEALTH_OPTIONS, healthOption, type Health } from '@/data/garden';
import { SAMPLE_PLANTS } from '@/data/plants';
import { useGarden } from '@/state/garden';

/** Log how a plant is doing: one tap for its health, plus an optional note. */
export default function LogStatusScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { logStatus } = useGarden();
  const [health, setHealth] = useState<Health | undefined>();
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plant = SAMPLE_PLANTS.find((p) => p.id === id);
  if (!plant) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <BackButton />
        </View>
        <Text style={styles.error}>We couldn&apos;t find that plant.</Text>
      </SafeAreaView>
    );
  }

  async function save() {
    if (!plant || !health) return;
    setSaving(true);
    setError(null);
    try {
      await logStatus(plant.id, health, note);
      // Replace this form with the confirmation, so Done goes back to the plant page.
      router.replace({
        pathname: '/confirm',
        params: {
          title: 'Status logged!',
          message:
            health === 'struggling'
              ? `Your ${plant.name} status has been recorded. Tap "Find out what's wrong" on its Status tab to diagnose it.`
              : `Your ${plant.name} status has been recorded.`,
          emoji: healthOption(health).emoji,
        },
      });
    } catch {
      setError("Couldn't save. Please try again.");
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <BackButton fallback={{ pathname: '/plant/[id]', params: { id: plant.id } }} />
        </View>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.emoji}>{plant.emoji}</Text>
            <Text role="heading" style={styles.title}>
              How is your {plant.name} doing?
            </Text>
          </View>

          <OptionList options={HEALTH_OPTIONS} selected={health} onSelect={setHealth} />

          <View style={styles.noteBlock}>
            <Text style={styles.noteLabel}>Anything you noticed? (optional)</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="e.g. First flowers today, or yellow spots on lower leaves"
              placeholderTextColor={Brand.textSecondary}
              aria-label="Note, optional"
              multiline
              maxLength={300}
              style={styles.note}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label={saving ? 'Saving…' : 'Save Status'} onPress={save} disabled={!health || saving} />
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
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Brand.text,
    textAlign: 'center',
  },
  noteBlock: {
    gap: Spacing.two,
  },
  noteLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.text,
  },
  note: {
    minHeight: 96,
    backgroundColor: Brand.card,
    borderRadius: Radius.medium,
    borderWidth: 2,
    borderColor: Brand.border,
    padding: Spacing.three,
    fontSize: 17,
    color: Brand.text,
    textAlignVertical: 'top',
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
