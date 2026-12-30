import { StyleSheet, Text, View } from 'react-native';

import { Brand, Radius, Spacing } from '@/constants/theme';
import type { Plant } from '@/data/plants';

/** One plant in a list: emoji, name, light and harvest time, and a difficulty badge. */
export function PlantRow({ plant }: { plant: Plant }) {
  const easy = plant.difficulty === 'Easy';
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${plant.name}, ${plant.difficulty}. ${plant.sunlight}, ${plant.daysToHarvest} to harvest`}>
      <Text style={styles.emoji}>{plant.emoji}</Text>
      <View style={styles.text}>
        <Text style={styles.name}>{plant.name}</Text>
        <Text style={styles.meta}>
          {plant.sunlight} · {plant.daysToHarvest}
        </Text>
      </View>
      <Text style={[styles.badge, easy ? styles.badgeEasy : styles.badgeMedium]}>{plant.difficulty}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  emoji: {
    fontSize: 28,
  },
  text: {
    flex: 1,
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
  badge: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.small,
    overflow: 'hidden',
  },
  badgeEasy: {
    color: Brand.primaryDark,
    backgroundColor: Brand.primarySoft,
  },
  badgeMedium: {
    color: Brand.warning,
    backgroundColor: '#FDF0E3',
  },
});
