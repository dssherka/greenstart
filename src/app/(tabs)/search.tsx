import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, Screen } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { SAMPLE_PLANTS } from '@/data/plants';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const results = SAMPLE_PLANTS.filter((plant) =>
    plant.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <Screen title="Search Plants" subtitle="Find out how to grow anything">
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={Brand.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Try “cherry tomato”"
          placeholderTextColor={Brand.textSecondary}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

      {results.length === 0 ? (
        <Text style={styles.empty}>No plants match “{query}”.</Text>
      ) : (
        <Card>
          {results.map((plant) => (
            <View key={plant.id} style={styles.row}>
              <Text style={styles.emoji}>{plant.emoji}</Text>
              <View style={styles.rowText}>
                <Text style={styles.name}>{plant.name}</Text>
                <Text style={styles.meta}>
                  {plant.sunlight} · {plant.daysToHarvest}
                </Text>
              </View>
              <Text style={[styles.badge, plant.difficulty !== 'Easy' && styles.badgeMedium]}>
                {plant.difficulty}
              </Text>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: Brand.card,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  input: {
    flex: 1,
    fontSize: 17,
    paddingVertical: Spacing.three,
    color: Brand.text,
  },
  empty: {
    fontSize: 17,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.four,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  emoji: {
    fontSize: 28,
  },
  rowText: {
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
    color: Brand.primaryDark,
    backgroundColor: Brand.primarySoft,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.small,
    overflow: 'hidden',
  },
  badgeMedium: {
    color: Brand.warning,
    backgroundColor: '#FDF0E3',
  },
});
