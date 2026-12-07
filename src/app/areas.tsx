import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColorYourDay } from '../data/ColorYourDayProvider';
import { AreasManager } from '../features/areas/AreasManager';
import { theme } from '../ui/theme';

export default function AreasScreen() {
  const router = useRouter();
  const { areas, addArea, editArea, removeArea } = useColorYourDay();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={['bottom', 'left', 'right']}>
      <AreasManager
        areas={areas}
        onAddArea={addArea}
        onEditArea={editArea}
        onRemoveArea={removeArea}
        onReplayOnboarding={() => router.push('/onboarding')}
      />
    </SafeAreaView>
  );
}
