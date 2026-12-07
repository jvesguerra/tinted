import { normalizeAreaName, validateAreaName } from '../domain/analytics';
import { fail, ok, type Result } from '../domain/result';
import type { DayBlock, LifeArea } from '../domain/types';
import type { ColorYourDayRepository, SaveOnboardingAreaInput } from './repository';

const STORAGE_KEY = 'color_your_day_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface PersistedWebState {
  onboardingCompleted: boolean;
  areas: LifeArea[];
  blocks: DayBlock[];
}

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

function resolveDefaultStorage(): StorageLike {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return window.localStorage;
  }
  return createMemoryStorage();
}

function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function defaultState(): PersistedWebState {
  return {
    onboardingCompleted: false,
    areas: [],
    blocks: [],
  };
}

export function createWebColorYourDayRepository(
  storage: StorageLike = resolveDefaultStorage(),
): ColorYourDayRepository {
  function readState(): PersistedWebState {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw) as Partial<PersistedWebState>;
      return {
        onboardingCompleted: Boolean(parsed.onboardingCompleted),
        areas: Array.isArray(parsed.areas) ? parsed.areas : [],
        blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
      };
    } catch {
      return defaultState();
    }
  }

  function writeState(state: PersistedWebState): void {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  return {
    async getOnboardingCompleted(): Promise<boolean> {
      return readState().onboardingCompleted;
    },

    async setOnboardingCompleted(completed: boolean): Promise<void> {
      const state = readState();
      state.onboardingCompleted = completed;
      writeState(state);
    },

    async listAreas(): Promise<LifeArea[]> {
      return [...readState().areas].sort((a, b) =>
        a.sortOrder !== b.sortOrder
          ? a.sortOrder - b.sortOrder
          : a.createdAt.localeCompare(b.createdAt),
      );
    },

    async saveOnboardingSetup(areas: SaveOnboardingAreaInput[]): Promise<Result<LifeArea[]>> {
      const cleaned = areas
        .map((area) => ({
          id: area.id?.trim() || generateId('area'),
          name: normalizeAreaName(area.name),
          color: area.color.trim(),
        }))
        .filter((area) => area.name.length > 0);

      if (cleaned.length === 0) {
        return fail('Pick or add at least one life area to get started.');
      }

      const seenNames = new Set<string>();
      for (const area of cleaned) {
        const lower = area.name.toLowerCase();
        if (seenNames.has(lower)) {
          return fail(`"${area.name}" is listed more than once.`);
        }
        seenNames.add(lower);
      }

      const state = readState();
      const existingById = new Map(state.areas.map((item) => [item.id, item]));
      const keepIds = new Set(cleaned.map((item) => item.id));
      const now = new Date().toISOString();

      const saved: LifeArea[] = cleaned.map((item, index) => {
        const prev = existingById.get(item.id);
        return {
          id: item.id,
          name: item.name,
          color: item.color,
          sortOrder: index,
          createdAt: prev?.createdAt ?? now,
          updatedAt: now,
        };
      });

      state.areas = saved;
      state.blocks = state.blocks.filter((block) => keepIds.has(block.areaId));
      state.onboardingCompleted = true;
      writeState(state);

      return ok(saved);
    },

    async createArea(input: { name: string; color: string }): Promise<Result<LifeArea>> {
      const state = readState();
      const validationError = validateAreaName(
        input.name,
        state.areas.map((area) => area.name),
      );
      if (validationError) {
        return fail(validationError);
      }

      const now = new Date().toISOString();
      const maxSort = state.areas.reduce((max, area) => Math.max(max, area.sortOrder), -1);
      const area: LifeArea = {
        id: generateId('area'),
        name: normalizeAreaName(input.name),
        color: input.color,
        sortOrder: maxSort + 1,
        createdAt: now,
        updatedAt: now,
      };

      state.areas.push(area);
      writeState(state);
      return ok(area);
    },

    async updateArea(
      id: string,
      input: { name: string; color: string },
    ): Promise<Result<LifeArea>> {
      const state = readState();
      const index = state.areas.findIndex((area) => area.id === id);
      if (index === -1) {
        return fail('That life area could not be found.');
      }

      const target = state.areas[index];
      const validationError = validateAreaName(
        input.name,
        state.areas.map((area) => area.name),
        target.name,
      );
      if (validationError) {
        return fail(validationError);
      }

      const updated: LifeArea = {
        ...target,
        name: normalizeAreaName(input.name),
        color: input.color,
        updatedAt: new Date().toISOString(),
      };

      state.areas[index] = updated;
      writeState(state);
      return ok(updated);
    },

    async deleteArea(id: string): Promise<Result<void>> {
      const state = readState();
      if (state.areas.length <= 1) {
        return fail('Keep at least one life area so you can color your day.');
      }

      state.areas = state.areas.filter((area) => area.id !== id);
      state.blocks = state.blocks.filter((block) => block.areaId !== id);
      writeState(state);
      return ok(undefined);
    },

    async listBlocksInRange(startDateKey: string, endDateKey: string): Promise<DayBlock[]> {
      return readState()
        .blocks.filter(
          (block) => block.dateKey >= startDateKey && block.dateKey <= endDateKey,
        )
        .sort((a, b) =>
          a.dateKey !== b.dateKey
            ? a.dateKey.localeCompare(b.dateKey)
            : a.hour - b.hour,
        );
    },

    async setDayBlock(dateKey: string, hour: number, areaId: string): Promise<DayBlock> {
      const state = readState();
      const now = new Date().toISOString();
      const nextBlock: DayBlock = { dateKey, hour, areaId, updatedAt: now };
      state.blocks = state.blocks.filter(
        (block) => !(block.dateKey === dateKey && block.hour === hour),
      );
      state.blocks.push(nextBlock);
      writeState(state);
      return nextBlock;
    },

    async clearDayBlock(dateKey: string, hour: number): Promise<void> {
      const state = readState();
      state.blocks = state.blocks.filter(
        (block) => !(block.dateKey === dateKey && block.hour === hour),
      );
      writeState(state);
    },

    async clearDay(dateKey: string): Promise<void> {
      const state = readState();
      state.blocks = state.blocks.filter((block) => block.dateKey !== dateKey);
      writeState(state);
    },
  };
}
