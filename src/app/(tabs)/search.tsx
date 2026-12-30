import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { PlantRow } from '@/components/plant-row';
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
          accessibilityLabel="Search plants"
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
            <PlantRow key={plant.id} plant={plant} />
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
});
