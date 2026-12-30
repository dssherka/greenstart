import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { Brand, Spacing } from '@/constants/theme';

type ConfirmParams = {
  title?: string;
  message?: string;
  emoji?: string;
  /** "1" adds a "Go to My Garden" link under the Done button. */
  gardenLink?: string;
  /** "root" makes Done close every screen above the tabs, e.g. after a multi-step flow. */
  finish?: string;
};

/**
 * Completion screen from the paper-prototype redesign: testers finished tasks but weren't sure
 * they had, so every save ends with a clear checkmark, a success vibration and a Done button.
 */
export default function ConfirmScreen() {
  const { title = 'Done!', message, emoji, gardenLink, finish } = useLocalSearchParams<ConfirmParams>();

  useEffect(() => {
    // Vibration is a nice extra; ignore devices that don't support it.
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, []);

  const done = () => {
    if (finish === 'root' && router.canDismiss()) router.dismissAll();
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const goToGarden = () => {
    if (router.canDismiss()) router.dismissAll();
    router.navigate('/garden');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View
        style={styles.center}
        accessible
        aria-live="polite"
        aria-label={[title, message].filter(Boolean).join(/[.!?]$/.test(title) ? ' ' : '. ')}>
        {emoji ? <Text style={styles.emoji}>{emoji}</Text> : null}
        <View style={styles.check}>
          <Ionicons name="checkmark" size={44} color={Brand.primaryDark} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
      <View style={styles.footer}>
        <PrimaryButton label="Done" onPress={done} />
        {gardenLink === '1' ? (
          <Pressable role="button" hitSlop={8} onPress={goToGarden} style={styles.link}>
            <Text style={styles.linkText}>Go to My Garden</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  emoji: {
    fontSize: 56,
  },
  check: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: Brand.primary,
    backgroundColor: Brand.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.two,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.text,
    textAlign: 'center',
  },
  message: {
    fontSize: 17,
    lineHeight: 24,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  footer: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  link: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  linkText: {
    fontSize: 17,
    fontWeight: '600',
    color: Brand.primaryDark,
  },
});
