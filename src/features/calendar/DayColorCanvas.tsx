import { type ComponentRef, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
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

export interface SlotRect {
  hour: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function findHourAtPoint(rects: SlotRect[], x: number, y: number): number | null {
  for (const rect of rects) {
    if (
      x >= rect.x &&
      x <= rect.x + rect.width &&
      y >= rect.y &&
      y <= rect.y + rect.height
    ) {
      return rect.hour;
    }
  }
  return null;
}

export function resolveDropAreaId(brushId: string): string | null {
  return brushId === ERASE_BRUSH ? null : brushId;
}

interface ActiveDragState {
  brushId: string;
  x: number;
  y: number;
  originX: number;
  originY: number;
}

function DraggableBrushChip({
  brushId,
  label,
  accessibilityLabel,
  active,
  dotColor,
  activeBg,
  activeInk,
  isErase,
  onPress,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: {
  brushId: string;
  label: string;
  accessibilityLabel: string;
  active: boolean;
  dotColor?: string;
  activeBg?: string;
  activeInk?: string;
  isErase?: boolean;
  onPress: () => void;
  onDragStart: (brushId: string, x: number, y: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (brushId: string, x: number, y: number) => void;
  onDragCancel: () => void;
}) {
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onMoveShouldSetPanResponderCapture: (_evt, gesture) =>
          gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderGrant: (_evt, gesture) => {
          onDragStart(brushId, gesture.moveX, gesture.moveY);
        },
        onPanResponderMove: (_evt, gesture) => {
          onDragMove(gesture.moveX, gesture.moveY);
        },
        onPanResponderRelease: (_evt, gesture) => {
          onDragEnd(brushId, gesture.moveX, gesture.moveY);
        },
        onPanResponderTerminate: () => {
          onDragCancel();
        },
      }),
    [brushId, onDragCancel, onDragEnd, onDragMove, onDragStart],
  );

  return (
    <View {...panResponder.panHandlers}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: active }}
        onPress={onPress}
        style={[
          styles.brushChip,
          active && !isErase && activeBg
            ? {
                backgroundColor: activeBg,
                borderColor: activeBg,
              }
            : null,
          active && isErase ? styles.eraseChipActive : null,
        ]}
      >
        {dotColor ? (
          <View
            style={[
              styles.brushDot,
              {
                backgroundColor: active && activeInk ? activeInk : dotColor,
              },
            ]}
          />
        ) : null}
        <Text
          style={[
            styles.brushLabel,
            active && !isErase && activeInk ? { color: activeInk } : null,
            active && isErase ? styles.eraseLabelActive : null,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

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
  const [activeDrag, setActiveDrag] = useState<ActiveDragState | null>(null);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const containerRef = useRef<ComponentRef<typeof View> | null>(null);
  const slotRefs = useRef<Map<number, ComponentRef<typeof View>>>(new Map());
  const slotRectsRef = useRef<SlotRect[]>([]);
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

  function measureDropTargets() {
    containerRef.current?.measureInWindow((cx, cy) => {
      setActiveDrag((prev) => (prev ? { ...prev, originX: cx, originY: cy } : null));
    });

    const measured: SlotRect[] = [];
    slotRefs.current.forEach((node, hour) => {
      node.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) {
          measured.push({ hour, x, y, width, height });
          slotRectsRef.current = measured;
        }
      });
    });
  }

  function handleDragStart(brushId: string, x: number, y: number) {
    slotRectsRef.current = [];
    setSelectedBrush(brushId);
    setActiveDrag({ brushId, x, y, originX: 0, originY: 0 });
    setHoveredHour(null);
    measureDropTargets();
  }

  function handleDragMove(x: number, y: number) {
    setActiveDrag((prev) => (prev ? { ...prev, x, y } : null));
    const hitHour = findHourAtPoint(slotRectsRef.current, x, y);
    setHoveredHour(hitHour);
  }

  function handleDragEnd(brushId: string, x: number, y: number) {
    const hitHour = findHourAtPoint(slotRectsRef.current, x, y) ?? hoveredHour;
    setActiveDrag(null);
    setHoveredHour(null);

    if (hitHour === null) return;
    const nextAreaId = resolveDropAreaId(brushId);
    const current = blockByHour.get(hitHour);
    if (nextAreaId === null) {
      if (current) {
        void onPaintHour(dateKey, hitHour, null);
      }
      return;
    }

    if (current?.areaId !== nextAreaId) {
      void onPaintHour(dateKey, hitHour, nextAreaId);
    }
  }

  function handleDragCancel() {
    setActiveDrag(null);
    setHoveredHour(null);
  }

  const draggedArea =
    activeDrag && activeDrag.brushId !== ERASE_BRUSH
      ? areaMap.get(activeDrag.brushId) ?? null
      : null;
  const draggedColorInfo = draggedArea ? getColorOption(draggedArea.color) : null;

  return (
    <View ref={containerRef} style={styles.container}>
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
          scrollEnabled={!activeDrag}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.brushScroll}
        >
          {areas.map((area) => {
            const active = effectiveBrush === area.id;
            const colorInfo = getColorOption(area.color);
            return (
              <DraggableBrushChip
                key={area.id}
                brushId={area.id}
                label={area.name}
                accessibilityLabel={`Select ${area.name} brush`}
                active={active}
                dotColor={colorInfo.hex}
                activeBg={colorInfo.hex}
                activeInk={colorInfo.ink}
                onPress={() => setSelectedBrush(area.id)}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
              />
            );
          })}

          <DraggableBrushChip
            brushId={ERASE_BRUSH}
            label="Erase"
            accessibilityLabel="Select erase brush"
            active={effectiveBrush === ERASE_BRUSH}
            isErase
            onPress={() => setSelectedBrush(ERASE_BRUSH)}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          />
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
            Tap or drag a color above onto any hour below to paint your day.
          </Text>
        )}
      </View>

      {/* Paintable Hourly Timeline */}
      <ScrollView
        style={styles.timelineScroll}
        scrollEnabled={!activeDrag}
        contentContainerStyle={styles.timelineContent}
        showsVerticalScrollIndicator={false}
      >
        {DAY_HOURS.map((hour) => {
          const block = blockByHour.get(hour);
          const area = block ? areaMap.get(block.areaId) : undefined;
          const colorInfo = area ? getColorOption(area.color) : null;
          const hourLabel = formatHourLabel(hour);
          const isDropTarget = hoveredHour === hour && activeDrag !== null;
          const previewArea = isDropTarget ? draggedArea : null;
          const previewColor = isDropTarget ? draggedColorInfo : null;
          const isErasePreview = isDropTarget && activeDrag?.brushId === ERASE_BRUSH;

          return (
            <View key={hour} style={styles.hourRow}>
              <Text style={styles.hourLabel}>{hourLabel}</Text>
              <View
                ref={(node) => {
                  if (node) {
                    slotRefs.current.set(hour, node);
                  } else {
                    slotRefs.current.delete(hour);
                  }
                }}
                style={styles.hourSlotWrap}
              >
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
                    isDropTarget && previewColor
                      ? {
                          backgroundColor: previewColor.hex,
                          borderColor: theme.ink,
                          borderStyle: 'dashed',
                          borderWidth: 2,
                          opacity: 0.9,
                        }
                      : null,
                    isErasePreview ? styles.slotErasePreview : null,
                    pressed && styles.slotPressed,
                  ]}
                >
                  {isDropTarget && previewArea && previewColor ? (
                    <Text style={[styles.slotAreaName, { color: previewColor.ink }]}>
                      {previewArea.name}
                    </Text>
                  ) : isErasePreview ? (
                    <Text style={styles.slotEraseLabel}>Clear</Text>
                  ) : area && colorInfo ? (
                    <Text style={[styles.slotAreaName, { color: colorInfo.ink }]}>
                      {area.name}
                    </Text>
                  ) : null}
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Drag Pill */}
      {activeDrag ? (
        <View
          pointerEvents="none"
          style={[
            styles.dragGhost,
            draggedColorInfo
              ? {
                  backgroundColor: draggedColorInfo.hex,
                  borderColor: draggedColorInfo.hex,
                }
              : styles.eraseChipActive,
            {
              left: activeDrag.x - activeDrag.originX - 56,
              top: activeDrag.y - activeDrag.originY - 24,
            },
          ]}
        >
          {draggedColorInfo ? (
            <View
              style={[
                styles.brushDot,
                { backgroundColor: draggedColorInfo.ink },
              ]}
            />
          ) : null}
          <Text
            style={[
              styles.brushLabel,
              draggedColorInfo
                ? { color: draggedColorInfo.ink }
                : styles.eraseLabelActive,
            ]}
          >
            {draggedArea ? draggedArea.name : 'Erase'}
          </Text>
        </View>
      ) : null}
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
  hourSlotWrap: {
    flex: 1,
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
  slotErasePreview: {
    backgroundColor: theme.accentSoft,
    borderColor: theme.accent,
    borderStyle: 'dashed',
    borderWidth: 2,
  },
  slotEraseLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.accent,
  },
  slotPressed: {
    opacity: 0.8,
  },
  slotAreaName: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  dragGhost: {
    position: 'absolute',
    zIndex: 50,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    elevation: 6,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(17, 17, 17, 0.22)',
          userSelect: 'none' as const,
        }
      : {
          shadowColor: '#000000',
          shadowOpacity: 0.22,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        }),
  },
});
