import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand, Radius, Spacing } from '@/constants/theme';
import type { Plant } from '@/data/plants';
import type { Fit } from '@/data/recommend';

type PlantRowProps = {
  plant: Plant;
  /** When given, shows whether the plant suits the user's garden, and why not. */
  fit?: Fit;
  /** When given, the row is tappable and shows a chevron (e.g. to open the plant page). */
  onPress?: () => void;
};

function fitText(fit: Fit) {
  return fit.fits ? 'Fits your garden' : fit.reasons.join(' · ');
}

/** One plant in a list: emoji, name, light and harvest time, a difficulty badge, and optional fit. */
export function PlantRow({ plant, fit, onPress }: PlantRowProps) {
  const easy = plant.difficulty === 'Easy';
  const label = `${plant.name}, ${plant.difficulty}. ${plant.sunlight}, ${plant.daysToHarvest} to harvest.${
    fit ? ` ${fitText(fit)}.` : ''
  }`;

  const content = (
    <>
      <Text style={styles.emoji}>{plant.emoji}</Text>
      <View style={styles.text}>
        <Text style={styles.name}>{plant.name}</Text>
        <Text style={styles.meta}>
          {plant.sunlight} · {plant.daysToHarvest}
        </Text>
        {fit ? (
          <View style={styles.fitRow}>
            <Ionicons
              name={fit.fits ? 'checkmark-circle' : 'alert-circle-outline'}
              size={16}
              color={fit.fits ? Brand.primaryDark : Brand.warning}
            />
            <Text style={[styles.fitText, { color: fit.fits ? Brand.primaryDark : Brand.warning }]}>
              {fitText(fit)}
            </Text>
          </View>
        ) : null}
      </View>
      <Text style={[styles.badge, easy ? styles.badgeEasy : styles.badgeMedium]}>{plant.difficulty}</Text>
      {onPress ? <Ionicons name="chevron-forward" size={20} color={Brand.textSecondary} /> : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible aria-label={label}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      role="button"
      aria-label={`${label} Opens the care guide.`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.6,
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
  fitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: 2,
  },
  fitText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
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
