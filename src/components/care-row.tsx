import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Brand, Spacing } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type CareRowProps = {
  icon: IconName;
  label: string;
  text: string;
  /** Optional reason, shown under the instruction. */
  why?: string;
};

/** One care instruction: icon, short label, the instruction, and why it matters. */
export function CareRow({ icon, label, text, why }: CareRowProps) {
  return (
    <View style={styles.row} accessible aria-label={`${label}: ${text}.${why ? ` Why: ${why}` : ''}`}>
      <Ionicons name={icon} size={22} color={Brand.primary} style={styles.icon} />
      <View style={styles.body}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.text}>{text}</Text>
        {why ? (
          <View style={styles.whyRow}>
            <Ionicons name="bulb-outline" size={15} color={Brand.textSecondary} style={styles.whyIcon} />
            <Text style={styles.why}>
              <Text style={styles.whyLabel}>Why: </Text>
              {why}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  icon: {
    marginTop: 2,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  text: {
    fontSize: 17,
    lineHeight: 23,
    color: Brand.text,
  },
  whyRow: {
    flexDirection: 'row',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  whyIcon: {
    marginTop: 2,
  },
  why: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: Brand.textSecondary,
  },
  whyLabel: {
    fontWeight: '600',
  },
});
