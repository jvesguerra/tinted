import { summarizeDayBlocks, summarizeWeekBlocks, validateAreaName } from './analytics';
import type { DayBlock, LifeArea } from './types';

const AREAS: LifeArea[] = [
  { id: 'work', name: 'Work', color: '#2563EB', sortOrder: 0, createdAt: '2026-12-01', updatedAt: '2026-12-01' },
  { id: 'health', name: 'Health', color: '#16A34A', sortOrder: 1, createdAt: '2026-12-01', updatedAt: '2026-12-01' },
  { id: 'family', name: 'Relationships', color: '#EAB308', sortOrder: 2, createdAt: '2026-12-01', updatedAt: '2026-12-01' },
];

describe('analytics and validation', () => {
  it('validates empty, long, and duplicate area names', () => {
    expect(validateAreaName('   ', ['Work'])).toBe('Give this life area a name.');
    expect(validateAreaName('A'.repeat(29), ['Work'])).toBe('Keep area names under 28 characters.');
    expect(validateAreaName('  work ', ['Work'])).toBe('You already have a life area with that name.');
    expect(validateAreaName('Work', ['Work'], 'Work')).toBeNull();
    expect(validateAreaName('Learning', ['Work'])).toBeNull();
  });

  it('summarizes day blocks and ignores unknown area IDs', () => {
    const blocks: DayBlock[] = [
      { dateKey: '2026-12-08', hour: 9, areaId: 'work', updatedAt: '2026-12-08' },
      { dateKey: '2026-12-08', hour: 10, areaId: 'work', updatedAt: '2026-12-08' },
      { dateKey: '2026-12-08', hour: 17, areaId: 'health', updatedAt: '2026-12-08' },
      { dateKey: '2026-12-08', hour: 18, areaId: 'deleted', updatedAt: '2026-12-08' },
    ];

    const summary = summarizeDayBlocks(blocks, AREAS);
    expect(summary.totalHours).toBe(3);
    expect(summary.stats.map((s) => [s.area.id, s.hours])).toEqual([
      ['work', 2],
      ['health', 1],
    ]);
  });

  it('surfaces missing areas in the weekly summary', () => {
    const weekKeys = ['2026-12-07', '2026-12-08'];
    const blocksByDate: Record<string, DayBlock[]> = {
      '2026-12-07': [{ dateKey: '2026-12-07', hour: 9, areaId: 'work', updatedAt: '2026-12-07' }],
      '2026-12-08': [{ dateKey: '2026-12-08', hour: 7, areaId: 'health', updatedAt: '2026-12-08' }],
    };

    const week = summarizeWeekBlocks(weekKeys, blocksByDate, AREAS);
    expect(week.totalHours).toBe(2);
    expect(week.missingAreas.map((a) => a.name)).toEqual(['Relationships']);
  });
});
