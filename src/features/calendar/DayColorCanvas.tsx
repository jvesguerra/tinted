import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { summarizeDayBlocks } from '../../domain/analytics';
import { getColorOption } from '../../domain/colors';
import {
  addDays,
  DAY_HOURS,
  formatHourLabel,
  getDayParts,
  getTodayDateKey,
  getWeekDateKeys,
} from '../../domain/dates';
import type { DayBlock, LifeArea } from '../../domain/types';
import { Text } from '../../ui/components';
import { radius, spacing, theme } from '../../ui/theme';

const ERASE_BRUSH = '__erase__';

export function DayColorCanvas({
  dateKey,
  onSelectDate,
  areas,
  blocksByDate,
  onPaintHour,
  onClearDay,
}: {
  dateKey: string;
  onSelectDate: (nextDateKey: string) => void;
  areas: LifeArea[];
  blocksByDate: Record<string, DayBlock[]>;
  onPaintHour: (dateKey: string, hour: number, areaId: string | null) => Promise<void>;
  onClearDay: (dateKey: string) => Promise<void>;
}) {
  const [selectedBrush, setSelectedBrush] = useState<string>(areas[0]?.id ?? ERASE_BRUSH);
  const todayKey = getTodayDateKey();

  const effectiveBrush = useMemo(() => {
    if (selectedBrush === ERASE_BRUSH) return ERASE_BRUSH;
    if (areas.some((area) => area.id === selectedBrush)) return selectedBrush;
    return areas[0]?.id ?? ERASE_BRUSH;
  }, [areas, selectedBrush]);

  const areaMap = useMemo(() => new Map(areas.map((area) => [area.id, area])), [areas]);
  const weekKeys = useMemo(() => getWeekDateKeys(dateKey), [dateKey]);
  const dayBlocks = useMemo(() => blocksByDate[dateKey] ?? [], [blocksByDate, dateKey]);

  const blockByHour = useMemo(() => {
    const map = new Map<number, DayBlock>();
    for (const block of dayBlocks) {
      map.set(block.hour, block);
    }
    return map;
  }, [dayBlocks]);

  const summary = useMemo(() => summarizeDayBlocks(dayBlocks, areas), [dayBlocks, areas]);
  const dayParts = useMemo(() => getDayParts(dateKey), [dateKey]);

  function handleSlotPress(hour: number) {
    const current = blockByHour.get(hour);
    if (effectiveBrush === ERASE_BRUSH) {
      if (current) {
        void onPaintHour(dateKey, hour, null);
      }
      return;
    }

    if (current?.areaId === effectiveBrush) {
      void onPaintHour(dateKey, hour, null);
    } else {
      void onPaintHour(dateKey, hour, effectiveBrush);
    }
  }

  return (
    <View style={styles.container}>
      {/* Compact 7-day strip */}
      <View style={styles.weekStrip}>
        {weekKeys.map((key) => {
          const parts = getDayParts(key);
          const isSelected = key === dateKey;
          const isToday = key === todayKey;
          const colorsForDay = Array.from(
            new Set(
              (blocksByDate[key] ?? [])
                .map((block) => areaMap.get(block.areaId)?.color)
                .filter((hex): hex is string => Boolean(hex)),
            ),
          ).slice(0, 4);

          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`Select ${parts.fullLabel}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectDate(key)}
              style={[
                styles.weekDayPill,
                isSelected && styles.weekDayPillSelected,
              ]}
            >
              <Text
                style={[
                  styles.weekDayLetter,
                  isSelected && styles.weekDayTextSelected,
                ]}
              >
                {parts.weekday.slice(0, 1)}
              </Text>
              <Text
                style={[
                  styles.weekDayNumber,
                  isSelected && styles.weekDayTextSelected,
                  !isSelected && isToday && styles.weekDayNumberToday,
                ]}
              >
                {parts.dayNumber}
              </Text>
              <View style={styles.weekDotRow}>
                {colorsForDay.length > 0 ? (
                  colorsForDay.map((hex, index) => (
                    <View
                      key={`${hex}-${index}`}
                      style={[styles.weekDot, { backgroundColor: hex }]}
                    />
                  ))
                ) : (
                  <View
                    style={[
                      styles.weekDotEmpty,
                      isToday && !isSelected && styles.weekDotToday,
                    ]}
                  />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Date controls & summary */}
      <View style={styles.dateBar}>
        <View style={styles.dateTitleGroup}>
          <Text style={styles.dateTitle}>{dayParts.fullLabel}</Text>
          {dateKey !== todayKey ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Jump to today"
              onPress={() => onSelectDate(todayKey)}
              style={styles.todayChip}
            >
              <Text style={styles.todayChipText}>Today</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.dateControls}>
          {summary.totalHours > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear all colors for this day"
              onPress={() => void onClearDay(dateKey)}
              style={styles.clearDayButton}
            >
              <Text style={styles.clearDayText}>Clear</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous day"
            onPress={() => onSelectDate(addDays(dateKey, -1))}
            style={styles.stepButton}
          >
            <Text style={styles.stepButtonText}>‹</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next day"
            onPress={() => onSelectDate(addDays(dateKey, 1))}
            style={styles.stepButton}
          >
            <Text style={styles.stepButtonText}>›</Text>
          </Pressable>
        </View>
      </View>

      {/* Sticky Color Brush Bar */}
      <View style={styles.brushSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.brushScroll}
        >
          {areas.map((area) => {
            const active = effectiveBrush === area.id;
            const colorInfo = getColorOption(area.color);
            return (
              <Pressable
                key={area.id}
                accessibilityRole="button"
                accessibilityLabel={`Select ${area.name} brush`}
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedBrush(area.id)}
                style={[
                  styles.brushChip,
                  active && {
                    backgroundColor: colorInfo.hex,
                    borderColor: colorInfo.hex,
                  },
                ]}
              >
                <View
                  style={[
                    styles.brushDot,
                    {
                      backgroundColor: active ? colorInfo.ink : colorInfo.hex,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.brushLabel,
                    active && { color: colorInfo.ink },
                  ]}
                >
                  {area.name}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Select erase brush"
            accessibilityState={{ selected: effectiveBrush === ERASE_BRUSH }}
            onPress={() => setSelectedBrush(ERASE_BRUSH)}
            style={[
              styles.brushChip,
              effectiveBrush === ERASE_BRUSH && styles.eraseChipActive,
            ]}
          >
            <Text
              style={[
                styles.brushLabel,
                effectiveBrush === ERASE_BRUSH && styles.eraseLabelActive,
              ]}
            >
              Erase
            </Text>
          </Pressable>
        </ScrollView>

        {summary.totalHours > 0 ? (
          <View style={styles.dayBarRow}>
            <View style={styles.dayBarTrack}>
              {summary.stats.map((stat) => (
                <View
                  key={stat.area.id}
                  style={[
                    styles.dayBarSegment,
                    {
                      flex: stat.hours,
                      backgroundColor: stat.area.color,
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={styles.dayBarCount}>{summary.totalHours}h colored</Text>
          </View>
        ) : (
          <Text style={styles.emptyHint}>
            Pick a color above, then tap any hour below to paint your day.
          </Text>
        )}
      </View>

      {/* Paintable Hourly Timeline */}
      <ScrollView
        style={styles.timelineScroll}
        contentContainerStyle={styles.timelineContent}
        showsVerticalScrollIndicator={false}
      >
        {DAY_HOURS.map((hour) => {
          const block = blockByHour.get(hour);
          const area = block ? areaMap.get(block.areaId) : undefined;
          const colorInfo = area ? getColorOption(area.color) : null;
          const hourLabel = formatHourLabel(hour);

          return (
            <View key={hour} style={styles.hourRow}>
              <Text style={styles.hourLabel}>{hourLabel}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  area
                    ? `${hourLabel}, colored ${area.name}. Tap to change or clear.`
                    : `${hourLabel}, empty. Tap to color.`
                }
                onPress={() => handleSlotPress(hour)}
                style={({ pressed }) => [
                  styles.hourSlot,
                  area && colorInfo
                    ? {
                        backgroundColor: colorInfo.hex,
                        borderColor: colorInfo.hex,
                      }
                    : null,
                  pressed && styles.slotPressed,
                ]}
              >
                {area && colorInfo ? (
                  <Text style={[styles.slotAreaName, { color: colorInfo.ink }]}>
                    {area.name}
                  </Text>
                ) : null}
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: 4,
  },
  weekDayPill: {
    flex: 1,
    minHeight: 60,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
  },
  weekDayPillSelected: {
    backgroundColor: theme.ink,
  },
  weekDayLetter: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.inkMuted,
  },
  weekDayNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.ink,
  },
  weekDayNumberToday: {
    color: theme.accent,
  },
  weekDayTextSelected: {
    color: theme.white,
  },
  weekDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    height: 6,
    marginTop: 2,
  },
  weekDot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
  },
  weekDotEmpty: {
    width: 4,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
  },
  weekDotToday: {
    backgroundColor: theme.accent,
  },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  dateTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dateTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: theme.ink,
  },
  todayChip: {
    backgroundColor: theme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  todayChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.accent,
  },
  dateControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearDayButton: {
    minHeight: 36,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  clearDayText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.inkMuted,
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
  brushSection: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.bg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  brushScroll: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  brushChip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderColor: theme.borderStrong,
  },
  brushDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  brushLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.ink,
  },
  eraseChipActive: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },
  eraseLabelActive: {
    color: theme.white,
  },
  dayBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  dayBarTrack: {
    flex: 1,
    flexDirection: 'row',
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
    gap: 2,
    backgroundColor: theme.surfaceStrong,
  },
  dayBarSegment: {
    borderRadius: 2,
  },
  dayBarCount: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.inkSecondary,
  },
  emptyHint: {
    paddingHorizontal: spacing.lg,
    fontSize: 13,
    color: theme.inkMuted,
  },
  timelineScroll: {
    flex: 1,
  },
  timelineContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: 6,
  },
  hourRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  hourLabel: {
    width: 48,
    fontSize: 12,
    fontWeight: '600',
    color: theme.inkMuted,
    textAlign: 'right',
  },
  hourSlot: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  slotPressed: {
    opacity: 0.8,
  },
  slotAreaName: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
