import { StyleSheet, Text, View } from 'react-native';

import { Card, Screen } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';

// The guided flow from the HCI design. Each step becomes its own screen in a later build.
const STEPS = [
  'Pick the plant that looks sick',
  'Describe what you see on the leaves, stems, and roots',
  'Get a diagnosis, a severity rating, and a treatment plan',
];

export default function DiagnoseScreen() {
  return (
    <Screen title="Diagnose a Plant" subtitle="Answer a few questions to find out what's wrong">
      <Card>
        {STEPS.map((step, i) => (
          <View key={step} style={styles.row}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{i + 1}</Text>
            </View>
            <Text style={styles.body}>{step}</Text>
          </View>
        ))}
      </Card>

      <View style={styles.buttonDisabled}>
        <Text style={styles.buttonText}>Start Diagnosis (coming soon)</Text>
      </View>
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
  body: {
    flex: 1,
    fontSize: 17,
    color: Brand.text,
  },
  buttonDisabled: {
    backgroundColor: Brand.primary,
    opacity: 0.5,
    borderRadius: Radius.medium,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
