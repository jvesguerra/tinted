import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { summarizeWeekBlocks } from '../../domain/analytics';
import {
  addDays,
  DAY_HOURS,
  formatHourShort,
  formatWeekRangeLabel,
  getDayParts,
  getTodayDateKey,
  getWeekDateKeys,
} from '../../domain/dates';
import type { DayBlock, LifeArea } from '../../domain/types';
import { EditorialCard, Text } from '../../ui/components';
import { radius, spacing, theme } from '../../ui/theme';

const LABELED_HOURS = new Set([6, 9, 12, 15, 18, 21]);

export function WeekGlanceView({
  anchorDateKey,
  onChangeAnchorDate,
  onOpenDay,
  areas,
  blocksByDate,
}: {
  anchorDateKey: string;
  onChangeAnchorDate: (nextDateKey: string) => void;
  onOpenDay: (dateKey: string) => void;
  areas: LifeArea[];
  blocksByDate: Record<string, DayBlock[]>;
}) {
  const todayKey = getTodayDateKey();
  const weekKeys = getWeekDateKeys(anchorDateKey);
  const isCurrentWeek = weekKeys.includes(todayKey);
  const weekRangeLabel = formatWeekRangeLabel(weekKeys);
  const areaMap = new Map(areas.map((area) => [area.id, area]));

  const summary = summarizeWeekBlocks(weekKeys, blocksByDate, areas);

  const maxAreaHours = summary.stats.reduce((max, stat) => Math.max(max, stat.hours), 1);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Week range header */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Text style={styles.weekTitle}>{weekRangeLabel}</Text>
          {!isCurrentWeek ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Jump to this week"
              onPress={() => onChangeAnchorDate(todayKey)}
              style={styles.thisWeekChip}
            >
              <Text style={styles.thisWeekText}>This week</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.controls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous week"
            onPress={() => onChangeAnchorDate(addDays(anchorDateKey, -7))}
            style={styles.stepButton}
          >
            <Text style={styles.stepButtonText}>‹</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next week"
            onPress={() => onChangeAnchorDate(addDays(anchorDateKey, 7))}
            style={styles.stepButton}
          >
            <Text style={styles.stepButtonText}>›</Text>
          </Pressable>
        </View>
      </View>

      {/* One-glance 7-day color grid */}
      <EditorialCard style={styles.gridCard}>
        <View style={styles.gridHeader}>
          <View style={styles.axisSpacer} />
          {weekKeys.map((key) => {
            const parts = getDayParts(key);
            const isToday = key === todayKey;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`Open ${parts.fullLabel}`}
                onPress={() => onOpenDay(key)}
                style={styles.colHeader}
              >
                <Text style={[styles.colDayLetter, isToday && styles.colTodayAccent]}>
                  {parts.weekday.slice(0, 1)}
                </Text>
                <View style={[styles.colNumWrap, isToday && styles.colNumToday]}>
                  <Text style={[styles.colDayNum, isToday && styles.colDayNumToday]}>
                    {parts.dayNumber}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.gridBody}>
          {/* Left hour axis */}
          <View style={styles.hourAxis}>
            {DAY_HOURS.map((hour) => (
              <View key={hour} style={styles.axisCell}>
                {LABELED_HOURS.has(hour) ? (
                  <Text style={styles.axisLabel}>{formatHourShort(hour)}</Text>
                ) : null}
              </View>
            ))}
          </View>

          {/* 7 day columns */}
          {weekKeys.map((key) => {
            const parts = getDayParts(key);
            const blockMap = new Map(
              (blocksByDate[key] ?? []).map((block) => [block.hour, block.areaId]),
            );
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`Color ${parts.fullLabel}`}
                onPress={() => onOpenDay(key)}
                style={({ pressed }) => [
                  styles.dayColumn,
                  pressed && styles.columnPressed,
                ]}
              >
                {DAY_HOURS.map((hour) => {
                  const areaId = blockMap.get(hour);
                  const area = areaId ? areaMap.get(areaId) : undefined;
                  return (
                    <View
                      key={hour}
                      style={[
                        styles.miniCell,
                        area ? { backgroundColor: area.color } : null,
                      ]}
                    />
                  );
                })}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.gridHint}>Tap any day column to color it.</Text>
      </EditorialCard>

      {/* Missing color callout */}
      {summary.totalHours === 0 ? (
        <View style={styles.neutralBanner}>
          <Text style={styles.neutralBannerText}>
            No hours colored this week yet. Tap any day above to start painting.
          </Text>
        </View>
      ) : summary.missingAreas.length > 0 ? (
        <View style={styles.missingBanner}>
          <Text style={styles.missingBannerTitle}>
            Not on your week yet
          </Text>
          <View style={styles.missingChips}>
            {summary.missingAreas.map((area) => (
              <View key={area.id} style={styles.missingChip}>
                <View style={[styles.missingDot, { backgroundColor: area.color }]} />
                <Text style={styles.missingChipText}>{area.name}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.missingBannerCopy}>
            A missing color is an area waiting for room. Tap any day to make space for it.
          </Text>
        </View>
      ) : (
        <View style={styles.completeBanner}>
          <Text style={styles.completeBannerText}>
            Every life area shows up in your week.
          </Text>
        </View>
      )}

      {/* Breakdown by life area */}
      <View style={styles.breakdownSection}>
        <View style={styles.breakdownHeader}>
          <Text style={styles.breakdownTitle}>Where your week goes</Text>
          <Text style={styles.breakdownTotal}>{summary.totalHours}h total</Text>
        </View>

        <View style={styles.statList}>
          {summary.stats.map((stat) => {
            const widthPercent =
              stat.hours > 0 ? Math.max(8, Math.round((stat.hours / maxAreaHours) * 100)) : 0;
            return (
              <View key={stat.area.id} style={styles.statRow}>
                <View style={styles.statTop}>
                  <View style={styles.statNameGroup}>
                    <View
                      style={[styles.statDot, { backgroundColor: stat.area.color }]}
                    />
                    <Text style={styles.statName}>{stat.area.name}</Text>
                  </View>
                  <Text
                    style={[
                      styles.statHours,
                      stat.hours === 0 && styles.statHoursZero,
                    ]}
                  >
                    {stat.hours}h
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  {stat.hours > 0 ? (
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${widthPercent}%`,
                          backgroundColor: stat.area.color,
                        },
                      ]}
                    />
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  weekTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: theme.ink,
  },
  thisWeekChip: {
    backgroundColor: theme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  thisWeekText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.accent,
  },
  controls: {
    flexDirection: 'row',
    gap: 6,
  },
  stepButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonText: {
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '600',
    color: theme.ink,
  },
  gridCard: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  gridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  axisSpacer: {
    width: 28,
  },
  colHeader: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  colDayLetter: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.inkMuted,
  },
  colTodayAccent: {
    color: theme.accent,
  },
  colNumWrap: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colNumToday: {
    backgroundColor: theme.ink,
  },
  colDayNum: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.ink,
  },
  colDayNumToday: {
    color: theme.white,
  },
  gridBody: {
    flexDirection: 'row',
    gap: 5,
  },
  hourAxis: {
    width: 28,
    gap: 3,
  },
  axisCell: {
    height: 12,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 2,
  },
  axisLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: theme.inkMuted,
  },
  dayColumn: {
    flex: 1,
    gap: 3,
  },
  columnPressed: {
    opacity: 0.75,
  },
  miniCell: {
    height: 12,
    borderRadius: 3,
    backgroundColor: '#EAEAE4',
  },
  gridHint: {
    fontSize: 12,
    color: theme.inkMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  neutralBanner: {
    backgroundColor: theme.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: spacing.md,
  },
  neutralBannerText: {
    fontSize: 14,
    color: theme.inkSecondary,
  },
  missingBanner: {
    backgroundColor: theme.accentSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  missingBannerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.ink,
  },
  missingChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  missingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  missingDot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill,
  },
  missingChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.ink,
  },
  missingBannerCopy: {
    fontSize: 13,
    lineHeight: 19,
    color: theme.inkSecondary,
  },
  completeBanner: {
    backgroundColor: '#DCFCE7',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  completeBannerText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#166534',
  },
  breakdownSection: {
    gap: spacing.md,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  breakdownTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: theme.ink,
  },
  breakdownTotal: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.inkMuted,
  },
  statList: {
    gap: spacing.md,
  },
  statRow: {
    gap: 6,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statNameGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statDot: {
    width: 11,
    height: 11,
    borderRadius: radius.pill,
  },
  statName: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.ink,
  },
  statHours: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.ink,
  },
  statHoursZero: {
    color: theme.inkMuted,
  },
  barTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: theme.surfaceStrong,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
