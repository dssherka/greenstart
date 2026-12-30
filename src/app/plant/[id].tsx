import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { CareRow } from '@/components/care-row';
import { Card } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { INDOOR_NOTE, PLANT_CARE, type PlantCare } from '@/data/care';
import { SAMPLE_PLANTS, type Difficulty, type Plant } from '@/data/plants';
import { checkFit } from '@/data/recommend';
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
  const [tab, setTab] = useState<Tab>('Grow');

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
        {tab === 'Status' ? <StatusTab /> : null}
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

// Empty state from the usability-tested redesign: a dashed "+" instead of a message testers misread.
// Logging arrives with My Garden, so for now it says so rather than offering a button that does nothing.
function StatusTab() {
  return (
    <View style={styles.status}>
      <View style={styles.plusCircle}>
        <Ionicons name="add" size={36} color={Brand.textSecondary} />
      </View>
      <Text style={styles.statusTitle}>No status logged yet</Text>
      <Text style={styles.statusBody}>
        Logging your plant&apos;s health arrives with My Garden in the next update.
      </Text>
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
  plusCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Brand.textSecondary,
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
});
