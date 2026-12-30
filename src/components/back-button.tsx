import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Brand, Spacing } from '@/constants/theme';

type BackButtonProps = {
  /** Where to go when there is no previous screen, e.g. a page opened from a link or a web refresh. */
  fallback?: Href;
};

/** "< Back" in the top-left. Usability testing showed users need a way back on every screen. */
export function BackButton({ fallback = '/' }: BackButtonProps) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(fallback));

  return (
    <Pressable role="button" aria-label="Back" hitSlop={12} onPress={goBack} style={styles.back}>
      <Ionicons name="chevron-back" size={22} color={Brand.primaryDark} />
      <Text style={styles.text}>Back</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: Spacing.one,
  },
  text: {
    fontSize: 17,
    color: Brand.primaryDark,
  },
});
