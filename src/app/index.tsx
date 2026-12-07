import { Link } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColorYourDay } from '../data/ColorYourDayProvider';
import { getTodayDateKey, getWeekDateKeys } from '../domain/dates';
import { DayColorCanvas } from '../features/calendar/DayColorCanvas';
import { WeekGlanceView } from '../features/calendar/WeekGlanceView';
import { OnboardingFlow } from '../features/onboarding/OnboardingFlow';
import { PrimaryButton, Text } from '../ui/components';
import { radius, spacing, theme } from '../ui/theme';

type ViewMode = 'day' | 'week';

export default function HomeScreen() {
  const {
    ready,
    error,
    onboardingCompleted,
    areas,
    blocksByDate,
    ensureWeekLoaded,
    paintHour,
    clearDay,
    completeOnboarding,
    retry,
  } = useColorYourDay();

  const [mode, setMode] = useState<ViewMode>('day');
  const [activeDateKey, setActiveDateKey] = useState<string>(() => getTodayDateKey());

  const activeWeekKeys = useMemo(() => getWeekDateKeys(activeDateKey), [activeDateKey]);

  useEffect(() => {
    if (!ready || !onboardingCompleted) return;
    void ensureWeekLoaded(activeWeekKeys);
  }, [ready, onboardingCompleted, activeWeekKeys, ensureWeekLoaded]);

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Storage unavailable</Text>
          <Text style={styles.stateMessage}>{error}</Text>
          <PrimaryButton label="Retry" onPress={retry} />
        </View>
      </SafeAreaView>
    );
  }

  if (!ready) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={theme.ink} />
        <Text style={styles.loadingText}>Opening your colors...</Text>
      </SafeAreaView>
    );
  }

  if (!onboardingCompleted) {
    return <OnboardingFlow existingAreas={areas} onComplete={completeOnboarding} />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.topHeader}>
        <View style={styles.segmentedControl} accessibilityRole="tablist">
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'day' }}
            onPress={() => setMode('day')}
            style={[styles.segment, mode === 'day' && styles.segmentActive]}
          >
            <Text style={[styles.segmentLabel, mode === 'day' && styles.segmentLabelActive]}>
              Day
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'week' }}
            onPress={() => setMode('week')}
            style={[styles.segment, mode === 'week' && styles.segmentActive]}
          >
            <Text style={[styles.segmentLabel, mode === 'week' && styles.segmentLabelActive]}>
              Week
            </Text>
          </Pressable>
        </View>

        <Link href="/areas" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Manage life areas and colors"
            style={({ pressed }) => [styles.areasButton, pressed && styles.areasButtonPressed]}
          >
            <View style={styles.miniDots}>
              {areas.slice(0, 3).map((area) => (
                <View
                  key={area.id}
                  style={[styles.miniDot, { backgroundColor: area.color }]}
                />
              ))}
            </View>
            <Text style={styles.areasButtonText}>Areas</Text>
          </Pressable>
        </Link>
      </View>

      {mode === 'day' ? (
        <DayColorCanvas
          dateKey={activeDateKey}
          onSelectDate={setActiveDateKey}
          areas={areas}
          blocksByDate={blocksByDate}
          onPaintHour={paintHour}
          onClearDay={clearDay}
        />
      ) : (
        <WeekGlanceView
          anchorDateKey={activeDateKey}
          onChangeAnchorDate={setActiveDateKey}
          onOpenDay={(dateKey) => {
            setActiveDateKey(dateKey);
            setMode('day');
          }}
          areas={areas}
          blocksByDate={blocksByDate}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  centered: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  stateBox: {
    width: '100%',
    maxWidth: 340,
    gap: spacing.md,
  },
  stateTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.ink,
    textAlign: 'center',
  },
  stateMessage: {
    fontSize: 15,
    color: theme.inkSecondary,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.inkMuted,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: theme.surface,
    borderRadius: radius.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: theme.border,
  },
  segment: {
    minWidth: 74,
    minHeight: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  segmentActive: {
    backgroundColor: theme.ink,
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.inkSecondary,
  },
  segmentLabelActive: {
    color: theme.white,
  },
  areasButton: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
  },
  areasButtonPressed: {
    opacity: 0.75,
  },
  miniDots: {
    flexDirection: 'row',
    gap: 3,
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  areasButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.ink,
  },
});
