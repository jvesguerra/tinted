import type { DayBlock, LifeArea } from './types';

export interface AreaDurationStat {
  area: LifeArea;
  hours: number;
  ratio: number;
}

export interface DaySummary {
  totalHours: number;
  stats: AreaDurationStat[];
}

export interface WeekSummary {
  totalHours: number;
  stats: AreaDurationStat[];
  missingAreas: LifeArea[];
}

export function normalizeAreaName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function validateAreaName(raw: string, existingNames: string[], currentName?: string): string | null {
  const clean = normalizeAreaName(raw);
  if (!clean) {
    return 'Give this life area a name.';
  }
  if (clean.length > 28) {
    return 'Keep area names under 28 characters.';
  }
  const lower = clean.toLowerCase();
  const currentLower = currentName ? normalizeAreaName(currentName).toLowerCase() : null;
  const duplicate = existingNames.some((name) => {
    const candidate = normalizeAreaName(name).toLowerCase();
    return candidate === lower && candidate !== currentLower;
  });
  if (duplicate) {
    return 'You already have a life area with that name.';
  }
  return null;
}

export function summarizeDayBlocks(blocks: DayBlock[], areas: LifeArea[]): DaySummary {
  const counts = new Map<string, number>();
  const validIds = new Set(areas.map((area) => area.id));
  let totalHours = 0;

  for (const block of blocks) {
    if (!validIds.has(block.areaId)) continue;
    counts.set(block.areaId, (counts.get(block.areaId) ?? 0) + 1);
    totalHours += 1;
  }

  const stats: AreaDurationStat[] = areas
    .map((area) => {
      const hours = counts.get(area.id) ?? 0;
      return {
        area,
        hours,
        ratio: totalHours > 0 ? hours / totalHours : 0,
      };
    })
    .filter((entry) => entry.hours > 0);

  return { totalHours, stats };
}

export function summarizeWeekBlocks(
  weekDateKeys: string[],
  blocksByDate: Record<string, DayBlock[]>,
  areas: LifeArea[],
): WeekSummary {
  const counts = new Map<string, number>();
  const validIds = new Set(areas.map((area) => area.id));
  let totalHours = 0;

  for (const dateKey of weekDateKeys) {
    const dayBlocks = blocksByDate[dateKey] ?? [];
    for (const block of dayBlocks) {
      if (!validIds.has(block.areaId)) continue;
      counts.set(block.areaId, (counts.get(block.areaId) ?? 0) + 1);
      totalHours += 1;
    }
  }

  const stats: AreaDurationStat[] = areas.map((area) => {
    const hours = counts.get(area.id) ?? 0;
    return {
      area,
      hours,
      ratio: totalHours > 0 ? hours / totalHours : 0,
    };
  });

  const missingAreas = stats.filter((entry) => entry.hours === 0).map((entry) => entry.area);

  return {
    totalHours,
    stats,
    missingAreas,
  };
}
