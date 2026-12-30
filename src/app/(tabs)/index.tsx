import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PlantRow } from '@/components/plant-row';
import { Card, Screen, SectionLabel } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { recommendPlants } from '@/data/recommend';
import { useProfile } from '@/state/profile';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Placeholder tasks until the garden and schedule are real.
const TODAYS_TASKS: { icon: IconName; label: string }[] = [
  { icon: 'water-outline', label: 'Water tomatoes' },
  { icon: 'eye-outline', label: 'Check cucumber seedlings' },
  { icon: 'cut-outline', label: 'Prune basil' },
];

function greeting(hour: number) {
  if (hour < 12) return 'Good morning! ☀️';
  if (hour < 18) return 'Good afternoon! 🌤️';
  return 'Good evening! 🌙';
}

export default function HomeScreen() {
  const { profile, editProfile } = useProfile();
  const picks = profile ? recommendPlants(profile).slice(0, 3) : [];

  return (
    <Screen title="GreenStart" subtitle={greeting(new Date().getHours())}>
      {/* Weather: placeholder until the weather API is connected. */}
      <Card>
        <View style={styles.row}>
          <Ionicons name="sunny-outline" size={28} color={Brand.warning} />
          <View>
            <Text style={styles.weatherTemp}>72°F, Sunny</Text>
            <Text style={styles.muted}>{profile?.location ?? 'Your garden'}</Text>
          </View>
        </View>
      </Card>

      <SectionLabel>Quick Actions</SectionLabel>
      <View style={styles.actions}>
        <Link href="/diagnose" asChild>
          <Pressable style={styles.actionPrimary}>
            <Ionicons name="medkit" size={22} color="#fff" />
            <Text style={[styles.actionText, { color: '#fff' }]}>Diagnose Plant</Text>
          </Pressable>
        </Link>
        <Link href="/garden" asChild>
          <Pressable style={styles.actionSoft}>
            <Ionicons name="leaf" size={22} color={Brand.primaryDark} />
            <Text style={[styles.actionText, { color: Brand.primaryDark }]}>My Garden</Text>
          </Pressable>
        </Link>
      </View>

      {picks.length > 0 ? (
        <>
          <SectionLabel>Picked for your garden</SectionLabel>
          <Card>
            {picks.map((plant) => (
              <PlantRow
                key={plant.id}
                plant={plant}
                onPress={() => router.push({ pathname: '/plant/[id]', params: { id: plant.id } })}
              />
            ))}
          </Card>
        </>
      ) : null}

      <SectionLabel>{"Today's Tasks"}</SectionLabel>
      <Card>
        {TODAYS_TASKS.map((task) => (
          <View key={task.label} style={styles.row}>
            <Ionicons name={task.icon} size={22} color={Brand.primary} />
            <Text style={styles.body}>{task.label}</Text>
          </View>
        ))}
      </Card>

      <Pressable accessibilityRole="button" onPress={editProfile} hitSlop={8} style={styles.editLink}>
        <Ionicons name="options-outline" size={18} color={Brand.primaryDark} />
        <Text style={styles.editText}>Change garden setup</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.one,
  },
  weatherTemp: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.text,
  },
  muted: {
    fontSize: 15,
    color: Brand.textSecondary,
  },
  body: {
    fontSize: 17,
    color: Brand.text,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  // Link asChild needs one flat style object, so each button repeats the base layout.
  actionPrimary: {
    flex: 1,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.two,
    minHeight: 88,
    justifyContent: 'center',
    backgroundColor: Brand.primary,
  },
  actionSoft: {
    flex: 1,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.two,
    minHeight: 88,
    justifyContent: 'center',
    backgroundColor: Brand.primarySoft,
  },
  actionText: {
    fontSize: 17,
    fontWeight: '600',
  },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
  },
  editText: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.primaryDark,
  },
});
