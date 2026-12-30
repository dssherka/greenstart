import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Brand, Spacing } from '@/constants/theme';

// Empty state reuses the dashed "+" pattern from the usability-tested Status screen.
export default function GardenScreen() {
  return (
    <Screen title="Your Garden" subtitle="Plants you're growing">
      <View style={styles.empty}>
        <View style={styles.plusCircle}>
          <Ionicons name="add" size={36} color={Brand.textSecondary} />
        </View>
        <Text style={styles.emptyTitle}>No plants yet</Text>
        <Text style={styles.emptyBody}>Search for a plant and add it to your garden to track it here.</Text>
      </View>
    </Screen>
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
    borderColor: Brand.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Brand.text,
  },
  emptyBody: {
    fontSize: 16,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
});
