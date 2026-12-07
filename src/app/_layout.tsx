import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ColorYourDayProvider } from '../data/ColorYourDayProvider';
import { theme } from '../ui/theme';

export default function RootLayout() {
  return (
    <ColorYourDayProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.bg },
          headerTintColor: theme.ink,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: theme.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="areas" options={{ title: 'Life Areas' }} />
        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false, presentation: 'modal' }}
        />
      </Stack>
    </ColorYourDayProvider>
  );
}
