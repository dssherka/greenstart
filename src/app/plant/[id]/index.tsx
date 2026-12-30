import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { CareRow } from '@/components/care-row';
import { PrimaryButton } from '@/components/primary-button';
import { Card } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { INDOOR_NOTE, PLANT_CARE, type PlantCare } from '@/data/care';
import { addedPhrase, formatTimestamp, healthOption, type GardenPlant } from '@/data/garden';
import { SAMPLE_PLANTS, type Difficulty, type Plant } from '@/data/plants';
import { checkFit } from '@/data/recommend';
import { useGarden } from '@/state/garden';
import { useProfile } from '@/state/profile';

// Grow / Maintain / Status: the three categories from the HCI design (usability goal 3).
const TABS = ['Grow', 'Maintain', 'Status'] as const;
type Tab = (typeof TABS)[number];

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  Easy: 'Beginner friendly',
  Medium: 'Some experience helps',
  Hard: 'For experienced gardeners',
};

export default function PlantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useProfile();
  const { getEntry, addPlant, removePlant } = useGarden();
  const [tab, setTab] = useState<Tab>('Grow');
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const plant = SAMPLE_PLANTS.find((p) => p.id === id);
  const care = plant ? PLANT_CARE[plant.id] : undefined;

  if (!plant) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <BackButton />
        </View>
        <Text style={styles.missing}>We couldn&apos;t find that plant.</Text>
      </SafeAreaView>
    );
  }

  const fit = profile ? checkFit(profile, plant) : undefined;
  const growsIndoors = profile?.gardenSize === 'indoor' && plant.indoor;
  const entry = getEntry(plant.id);
  const openLog = () => router.push({ pathname: '/plant/[id]/log', params: { id: plant.id } });

  async function add() {
    if (!plant) return;
    await addPlant(plant.id);
    router.push({
      pathname: '/confirm',
      params: {
        title: 'Added to your garden!',
        message: `${plant.name} is now in My Garden. Log how it's doing from the Status tab.`,
        emoji: plant.emoji,
        gardenLink: '1',
      },
    });
  }

  async function remove() {
    if (!plant) return;
    await removePlant(plant.id);
    setConfirmingRemove(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.top}>
        <BackButton />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.emoji}>{plant.emoji}</Text>
          <Text role="heading" style={styles.name}>
            {plant.name}
          </Text>
          <Text style={[styles.badge, plant.difficulty !== 'Easy' && styles.badgeMedium]}>
            {DIFFICULTY_LABEL[plant.difficulty]}
          </Text>
          {fit ? (
            <View style={styles.fitRow}>
              <Ionicons
                name={fit.fits ? 'checkmark-circle' : 'alert-circle-outline'}
                size={18}
                color={fit.fits ? Brand.primaryDark : Brand.warning}
              />
              <Text style={[styles.fitText, { color: fit.fits ? Brand.primaryDark : Brand.warning }]}>
                {fit.fits ? 'Fits your garden' : fit.reasons.join(' · ')}
              </Text>
            </View>
          ) : null}
        </View>

        {entry ? (
          <View style={styles.inGarden}>
            <View style={styles.inGardenRow}>
              <Ionicons name="leaf" size={18} color={Brand.primaryDark} />
              <Text style={styles.inGardenText}>In your garden · {addedPhrase(entry.addedAt)}</Text>
            </View>
            {/* Removing deletes the status history too, so ask first (error prevention). */}
            {confirmingRemove ? (
              <View style={styles.removeConfirm}>
                <Text style={styles.removeQuestion}>
                  Remove {plant.name} and its status history from your garden?
                </Text>
                <View style={styles.removeButtons}>
                  <Pressable role="button" onPress={() => setConfirmingRemove(false)} style={styles.cancelButton}>
                    <Text style={styles.cancelText}>Keep it</Text>
                  </Pressable>
                  <Pressable role="button" onPress={remove} style={styles.removeButton}>
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable role="button" hitSlop={8} onPress={() => setConfirmingRemove(true)}>
                <Text style={styles.removeLink}>Remove from my garden</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <PrimaryButton label="Add to My Garden" onPress={add} />
        )}

        <View role="tablist" style={styles.tabs}>
          {TABS.map((name) => {
            const selected = name === tab;
            return (
              <Pressable
                key={name}
                role="tab"
                aria-selected={selected}
                onPress={() => setTab(name)}
                style={[styles.tab, selected && styles.tabSelected]}>
                <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{name}</Text>
              </Pressable>
            );
          })}
        </View>

        {!care && tab !== 'Status' ? (
          <Text style={styles.missing}>The care guide for this plant is coming soon.</Text>
        ) : null}
        {care && tab === 'Grow' ? <GrowTab plant={plant} care={care} growsIndoors={growsIndoors} /> : null}
        {care && tab === 'Maintain' ? <MaintainTab care={care} /> : null}
        {tab === 'Status' ? (
          <StatusTab
            plantName={plant.name}
            entry={entry}
            onLog={openLog}
            onDiagnose={() => router.push({ pathname: '/diagnosis/[plantId]', params: { plantId: plant.id } })}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function GrowTab({ plant, care, growsIndoors }: { plant: Plant; care: PlantCare; growsIndoors: boolean }) {
  return (
    <Card>
      <CareRow icon="sunny-outline" label="Sunlight" text={plant.sunlight} />
      <CareRow icon="layers-outline" label="Soil" text={care.soil.text} why={care.soil.why} />
      <CareRow icon="thermometer-outline" label="Temperature" text={care.temperature} />
      <CareRow icon="leaf-outline" label="How to start" text={care.start.text} why={care.start.why} />
      {/* Indoor growers keep the plant inside, so "move outside" would only confuse them. */}
      {care.moveOutside && !growsIndoors ? (
        <CareRow icon="exit-outline" label="Move outside" text={care.moveOutside} />
      ) : null}
      {growsIndoors ? (
        <CareRow icon="home-outline" label="Growing indoors" text={INDOOR_NOTE.text} why={INDOOR_NOTE.why} />
      ) : null}
      <CareRow icon="resize-outline" label="Spacing" text={care.spacing} />
      <CareRow icon="basket-outline" label="Harvest" text={`${plant.daysToHarvest} from planting`} />
    </Card>
  );
}

function MaintainTab({ care }: { care: PlantCare }) {
  return (
    <Card>
      <CareRow icon="water-outline" label="Watering" text={care.water.text} why={care.water.why} />
      <CareRow icon="nutrition-outline" label="Feeding" text={care.feed.text} why={care.feed.why} />
      {care.support ? (
        <CareRow icon="construct-outline" label="Support" text={care.support.text} why={care.support.why} />
      ) : null}
      <CareRow icon="bug-outline" label="Pests" text={care.pests.text} why={care.pests.why} />
      {care.tip ? <CareRow icon="star-outline" label="Tip" text={care.tip.text} why={care.tip.why} /> : null}
    </Card>
  );
}

type StatusTabProps = {
  plantName: string;
  entry: GardenPlant | undefined;
  onLog: () => void;
  onDiagnose: () => void;
};

// Empty state from the usability-tested redesign: testers misread a text-only message, so the
// space shows a large "+" that doubles as the shortcut to log the plant's status.
function StatusTab({ plantName, entry, onLog, onDiagnose }: StatusTabProps) {
  if (!entry || entry.logs.length === 0) {
    return (
      <View style={styles.status}>
        <Pressable
          role="button"
          aria-label={`Log ${plantName}'s status`}
          onPress={onLog}
          style={({ pressed }) => [styles.plusCircle, pressed && styles.pressed]}>
          <Ionicons name="add" size={36} color={Brand.primaryDark} />
        </Pressable>
        <Text style={styles.statusTitle}>No status logged yet</Text>
        <Text style={styles.statusBody}>
          Tap + to record your plant&apos;s health.
          {entry ? '' : ' This also adds it to My Garden.'}
        </Text>
      </View>
    );
  }

  const struggling = entry.logs[0].health === 'struggling';

  return (
    <View style={styles.history}>
      {struggling ? (
        <Pressable
          role="button"
          onPress={onDiagnose}
          style={({ pressed }) => [styles.diagnoseCallout, pressed && styles.pressed]}>
          <Ionicons name="medkit" size={22} color={Brand.warning} />
          <View style={styles.diagnoseText}>
            <Text style={styles.diagnoseTitle}>Find out what&apos;s wrong</Text>
            <Text style={styles.diagnoseBody}>Tick the symptoms you see and get a treatment plan.</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Brand.warning} />
        </Pressable>
      ) : null}
      <PrimaryButton label="Log Status" onPress={onLog} />
      <Card>
        {entry.logs.map((log) => {
          const option = healthOption(log.health);
          return (
            <View
              key={log.id}
              style={styles.logRow}
              accessible
              aria-label={`${option.label}, ${formatTimestamp(log.at)}.${log.note ? ` ${log.note}` : ''}`}>
              <Text style={styles.logEmoji}>{option.emoji}</Text>
              <View style={styles.logBody}>
                <Text style={styles.logLabel}>{option.label}</Text>
                <Text style={styles.logTime}>{formatTimestamp(log.at)}</Text>
                {log.note ? <Text style={styles.logNote}>{log.note}</Text> : null}
              </View>
            </View>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  top: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  emoji: {
    fontSize: 64,
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.text,
  },
  badge: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.primaryDark,
    backgroundColor: Brand.primarySoft,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.small,
    overflow: 'hidden',
  },
  badgeMedium: {
    color: Brand.warning,
    backgroundColor: '#FDF0E3',
  },
  fitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  fitText: {
    fontSize: 15,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Brand.border,
    borderRadius: Radius.medium,
    padding: 3,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.medium - 2,
  },
  tabSelected: {
    backgroundColor: Brand.card,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.textSecondary,
  },
  tabTextSelected: {
    color: Brand.primaryDark,
  },
  missing: {
    fontSize: 17,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.four,
  },
  status: {
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  pressed: {
    opacity: 0.6,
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
  statusTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Brand.text,
  },
  statusBody: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  history: {
    gap: Spacing.three,
  },
  diagnoseCallout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: '#FDF0E3',
    borderRadius: Radius.medium,
    padding: Spacing.three,
  },
  diagnoseText: {
    flex: 1,
    gap: 2,
  },
  diagnoseTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Brand.text,
  },
  diagnoseBody: {
    fontSize: 15,
    color: Brand.textSecondary,
  },
  logRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  logEmoji: {
    fontSize: 26,
  },
  logBody: {
    flex: 1,
    gap: 2,
  },
  logLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: Brand.text,
  },
  logTime: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
  logNote: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.text,
    marginTop: Spacing.one,
  },
  inGarden: {
    backgroundColor: Brand.primarySoft,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  inGardenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  inGardenText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Brand.primaryDark,
  },
  removeLink: {
    fontSize: 15,
    color: Brand.textSecondary,
    textDecorationLine: 'underline',
  },
  removeConfirm: {
    gap: Spacing.two,
  },
  removeQuestion: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.text,
  },
  removeButtons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.small,
    backgroundColor: Brand.card,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.primaryDark,
  },
  removeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.small,
    backgroundColor: '#C0392B',
  },
  removeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
