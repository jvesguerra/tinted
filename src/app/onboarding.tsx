import { useRouter } from 'expo-router';
import { useColorYourDay } from '../data/ColorYourDayProvider';
import { OnboardingFlow } from '../features/onboarding/OnboardingFlow';

export default function OnboardingScreen() {
  const router = useRouter();
  const { areas, completeOnboarding } = useColorYourDay();

  return (
    <OnboardingFlow
      existingAreas={areas}
      onCancel={() => router.back()}
      onComplete={async (drafts) => {
        const result = await completeOnboarding(drafts);
        if (result.ok) {
          router.back();
        }
        return result;
      }}
    />
  );
}
