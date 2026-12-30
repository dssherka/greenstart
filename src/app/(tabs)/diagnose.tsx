import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen, SectionLabel } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { SAMPLE_PLANTS, type Plant } from '@/data/plants';
import { useGarden } from '@/state/garden';

/**
 * Diagnosis step 1: which plant looks sick? Plants in the user's garden come first,
 * as in the paper prototype ("From your garden" above "Common plants").
 */
export default function DiagnoseScreen() {
  const { garden } = useGarden();
  const inGarden = SAMPLE_PLANTS.filter((p) => garden.some((e) => e.plantId === p.id));
  const others = SAMPLE_PLANTS.filter((p) => !inGarden.includes(p));

  return (
    <Screen title="Diagnose a Plant" subtitle="Which plant looks sick?">
      <Text style={styles.how}>
        Pick the plant, tick what you see, and get a likely cause, how serious it is, and a treatment plan.
      </Text>

      {inGarden.length > 0 ? (
        <>
          <SectionLabel>From your garden</SectionLabel>
          <PlantChips plants={inGarden} />
        </>
      ) : null}

      <SectionLabel>{inGarden.length > 0 ? 'Other plants' : 'Plants'}</SectionLabel>
      <PlantChips plants={others} />
    </Screen>
  );
}

function PlantChips({ plants }: { plants: Plant[] }) {
  return (
    <View style={styles.chips}>
      {plants.map((plant) => (
        <Pressable
          key={plant.id}
          role="button"
          aria-label={`${plant.name}: check its symptoms`}
          onPress={() => router.push({ pathname: '/diagnosis/[plantId]', params: { plantId: plant.id } })}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
          <Text style={styles.chipEmoji}>{plant.emoji}</Text>
          <Text style={styles.chipText}>{plant.name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  how: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.textSecondary,
    marginTop: -Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: Brand.card,
    borderRadius: Radius.large,
    borderWidth: 2,
    borderColor: Brand.border,
    paddingHorizontal: Spacing.three,
    minHeight: 48,
  },
  pressed: {
    opacity: 0.6,
  },
  chipEmoji: {
    fontSize: 22,
  },
  chipText: {
    fontSize: 17,
    fontWeight: '600',
    color: Brand.text,
  },
});
