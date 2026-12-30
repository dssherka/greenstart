import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { CheckList } from '@/components/check-list';
import { PrimaryButton } from '@/components/primary-button';
import { SectionLabel } from '@/components/screen';
import { Brand, Spacing } from '@/constants/theme';
import { symptomsFor, type SymptomGroup } from '@/data/diagnosis';
import { SAMPLE_PLANTS } from '@/data/plants';

const GROUP_ORDER: SymptomGroup[] = ['Leaves', 'Stems and whole plant', 'Fruit'];

/** Diagnosis step 2: tick every symptom you can see. */
export default function SymptomsScreen() {
  const { plantId } = useLocalSearchParams<{ plantId: string }>();
  const [checked, setChecked] = useState<string[]>([]);

  const plant = SAMPLE_PLANTS.find((p) => p.id === plantId);
  if (!plant) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <BackButton fallback="/diagnose" />
        </View>
        <Text style={styles.missing}>We couldn&apos;t find that plant.</Text>
      </SafeAreaView>
    );
  }

  const symptoms = symptomsFor(plant.id);
  const toggle = (id: string) =>
    setChecked((current) => (current.includes(id) ? current.filter((s) => s !== id) : [...current, id]));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <BackButton fallback="/diagnose" />
        <Text style={styles.step}>Step 2 of 3</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.emoji}>{plant.emoji}</Text>
          <Text role="heading" style={styles.title}>
            What do you see on your {plant.name}?
          </Text>
          <Text style={styles.subtitle}>Tick everything that applies. Look at both sides of the leaves.</Text>
        </View>

        {GROUP_ORDER.map((group) => {
          const items = symptoms.filter((s) => s.group === group);
          if (items.length === 0) return null;
          return (
            <View key={group} style={styles.group}>
              <SectionLabel>{group}</SectionLabel>
              <CheckList items={items} checked={checked} onToggle={toggle} />
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={checked.length === 0 ? 'Tick at least one symptom' : `See Diagnosis (${checked.length} selected)`}
          disabled={checked.length === 0}
          onPress={() =>
            router.push({
              pathname: '/diagnosis/[plantId]/result',
              params: { plantId: plant.id, symptoms: checked.join(',') },
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  step: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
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
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  group: {
    gap: Spacing.two,
  },
  footer: {
    padding: Spacing.three,
  },
  missing: {
    fontSize: 17,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.four,
  },
});
