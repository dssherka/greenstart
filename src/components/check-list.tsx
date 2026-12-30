import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand, Radius, Spacing } from '@/constants/theme';

type CheckItem = { id: string; label: string };

type CheckListProps = {
  items: CheckItem[];
  checked: string[];
  onToggle: (id: string) => void;
};

/** A list of large tappable checkboxes for "tick everything that applies" questions. */
export function CheckList({ items, checked, onToggle }: CheckListProps) {
  return (
    <View style={styles.list}>
      {items.map((item) => {
        const isChecked = checked.includes(item.id);
        return (
          <Pressable
            key={item.id}
            role="checkbox"
            aria-checked={isChecked}
            aria-label={item.label}
            onPress={() => onToggle(item.id)}
            style={({ pressed }) => [styles.item, isChecked && styles.itemChecked, pressed && styles.pressed]}>
            <Ionicons
              name={isChecked ? 'checkbox' : 'square-outline'}
              size={26}
              color={isChecked ? Brand.primaryDark : Brand.textSecondary}
            />
            <Text style={styles.label}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.two,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: Brand.card,
    borderRadius: Radius.medium,
    borderWidth: 2,
    borderColor: Brand.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    minHeight: 56,
  },
  itemChecked: {
    borderColor: Brand.primary,
    backgroundColor: Brand.primarySoft,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    flex: 1,
    fontSize: 17,
    lineHeight: 23,
    color: Brand.text,
  },
});
