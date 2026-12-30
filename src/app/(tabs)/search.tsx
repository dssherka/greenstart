import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { PlantRow } from '@/components/plant-row';
import { Card, Screen } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { SAMPLE_PLANTS } from '@/data/plants';
import { describeProfile } from '@/data/profile';
import { checkFit } from '@/data/recommend';
import { useProfile } from '@/state/profile';

export default function SearchScreen() {
  const { profile } = useProfile();
  const [query, setQuery] = useState('');

  // Every plant gets a "will it grow here?" check; plants that fit are listed first.
  const results = SAMPLE_PLANTS.filter((plant) => plant.name.toLowerCase().includes(query.trim().toLowerCase()))
    .map((plant) => ({ plant, fit: profile ? checkFit(profile, plant) : undefined }))
    .sort((a, b) => Number(b.fit?.fits ?? false) - Number(a.fit?.fits ?? false));
  const fitCount = results.filter((r) => r.fit?.fits).length;

  return (
    <Screen title="Search Plants" subtitle="Find out how to grow anything">
      {profile ? (
        <Text style={styles.summary}>
          Checked against your garden: {describeProfile(profile)}
        </Text>
      ) : null}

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
        <>
          {profile ? (
            <Text style={styles.count}>
              {fitCount} of {results.length} fit your garden
            </Text>
          ) : null}
          <Card>
            {results.map(({ plant, fit }) => (
              <PlantRow
                key={plant.id}
                plant={plant}
                fit={fit}
                onPress={() => router.push({ pathname: '/plant/[id]', params: { id: plant.id } })}
              />
            ))}
          </Card>
        </>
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
  summary: {
    fontSize: 15,
    color: Brand.textSecondary,
    marginTop: -Spacing.two,
  },
  count: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: {
    fontSize: 17,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.four,
  },
});
