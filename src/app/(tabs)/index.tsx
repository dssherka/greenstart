import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, router, type Href } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PlantRow } from '@/components/plant-row';
import { NotifyCard, WeatherAlerts, WeatherCard } from '@/components/weather-card';
import { Card, Screen, SectionLabel } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { daysSinceLastLog, type GardenPlant } from '@/data/garden';
import { SAMPLE_PLANTS } from '@/data/plants';
import { recommendPlants } from '@/data/recommend';
import { buildAlerts } from '@/data/weather';
import { useGarden } from '@/state/garden';
import { useWeatherNotifications } from '@/state/notifications';
import { useProfile } from '@/state/profile';
import { useWeather } from '@/state/use-weather';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Task = { key: string; icon: IconName; label: string; href: Href };

const MAX_TASKS = 5;

/**
 * Today's tasks come from the user's garden. Watering tasks say "check the soil" rather than
 * "water", because an interviewee's biggest beginner mistake was watering on a schedule.
 */
function buildTasks(garden: GardenPlant[]): Task[] {
  if (garden.length === 0) {
    return [{ key: 'add-first', icon: 'add-circle-outline', label: 'Add your first plant to My Garden', href: '/search' }];
  }
  const tasks: Task[] = [];
  for (const entry of garden) {
    const plant = SAMPLE_PLANTS.find((p) => p.id === entry.plantId);
    if (!plant) continue;
    tasks.push({
      key: `soil-${plant.id}`,
      icon: 'water-outline',
      label: `Check the soil for your ${plant.name}`,
      href: { pathname: '/plant/[id]', params: { id: plant.id } },
    });
    // Ask for a status at most once a week, and right away for plants never logged.
    if (entry.logs.length === 0 || daysSinceLastLog(entry) >= 7) {
      tasks.push({
        key: `log-${plant.id}`,
        icon: 'pulse-outline',
        label: `Log how your ${plant.name} is doing`,
        href: { pathname: '/plant/[id]/log', params: { id: plant.id } },
      });
    }
  }
  return tasks.slice(0, MAX_TASKS);
}

function greeting(hour: number) {
  if (hour < 12) return 'Good morning! ☀️';
  if (hour < 18) return 'Good afternoon! 🌤️';
  return 'Good evening! 🌙';
}

export default function HomeScreen() {
  const { profile, editProfile } = useProfile();
  const { garden } = useGarden();
  // Suggest plants the user isn't already growing.
  const picks = profile
    ? recommendPlants(profile)
        .filter((plant) => !garden.some((entry) => entry.plantId === plant.id))
        .slice(0, 3)
    : [];
  const tasks = buildTasks(garden);
  const { state: weather, retry } = useWeather(profile?.location);
  const gardenPlants = SAMPLE_PLANTS.filter((p) => garden.some((e) => e.plantId === p.id));
  const growsIndoors = profile?.gardenSize === 'indoor';
  const alerts =
    weather.status === 'ready'
      ? buildAlerts(weather.forecast.days, weather.forecast.unit, gardenPlants, growsIndoors)
      : [];
  // null = no forecast yet, so scheduled notifications are left as they are.
  const notify = useWeatherNotifications(weather.status === 'ready' ? alerts : null);

  return (
    <Screen title="GreenStart" subtitle={greeting(new Date().getHours())}>
      <WeatherCard state={weather} onRetry={retry} onChangeLocation={editProfile} />
      <WeatherAlerts alerts={alerts} />
      {/* Indoor gardeners get no weather alerts, so there is nothing to notify them about. */}
      {growsIndoors ? null : (
        <NotifyCard
          status={notify.status}
          scheduledCount={notify.scheduledCount}
          lastRefresh={notify.lastRefresh}
          onTurnOn={notify.turnOn}
          onTurnOff={notify.turnOff}
          onSendTest={notify.sendTest}
          onRunRefresh={notify.runRefreshNow}
        />
      )}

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
        {tasks.map((task) => (
          <Pressable
            key={task.key}
            role="button"
            onPress={() => router.push(task.href)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Ionicons name={task.icon} size={22} color={Brand.primary} />
            <Text style={styles.taskText}>{task.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={Brand.textSecondary} />
          </Pressable>
        ))}
      </Card>

      <Pressable role="button" onPress={editProfile} hitSlop={8} style={styles.editLink}>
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
  taskText: {
    flex: 1,
    fontSize: 17,
    color: Brand.text,
  },
  pressed: {
    opacity: 0.6,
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
