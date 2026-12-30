import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { PrimaryButton } from '@/components/primary-button';
import { Card, SectionLabel } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { CONFIDENCE_INFO, SEVERITY_INFO, diagnose, type Severity } from '@/data/diagnosis';
import { SAMPLE_PLANTS } from '@/data/plants';
import { useGarden } from '@/state/garden';

const SEVERITY_COLOR: Record<Severity, string> = {
  mild: Brand.primary,
  moderate: Brand.warning,
  serious: '#C0392B',
};

/** Diagnosis step 3: the likely cause, how sure we are, how serious it is, and what to do. */
export default function ResultScreen() {
  const { plantId, symptoms = '' } = useLocalSearchParams<{ plantId: string; symptoms?: string }>();
  const { logStatus } = useGarden();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plant = SAMPLE_PLANTS.find((p) => p.id === plantId);
  const seen = symptoms.split(',').filter(Boolean);
  const { matches, confidence } = diagnose(plantId ?? '', seen);
  const top = matches[0];
  // Other causes worth knowing about, so a "most likely" answer never hides a close second.
  const alsoPossible = matches.slice(1).filter((m) => m.score >= 0.5).slice(0, 2);

  if (!plant) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <BackButton fallback="/diagnose" />
        </View>
        <Text style={styles.body}>We couldn&apos;t find that plant.</Text>
      </SafeAreaView>
    );
  }

  async function save() {
    if (!plant || !top) return;
    setSaving(true);
    setError(null);
    try {
      await logStatus(plant.id, 'struggling', `Possible ${top.condition.name.toLowerCase()} (${confidence} confidence)`);
      router.replace({
        pathname: '/confirm',
        params: {
          title: 'Saved to My Garden',
          message: `Logged on your ${plant.name}: possible ${top.condition.name.toLowerCase()}. Follow the treatment plan, then log how it's doing in a few days.`,
          emoji: plant.emoji,
          gardenLink: '1',
          finish: 'root',
        },
      });
    } catch {
      setError("Couldn't save. Please try again.");
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.top}>
        <BackButton fallback={{ pathname: '/diagnosis/[plantId]', params: { plantId: plant.id } }} />
        <Text style={styles.step}>Step 3 of 3</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>
          {plant.emoji} Possible diagnosis for your {plant.name}
        </Text>

        {top ? (
          <>
            <Text role="heading" style={styles.title}>
              {top.condition.name}
            </Text>
            <ConfidenceLine text={CONFIDENCE_INFO[confidence]} low={confidence === 'low'} />
            <SeverityMeter severity={top.condition.severity} />

            <Card>
              <Text style={styles.cardTitle}>What&apos;s happening</Text>
              <Text style={styles.body}>{top.condition.cause}</Text>
            </Card>

            <SectionLabel>Treatment plan</SectionLabel>
            <Card>
              {top.condition.treatment.map((step, i) => (
                <View key={step} style={styles.stepRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </Card>

            <SectionLabel>Prevention</SectionLabel>
            <Card>
              {top.condition.prevention.map((tip) => (
                <View key={tip} style={styles.bulletRow}>
                  <Ionicons name="shield-checkmark-outline" size={18} color={Brand.primary} />
                  <Text style={styles.bulletText}>{tip}</Text>
                </View>
              ))}
            </Card>

            {alsoPossible.length > 0 ? (
              <Text style={styles.also}>
                Also possible: {alsoPossible.map((m) => m.condition.name).join(', ')}
              </Text>
            ) : null}
          </>
        ) : (
          <Text role="heading" style={styles.title}>
            We couldn&apos;t match these symptoms
          </Text>
        )}

        {/* Low confidence: refine the answers or ask a person, as the original task design specified. */}
        {!top || confidence === 'low' ? <NotSure onRefine={() => router.back()} /> : null}
      </ScrollView>

      {top ? (
        <View style={styles.footer}>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label={saving ? 'Saving…' : 'Save to My Garden'} onPress={save} disabled={saving} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function ConfidenceLine({ text, low }: { text: string; low: boolean }) {
  return (
    <View style={styles.confidence}>
      <Ionicons
        name={low ? 'help-circle-outline' : 'checkmark-circle'}
        size={18}
        color={low ? Brand.warning : Brand.primaryDark}
      />
      <Text style={[styles.confidenceText, { color: low ? Brand.warning : Brand.primaryDark }]}>{text}</Text>
    </View>
  );
}

/** Testers in the paper prototype especially liked seeing how serious a problem was at a glance. */
function SeverityMeter({ severity }: { severity: Severity }) {
  const info = SEVERITY_INFO[severity];
  const color = SEVERITY_COLOR[severity];
  return (
    <View
      style={styles.meter}
      accessible
      role="meter"
      aria-label={`Severity: ${info.label}. ${info.advice}`}
      aria-valuemin={1}
      aria-valuemax={3}
      aria-valuenow={info.level}>
      <View style={styles.meterHeader}>
        <Text style={styles.meterLabel}>Severity</Text>
        <Text style={[styles.meterValue, { color }]}>{info.label}</Text>
      </View>
      <View style={styles.meterBar}>
        {[1, 2, 3].map((n) => (
          <View key={n} style={[styles.meterSegment, n <= info.level && { backgroundColor: color }]} />
        ))}
      </View>
      <Text style={styles.meterAdvice}>{info.advice}</Text>
    </View>
  );
}

function NotSure({ onRefine }: { onRefine: () => void }) {
  return (
    <View style={styles.notSure}>
      <Text style={styles.cardTitle}>Not sure? Two ways to get a clearer answer</Text>
      <Pressable role="button" onPress={onRefine} style={styles.notSureRow}>
        <Ionicons name="refresh-outline" size={20} color={Brand.primaryDark} />
        <Text style={styles.notSureLink}>Change your answers: tick only what you see clearly</Text>
      </Pressable>
      <View style={styles.notSureRow}>
        <Ionicons name="people-outline" size={20} color={Brand.primaryDark} />
        <Text style={styles.body}>
          Take a photo or a leaf to a local garden center or your county extension office. They diagnose plants for free or cheaply.
        </Text>
      </View>
    </View>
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
  kicker: {
    fontSize: 16,
    color: Brand.textSecondary,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.text,
    marginTop: -Spacing.two,
  },
  confidence: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: -Spacing.one,
  },
  confidenceText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  meter: {
    backgroundColor: Brand.card,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  meterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  meterValue: {
    fontSize: 17,
    fontWeight: '700',
  },
  meterBar: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  meterSegment: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: Brand.border,
  },
  meterAdvice: {
    fontSize: 16,
    color: Brand.text,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Brand.text,
  },
  body: {
    flex: 1,
    fontSize: 16,
    lineHeight: 23,
    color: Brand.text,
  },
  stepRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    paddingVertical: Spacing.one,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  stepText: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
    color: Brand.text,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
    paddingVertical: 2,
  },
  bulletText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: Brand.text,
  },
  also: {
    fontSize: 15,
    color: Brand.textSecondary,
  },
  notSure: {
    backgroundColor: '#FDF0E3',
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  notSureRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  notSureLink: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: Brand.primaryDark,
    textDecorationLine: 'underline',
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
