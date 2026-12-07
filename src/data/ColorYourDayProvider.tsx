import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getTodayDateKey, getWeekDateKeys } from '../domain/dates';
import { fail, type Result } from '../domain/result';
import type { DayBlock, LifeArea } from '../domain/types';
import { createDefaultRepository } from './createDefaultRepository';
import {
  type ColorYourDayRepository,
  type SaveOnboardingAreaInput,
} from './repository';

export interface ColorYourDayContextValue {
  ready: boolean;
  error: string;
  onboardingCompleted: boolean;
  areas: LifeArea[];
  blocksByDate: Record<string, DayBlock[]>;
  ensureWeekLoaded(weekDateKeys: string[]): Promise<void>;
  paintHour(dateKey: string, hour: number, areaId: string | null): Promise<void>;
  clearDay(dateKey: string): Promise<void>;
  completeOnboarding(areas: SaveOnboardingAreaInput[]): Promise<Result<LifeArea[]>>;
  addArea(input: { name: string; color: string }): Promise<Result<LifeArea>>;
  editArea(id: string, input: { name: string; color: string }): Promise<Result<LifeArea>>;
  removeArea(id: string): Promise<Result<void>>;
  retry(): void;
}

const ColorYourDayContext = createContext<ColorYourDayContextValue | null>(null);

function groupBlocksByDate(
  weekDateKeys: string[],
  blocks: DayBlock[],
): Record<string, DayBlock[]> {
  const grouped: Record<string, DayBlock[]> = {};
  for (const key of weekDateKeys) {
    grouped[key] = [];
  }
  for (const block of blocks) {
    if (!grouped[block.dateKey]) {
      grouped[block.dateKey] = [];
    }
    grouped[block.dateKey].push(block);
  }
  return grouped;
}

export function ColorYourDayProvider({
  children,
  initialRepository,
}: {
  children: ReactNode;
  initialRepository?: ColorYourDayRepository;
}) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  const [areas, setAreas] = useState<LifeArea[]>([]);
  const [blocksByDate, setBlocksByDate] = useState<Record<string, DayBlock[]>>({});
  const [retryToken, setRetryToken] = useState(0);

  const repoRef = useRef<ColorYourDayRepository | null>(initialRepository ?? null);
  const loadedDatesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;

    async function boot() {
      try {
        const repo = initialRepository ?? (await createDefaultRepository());

        const [done, loadedAreas] = await Promise.all([
          repo.getOnboardingCompleted(),
          repo.listAreas(),
        ]);

        const initialWeek = getWeekDateKeys(getTodayDateKey());
        const initialBlocks = await repo.listBlocksInRange(
          initialWeek[0],
          initialWeek[initialWeek.length - 1],
        );

        if (!active) return;

        repoRef.current = repo;
        loadedDatesRef.current = new Set(initialWeek);
        setOnboardingCompleted(done && loadedAreas.length > 0);
        setAreas(loadedAreas);
        setBlocksByDate(groupBlocksByDate(initialWeek, initialBlocks));
        setError('');
        setReady(true);
      } catch {
        if (!active) return;
        setError('Could not open local storage. Check available space and retry.');
      }
    }

    void boot();
    return () => {
      active = false;
    };
  }, [initialRepository, retryToken]);

  const ensureWeekLoaded = useCallback(async (weekDateKeys: string[]) => {
    const repo = repoRef.current;
    if (!repo || weekDateKeys.length === 0) return;

    const missing = weekDateKeys.some((key) => !loadedDatesRef.current.has(key));
    if (!missing) return;

    const sorted = [...weekDateKeys].sort();
    const fetched = await repo.listBlocksInRange(sorted[0], sorted[sorted.length - 1]);
    for (const key of sorted) {
      loadedDatesRef.current.add(key);
    }

    const grouped = groupBlocksByDate(sorted, fetched);
    setBlocksByDate((current) => ({
      ...current,
      ...grouped,
    }));
  }, []);

  const paintHour = useCallback(
    async (dateKey: string, hour: number, areaId: string | null) => {
      const repo = repoRef.current;
      if (!repo) return;

      const optimisticTimestamp = new Date().toISOString();
      setBlocksByDate((current) => {
        const dayBlocks = (current[dateKey] ?? []).filter((block) => block.hour !== hour);
        if (areaId !== null) {
          dayBlocks.push({
            dateKey,
            hour,
            areaId,
            updatedAt: optimisticTimestamp,
          });
          dayBlocks.sort((a, b) => a.hour - b.hour);
        }
        return {
          ...current,
          [dateKey]: dayBlocks,
        };
      });

      try {
        if (areaId === null) {
          await repo.clearDayBlock(dateKey, hour);
        } else {
          await repo.setDayBlock(dateKey, hour, areaId);
        }
      } catch {
        const refreshed = await repo.listBlocksInRange(dateKey, dateKey);
        setBlocksByDate((current) => ({
          ...current,
          [dateKey]: refreshed,
        }));
      }
    },
    [],
  );

  const clearDay = useCallback(async (dateKey: string) => {
    const repo = repoRef.current;
    if (!repo) return;

    setBlocksByDate((current) => ({
      ...current,
      [dateKey]: [],
    }));

    try {
      await repo.clearDay(dateKey);
    } catch {
      const refreshed = await repo.listBlocksInRange(dateKey, dateKey);
      setBlocksByDate((current) => ({
        ...current,
        [dateKey]: refreshed,
      }));
    }
  }, []);

  const completeOnboarding = useCallback(
    async (drafts: SaveOnboardingAreaInput[]): Promise<Result<LifeArea[]>> => {
      const repo = repoRef.current;
      if (!repo) return fail('Local storage is still starting.');

      const result = await repo.saveOnboardingSetup(drafts);
      if (result.ok) {
        const keepIds = new Set(result.value.map((area) => area.id));
        setAreas(result.value);
        setOnboardingCompleted(true);
        setBlocksByDate((current) => {
          const next: Record<string, DayBlock[]> = {};
          for (const [dateKey, list] of Object.entries(current)) {
            next[dateKey] = list.filter((block) => keepIds.has(block.areaId));
          }
          return next;
        });
      }
      return result;
    },
    [],
  );

  const addArea = useCallback(
    async (input: { name: string; color: string }): Promise<Result<LifeArea>> => {
      const repo = repoRef.current;
      if (!repo) return fail('Local storage is still starting.');
      const result = await repo.createArea(input);
      if (result.ok) {
        setAreas((current) => [...current, result.value]);
      }
      return result;
    },
    [],
  );

  const editArea = useCallback(
    async (id: string, input: { name: string; color: string }): Promise<Result<LifeArea>> => {
      const repo = repoRef.current;
      if (!repo) return fail('Local storage is still starting.');
      const result = await repo.updateArea(id, input);
      if (result.ok) {
        setAreas((current) => current.map((area) => (area.id === id ? result.value : area)));
      }
      return result;
    },
    [],
  );

  const removeArea = useCallback(async (id: string): Promise<Result<void>> => {
    const repo = repoRef.current;
    if (!repo) return fail('Local storage is still starting.');
    const result = await repo.deleteArea(id);
    if (result.ok) {
      setAreas((current) => current.filter((area) => area.id !== id));
      setBlocksByDate((current) => {
        const next: Record<string, DayBlock[]> = {};
        for (const [dateKey, list] of Object.entries(current)) {
          next[dateKey] = list.filter((block) => block.areaId !== id);
        }
        return next;
      });
    }
    return result;
  }, []);

  const retry = useCallback(() => {
    setError('');
    setReady(false);
    setRetryToken((count) => count + 1);
  }, []);

  const value = useMemo<ColorYourDayContextValue>(
    () => ({
      ready,
      error,
      onboardingCompleted,
      areas,
      blocksByDate,
      ensureWeekLoaded,
      paintHour,
      clearDay,
      completeOnboarding,
      addArea,
      editArea,
      removeArea,
      retry,
    }),
    [
      ready,
      error,
      onboardingCompleted,
      areas,
      blocksByDate,
      ensureWeekLoaded,
      paintHour,
      clearDay,
      completeOnboarding,
      addArea,
      editArea,
      removeArea,
      retry,
    ],
  );

  return <ColorYourDayContext.Provider value={value}>{children}</ColorYourDayContext.Provider>;
}

export function useColorYourDay(): ColorYourDayContextValue {
  const value = useContext(ColorYourDayContext);
  if (!value) {
    throw new Error('useColorYourDay must be used inside ColorYourDayProvider');
  }
  return value;
}
