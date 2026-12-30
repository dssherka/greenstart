import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand, Radius, Spacing } from '@/constants/theme';
import type { Option } from '@/data/profile';

type OptionListProps<T extends string> = {
  options: Option<T>[];
  selected: T | undefined;
  onSelect: (value: T) => void;
};

/** A single-choice list of large, tappable cards (a radio group for screen readers). */
export function OptionList<T extends string>({ options, selected, onSelect }: OptionListProps<T>) {
  return (
    <View role="radiogroup" style={styles.list}>
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={isSelected}
            aria-label={`${option.label}. ${option.detail}`}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [styles.card, isSelected && styles.cardSelected, pressed && styles.pressed]}>
            <Text style={styles.emoji}>{option.emoji}</Text>
            <View style={styles.text}>
              <Text style={styles.label}>{option.label}</Text>
              <Text style={styles.detail}>{option.detail}</Text>
            </View>
            <Ionicons
              name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
              size={26}
              color={isSelected ? Brand.primaryDark : Brand.border}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: Brand.card,
    borderRadius: Radius.large,
    borderWidth: 2,
    borderColor: Brand.border,
    padding: Spacing.three,
    minHeight: 72,
  },
  cardSelected: {
    borderColor: Brand.primary,
    backgroundColor: Brand.primarySoft,
  },
  pressed: {
    opacity: 0.8,
  },
  emoji: {
    fontSize: 28,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.text,
  },
  detail: {
    fontSize: 15,
    color: Brand.textSecondary,
  },
});
