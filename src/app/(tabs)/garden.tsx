import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Screen } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { addedPhrase, formatWhen, healthOption, type GardenPlant } from '@/data/garden';
import { SAMPLE_PLANTS } from '@/data/plants';
import { useGarden } from '@/state/garden';

/**
 * My Garden. The heuristic evaluation rated its absence a major issue: after adding a plant,
 * users had nowhere to see the result.
 */
export default function GardenScreen() {
  const { garden } = useGarden();
  const rows = garden
    .map((entry) => ({ entry, plant: SAMPLE_PLANTS.find((p) => p.id === entry.plantId) }))
    .filter((row) => row.plant !== undefined);

  if (rows.length === 0) {
    return (
      <Screen title="Your Garden" subtitle="Plants you're growing">
        <View style={styles.empty}>
          {/* Same dashed "+" as the tested Status screen; here it opens Search. */}
          <Pressable
            role="button"
            aria-label="Find a plant to add"
            onPress={() => router.navigate('/search')}
            style={({ pressed }) => [styles.plusCircle, pressed && styles.pressed]}>
            <Ionicons name="add" size={36} color={Brand.primaryDark} />
          </Pressable>
          <Text style={styles.emptyTitle}>No plants yet</Text>
          <Text style={styles.emptyBody}>
            Tap + to find a plant, then tap Add to My Garden on its page.
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen title="Your Garden" subtitle={`${rows.length} ${rows.length === 1 ? 'plant' : 'plants'} growing`}>
      <Card>
        {rows.map(({ entry, plant }) =>
          plant ? (
            <GardenRow
              key={entry.plantId}
              entry={entry}
              name={plant.name}
              emoji={plant.emoji}
              onPress={() => router.push({ pathname: '/plant/[id]', params: { id: plant.id } })}
            />
          ) : null,
        )}
      </Card>
    </Screen>
  );
}

type GardenRowProps = {
  entry: GardenPlant;
  name: string;
  emoji: string;
  onPress: () => void;
};

function GardenRow({ entry, name, emoji, onPress }: GardenRowProps) {
  const latest = entry.logs[0];
  const status = latest
    ? `${healthOption(latest.health).emoji} ${healthOption(latest.health).label} · ${formatWhen(latest.at)}`
    : 'No status logged yet';

  return (
    <Pressable
      role="button"
      aria-label={`${name}. ${addedPhrase(entry.addedAt)}. ${status}. Opens the plant page.`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.meta}>{addedPhrase(entry.addedAt)}</Text>
        <Text
          style={[
            styles.status,
            !latest && styles.statusNone,
            latest?.health === 'struggling' && styles.statusWarn,
          ]}>
          {status}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Brand.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  plusCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Brand.primaryDark,
    backgroundColor: Brand.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  pressed: {
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Brand.text,
  },
  emptyBody: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.small,
  },
  emoji: {
    fontSize: 30,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: Brand.text,
  },
  meta: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
  status: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.primaryDark,
  },
  statusWarn: {
    color: Brand.warning,
  },
  statusNone: {
    color: Brand.textSecondary,
    fontWeight: '500',
  },
});
