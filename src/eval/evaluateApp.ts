import { initializeDatabase } from '../data/database';
import { createColorYourDayRepository } from '../data/repository';
import { createWebColorYourDayRepository } from '../data/webRepository';
import {
  summarizeDayBlocks,
  summarizeWeekBlocks,
  validateAreaName,
} from '../domain/analytics';
import {
  AREA_COLORS,
  createStarterDraftAreas,
  getColorOption,
} from '../domain/colors';
import {
  addDays,
  DAY_HOURS,
  formatDateKey,
  formatHourLabel,
  formatWeekRangeLabel,
  getWeekDateKeys,
} from '../domain/dates';
import type { DayBlock } from '../domain/types';
import { createInMemorySQLiteDatabase } from './inMemorySqlite';

export interface EvalCheckResult {
  id: string;
  name: string;
  passed: boolean;
  durationMs: number;
  details: string;
  error?: string;
}

export interface AppEvalReport {
  passed: boolean;
  total: number;
  passedCount: number;
  failedCount: number;
  durationMs: number;
  checks: EvalCheckResult[];
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function runCheck(
  id: string,
  name: string,
  fn: () => Promise<string> | string,
): Promise<EvalCheckResult> {
  const start = Date.now();
  try {
    const details = await fn();
    return {
      id,
      name,
      passed: true,
      durationMs: Date.now() - start,
      details,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      id,
      name,
      passed: false,
      durationMs: Date.now() - start,
      details: 'Check failed',
      error: message,
    };
  }
}

/**
 * Cross-checks all core functional invariants of Color Your Day:
 * schema migrations, local date math, color accessibility, onboarding setup/replay,
 * life area CRUD guardrails, day/week painting persistence, and missing-color analytics.
 */
export async function evaluateColorYourDay(): Promise<AppEvalReport> {
  const suiteStart = Date.now();
  const checks: EvalCheckResult[] = [];

  // 1. Database initialization, idempotency, and future-version guard
  checks.push(
    await runCheck(
      'db-init-and-version-guard',
      'Database initialization & version guard',
      async () => {
        const db = createInMemorySQLiteDatabase();
        await initializeDatabase(db);
        await initializeDatabase(db); // Idempotent re-init

        const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
        assert(versionRow?.user_version === 1, `Expected user_version=1, got ${versionRow?.user_version}`);

        // Simulate a database written by a newer app version
        await db.execAsync('PRAGMA user_version = 99');
        let rejected = false;
        try {
          await initializeDatabase(db);
        } catch {
          rejected = true;
        }
        assert(rejected, 'Expected initializeDatabase to reject newer schema versions');
        return 'Schema v1 initialized idempotently and rejects newer schema versions';
      },
    ),
  );

  // 2. Local date calculations without UTC drift
  checks.push(
    await runCheck(
      'local-date-integrity',
      'Local-timezone dates & Mon–Sun week boundaries',
      () => {
        const earlyLocal = new Date(2026, 11, 8, 0, 30, 0); // Dec 8, 2026 00:30 local
        assert(formatDateKey(earlyLocal) === '2026-12-08', 'Early-morning local date drifted');
        assert(addDays('2026-12-31', 1) === '2027-01-01', 'Year rollover failed');
        assert(addDays('2026-03-01', -1) === '2026-02-28', 'Month rollback failed');

        const monWeek = getWeekDateKeys('2026-12-07');
        const sunWeek = getWeekDateKeys('2026-12-13');
        assert(monWeek.length === 7, 'Week must contain 7 days');
        assert(
          monWeek.join(',') === sunWeek.join(','),
          'Monday and Sunday of the same week produced different week ranges',
        );
        assert(formatWeekRangeLabel(monWeek) === 'Dec 7 – 13', 'Unexpected week range label');
        assert(DAY_HOURS[0] === 6 && DAY_HOURS[DAY_HOURS.length - 1] === 23, 'Day hours must span 6..23');
        assert(formatHourLabel(6) === '6 AM' && formatHourLabel(17) === '5 PM', 'Hour label formatting broken');
        return 'Local date keys, rollovers, and Mon–Sun week windows verified';
      },
    ),
  );

  // 3. Color palette integrity & starter areas
  checks.push(
    await runCheck(
      'color-palette-accessibility',
      'Color palette & starter life areas',
      () => {
        assert(AREA_COLORS.length >= 5, 'Expected at least 5 area colors');
        const seenIds = new Set<string>();
        for (const option of AREA_COLORS) {
          assert(/^#[0-9A-F]{6}$/i.test(option.hex), `Invalid hex color: ${option.hex}`);
          assert(option.ink === '#FFFFFF' || option.ink === '#111111', `Unexpected ink for ${option.id}`);
          assert(!seenIds.has(option.id), `Duplicate color id: ${option.id}`);
          seenIds.add(option.id);
        }

        const fallback = getColorOption('#UNKNOWN');
        assert(fallback.hex === AREA_COLORS[0].hex, 'Unknown color should fall back cleanly');

        const starters = createStarterDraftAreas();
        assert(starters.length === 5, `Expected 5 starter areas, got ${starters.length}`);
        for (const starter of starters) {
          assert(starter.name.trim().length > 0 && starter.enabled, `Invalid starter area: ${starter.id}`);
        }
        return `${AREA_COLORS.length} accessible colors and ${starters.length} starter areas verified`;
      },
    ),
  );

  // 4. Onboarding setup, validation, and replay preservation
  checks.push(
    await runCheck(
      'onboarding-setup-and-replay',
      'Onboarding setup, validation & replay persistence',
      async () => {
        const db = createInMemorySQLiteDatabase();
        await initializeDatabase(db);
        const repo = createColorYourDayRepository(db);

        assert((await repo.getOnboardingCompleted()) === false, 'Fresh install must start uncompleted');

        const emptyAttempt = await repo.saveOnboardingSetup([]);
        assert(!emptyAttempt.ok, 'Empty onboarding setup should fail');

        const duplicateAttempt = await repo.saveOnboardingSetup([
          { name: 'Work', color: '#2563EB' },
          { name: ' work ', color: '#16A34A' },
        ]);
        assert(!duplicateAttempt.ok, 'Duplicate onboarding area names should fail');

        const saved = await repo.saveOnboardingSetup([
          { id: 'area-work', name: '  Work  ', color: '#2563EB' },
          { id: 'area-health', name: 'Health', color: '#16A34A' },
          { id: 'area-temp', name: 'Temp', color: '#E53935' },
        ]);
        assert(saved.ok && saved.value.length === 3, 'Valid onboarding setup should save 3 areas');
        assert(saved.value[0].name === 'Work', 'Onboarding should trim area names');
        assert((await repo.getOnboardingCompleted()) === true, 'Onboarding flag should be true after save');

        // Paint blocks for kept and dropped areas
        await repo.setDayBlock('2026-12-08', 9, 'area-work');
        await repo.setDayBlock('2026-12-08', 10, 'area-temp');

        // Replay onboarding: keep area-work (recolored), drop area-temp, add area-rest
        const replayed = await repo.saveOnboardingSetup([
          { id: 'area-work', name: 'Deep Work', color: '#0D9488' },
          { id: 'area-health', name: 'Health', color: '#16A34A' },
          { id: 'area-rest', name: 'Rest', color: '#9333EA' },
        ]);
        assert(replayed.ok && replayed.value.length === 3, 'Onboarding replay should save cleanly');

        const blocksAfterReplay = await repo.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(
          blocksAfterReplay.length === 1 && blocksAfterReplay[0].areaId === 'area-work',
          'Replay must preserve blocks for kept areas and remove blocks for dropped areas',
        );
        return 'Onboarding setup, duplicate guards, and replay block preservation verified';
      },
    ),
  );

  // 5. Life area CRUD & deletion guardrails
  checks.push(
    await runCheck(
      'life-areas-crud-and-guardrails',
      'Life area CRUD, validation & cascade safety',
      async () => {
        const db = createInMemorySQLiteDatabase();
        await initializeDatabase(db);
        const repo = createColorYourDayRepository(db);

        const first = await repo.createArea({ name: 'Work', color: '#2563EB' });
        assert(first.ok, 'Should create first life area');

        const dup = await repo.createArea({ name: 'work', color: '#16A34A' });
        assert(!dup.ok, 'Case-insensitive duplicate area creation should be rejected');

        assert(
          validateAreaName('X'.repeat(29), []) !== null,
          'Overlong area name should fail validation',
        );

        const second = await repo.createArea({ name: 'Health', color: '#16A34A' });
        assert(second.ok, 'Should create second life area');

        const renamed = await repo.updateArea(second.value.id, {
          name: 'Fitness',
          color: '#0D9488',
        });
        assert(
          renamed.ok && renamed.value.name === 'Fitness' && renamed.value.color === '#0D9488',
          'Updating life area name/color failed',
        );

        await repo.setDayBlock('2026-12-08', 7, second.value.id);
        const del = await repo.deleteArea(second.value.id);
        assert(del.ok, 'Should delete area when another area remains');

        const remainingBlocks = await repo.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(remainingBlocks.length === 0, 'Deleting an area must remove its painted day blocks');

        const deleteLast = await repo.deleteArea(first.value.id);
        assert(!deleteLast.ok, 'Deleting the last remaining life area must be blocked');
        return 'CRUD operations, validation, cascade deletion, and last-area guard verified';
      },
    ),
  );

  // 6. Day & Week painting roundtrip
  checks.push(
    await runCheck(
      'day-week-painting-roundtrip',
      'Day & Week painting, repainting, and clearing',
      async () => {
        const db = createInMemorySQLiteDatabase();
        await initializeDatabase(db);
        const repo = createColorYourDayRepository(db);

        const setup = await repo.saveOnboardingSetup([
          { id: 'w', name: 'Work', color: '#2563EB' },
          { id: 'h', name: 'Health', color: '#16A34A' },
        ]);
        assert(setup.ok, 'Setup failed');

        await repo.setDayBlock('2026-12-08', 8, 'w');
        await repo.setDayBlock('2026-12-08', 9, 'w');
        await repo.setDayBlock('2026-12-08', 9, 'h'); // Repaint same hour
        await repo.setDayBlock('2026-12-09', 17, 'h');

        const tuesday = await repo.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(
          tuesday.length === 2 && tuesday[1].areaId === 'h',
          'Repainting an hour should overwrite cleanly without duplicate rows',
        );

        await repo.clearDayBlock('2026-12-08', 8);
        const afterSingleClear = await repo.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(afterSingleClear.length === 1 && afterSingleClear[0].hour === 9, 'Single-hour clear failed');

        const weekKeys = getWeekDateKeys('2026-12-08');
        const weekBlocks = await repo.listBlocksInRange(weekKeys[0], weekKeys[6]);
        assert(weekBlocks.length === 2, `Expected 2 blocks across week, got ${weekBlocks.length}`);

        await repo.clearDay('2026-12-08');
        const clearedTuesday = await repo.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(clearedTuesday.length === 0, 'clearDay must remove all blocks for that date');

        const wednesdayStillIntact = await repo.listBlocksInRange('2026-12-09', '2026-12-09');
        assert(wednesdayStillIntact.length === 1, 'clearDay must not affect neighboring days');
        return 'Painting, repainting, single-hour erase, day clear, and week range queries verified';
      },
    ),
  );

  // 7. Day/Week analytics & missing-color insight
  checks.push(
    await runCheck(
      'day-week-summaries-and-missing-colors',
      'Day/Week summaries & missing-color detection',
      async () => {
        const db = createInMemorySQLiteDatabase();
        await initializeDatabase(db);
        const repo = createColorYourDayRepository(db);

        const setup = await repo.saveOnboardingSetup([
          { id: 'w', name: 'Work', color: '#2563EB' },
          { id: 'h', name: 'Health', color: '#16A34A' },
          { id: 'r', name: 'Relationships', color: '#EAB308' },
        ]);
        assert(setup.ok, 'Setup failed');
        const areas = setup.value;

        const dayBlocks: DayBlock[] = [
          { dateKey: '2026-12-08', hour: 9, areaId: 'w', updatedAt: '2026-12-08' },
          { dateKey: '2026-12-08', hour: 10, areaId: 'w', updatedAt: '2026-12-08' },
          { dateKey: '2026-12-08', hour: 17, areaId: 'h', updatedAt: '2026-12-08' },
          { dateKey: '2026-12-08', hour: 18, areaId: 'ghost-area', updatedAt: '2026-12-08' },
        ];

        const daySummary = summarizeDayBlocks(dayBlocks, areas);
        assert(daySummary.totalHours === 3, 'Day summary must ignore unknown area IDs');
        assert(daySummary.stats.length === 2, 'Day summary should list only painted areas');

        const weekKeys = getWeekDateKeys('2026-12-08');
        const weekSummaryPartial = summarizeWeekBlocks(
          weekKeys,
          { '2026-12-08': dayBlocks },
          areas,
        );
        assert(
          weekSummaryPartial.missingAreas.length === 1 &&
            weekSummaryPartial.missingAreas[0].id === 'r',
          'Week summary must detect missing life areas',
        );

        const weekSummaryComplete = summarizeWeekBlocks(
          weekKeys,
          {
            '2026-12-08': dayBlocks,
            '2026-12-09': [{ dateKey: '2026-12-09', hour: 19, areaId: 'r', updatedAt: '2026-12-09' }],
          },
          areas,
        );
        assert(
          weekSummaryComplete.missingAreas.length === 0 && weekSummaryComplete.totalHours === 4,
          'Week summary should report 0 missing areas once all areas have color',
        );
        return 'Daily totals, orphan filtering, and weekly missing-color detection verified';
      },
    ),
  );

  // 8. Web localStorage fallback repository parity
  checks.push(
    await runCheck(
      'web-fallback-repository-parity',
      'Web localStorage fallback persistence & guardrails',
      async () => {
        const backing = new Map<string, string>();
        const fakeStorage = {
          getItem: (key: string) => backing.get(key) ?? null,
          setItem: (key: string, value: string) => {
            backing.set(key, value);
          },
        };

        const webRepo = createWebColorYourDayRepository(fakeStorage);
        assert((await webRepo.getOnboardingCompleted()) === false, 'Web repo must start uncompleted');

        const setup = await webRepo.saveOnboardingSetup([
          { id: 'w', name: 'Work', color: '#2563EB' },
          { id: 'h', name: 'Health', color: '#16A34A' },
        ]);
        assert(setup.ok && setup.value.length === 2, 'Web repo onboarding save failed');

        await webRepo.setDayBlock('2026-12-08', 9, 'w');
        await webRepo.setDayBlock('2026-12-08', 17, 'h');

        // Reload fresh repository instance over the same storage (simulates browser refresh)
        const reloaded = createWebColorYourDayRepository(fakeStorage);
        assert((await reloaded.getOnboardingCompleted()) === true, 'Web repo onboarding state did not persist');
        const reloadedBlocks = await reloaded.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(reloadedBlocks.length === 2, 'Web repo blocks did not persist across reload');

        const deleted = await reloaded.deleteArea('h');
        assert(deleted.ok, 'Web repo should delete area when another remains');
        const blocksAfterDelete = await reloaded.listBlocksInRange('2026-12-08', '2026-12-08');
        assert(blocksAfterDelete.length === 1, 'Web repo must cascade delete blocks for removed area');

        const deleteLast = await reloaded.deleteArea('w');
        assert(!deleteLast.ok, 'Web repo must prevent deleting the last remaining life area');
        return 'Web localStorage repository persists across reload and matches SQLite guardrails';
      },
    ),
  );

  const passedCount = checks.filter((check) => check.passed).length;
  const failedCount = checks.length - passedCount;

  return {
    passed: failedCount === 0,
    total: checks.length,
    passedCount,
    failedCount,
    durationMs: Date.now() - suiteStart,
    checks,
  };
}

export function formatEvalReport(report: AppEvalReport): string {
  const lines: string[] = [
    '========================================',
    `Color Your Day Functional Eval: ${report.passed ? 'PASS' : 'FAIL'} (${report.passedCount}/${report.total} passed in ${report.durationMs}ms)`,
    '========================================',
  ];

  for (const check of report.checks) {
    const badge = check.passed ? '[PASS]' : '[FAIL]';
    lines.push(`${badge} ${check.name} (${check.durationMs}ms)`);
    if (check.passed) {
      lines.push(`       ${check.details}`);
    } else {
      lines.push(`       Error: ${check.error ?? check.details}`);
    }
  }

  return lines.join('\n');
}
