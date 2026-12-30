import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { OnboardingStep } from '@/components/onboarding-step';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { useOnboardingDraft } from '@/state/onboarding-draft';

export default function LocationStep() {
  const { draft, update } = useOnboardingDraft();
  const location = draft.location ?? '';
  const isValid = location.trim().length >= 2;
  const next = () => {
    if (!isValid) return;
    update({ location: location.trim() });
    router.push('/onboarding/sunlight');
  };

  return (
    <OnboardingStep
      step={1}
      title="Where's your garden?"
      subtitle="We use this to suggest plants that suit your climate."
      nextDisabled={!isValid}
      onNext={next}>
      <View style={styles.inputBox}>
        <Ionicons name="location-outline" size={22} color={Brand.textSecondary} />
        <TextInput
          value={location}
          onChangeText={(text) => update({ location: text })}
          placeholder="ZIP code or city"
          placeholderTextColor={Brand.textSecondary}
          accessibilityLabel="ZIP code or city"
          autoCapitalize="words"
          autoCorrect={false}
          autoComplete="postal-code"
          returnKeyType="next"
          onSubmitEditing={next}
          style={styles.input}
        />
      </View>
      <Text style={styles.hint}>For example: 02115 or Boston, MA</Text>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: Brand.card,
    borderRadius: Radius.medium,
    borderWidth: 2,
    borderColor: Brand.border,
    paddingHorizontal: Spacing.three,
  },
  input: {
    flex: 1,
    fontSize: 18,
    paddingVertical: Spacing.three,
    color: Brand.text,
  },
  hint: {
    fontSize: 15,
    color: Brand.textSecondary,
    marginTop: -Spacing.three,
  },
});
