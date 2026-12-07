import type { SQLiteDatabase } from 'expo-sqlite';
import { normalizeAreaName, validateAreaName } from '../domain/analytics';
import { fail, ok, type Result } from '../domain/result';
import type { DayBlock, LifeArea } from '../domain/types';

export interface SaveOnboardingAreaInput {
  id?: string;
  name: string;
  color: string;
}

export interface ColorYourDayRepository {
  getOnboardingCompleted(): Promise<boolean>;
  setOnboardingCompleted(completed: boolean): Promise<void>;
  listAreas(): Promise<LifeArea[]>;
  saveOnboardingSetup(areas: SaveOnboardingAreaInput[]): Promise<Result<LifeArea[]>>;
  createArea(input: { name: string; color: string }): Promise<Result<LifeArea>>;
  updateArea(id: string, input: { name: string; color: string }): Promise<Result<LifeArea>>;
  deleteArea(id: string): Promise<Result<void>>;
  listBlocksInRange(startDateKey: string, endDateKey: string): Promise<DayBlock[]>;
  setDayBlock(dateKey: string, hour: number, areaId: string): Promise<DayBlock>;
  clearDayBlock(dateKey: string, hour: number): Promise<void>;
  clearDay(dateKey: string): Promise<void>;
}

interface AreaRow {
  id: string;
  name: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface BlockRow {
  date_key: string;
  hour: number;
  area_id: string;
  updated_at: string;
}

function mapAreaRow(row: AreaRow): LifeArea {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBlockRow(row: BlockRow): DayBlock {
  return {
    dateKey: row.date_key,
    hour: row.hour,
    areaId: row.area_id,
    updatedAt: row.updated_at,
  };
}

function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function createColorYourDayRepository(db: SQLiteDatabase): ColorYourDayRepository {
  async function listAreasFrom(connection: SQLiteDatabase): Promise<LifeArea[]> {
    const rows = await connection.getAllAsync<AreaRow>(
      'SELECT id, name, color, sort_order, created_at, updated_at FROM life_areas ORDER BY sort_order ASC, created_at ASC',
    );
    return rows.map(mapAreaRow);
  }

  return {
    async getOnboardingCompleted(): Promise<boolean> {
      const row = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM app_metadata WHERE key = 'onboarding_completed'",
      );
      return row?.value === 'true';
    },

    async setOnboardingCompleted(completed: boolean): Promise<void> {
      await db.runAsync(
        "INSERT OR REPLACE INTO app_metadata (key, value) VALUES ('onboarding_completed', ?)",
        completed ? 'true' : 'false',
      );
    },

    async listAreas(): Promise<LifeArea[]> {
      return listAreasFrom(db);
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

      const now = new Date().toISOString();
      const saved: LifeArea[] = [];

      await db.withExclusiveTransactionAsync(async (transaction) => {
        const existing = await listAreasFrom(transaction);
        const existingById = new Map(existing.map((item) => [item.id, item]));
        const keepIds = new Set(cleaned.map((item) => item.id));

        for (const oldArea of existing) {
          if (!keepIds.has(oldArea.id)) {
            await transaction.runAsync('DELETE FROM day_blocks WHERE area_id = ?', oldArea.id);
            await transaction.runAsync('DELETE FROM life_areas WHERE id = ?', oldArea.id);
          }
        }

        for (let index = 0; index < cleaned.length; index += 1) {
          const item = cleaned[index];
          const prev = existingById.get(item.id);
          const createdAt = prev?.createdAt ?? now;
          if (prev) {
            await transaction.runAsync(
              'UPDATE life_areas SET name = ?, color = ?, sort_order = ?, updated_at = ? WHERE id = ?',
              item.name,
              item.color,
              index,
              now,
              item.id,
            );
          } else {
            await transaction.runAsync(
              'INSERT INTO life_areas (id, name, color, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
              item.id,
              item.name,
              item.color,
              index,
              createdAt,
              now,
            );
          }
          saved.push({
            id: item.id,
            name: item.name,
            color: item.color,
            sortOrder: index,
            createdAt,
            updatedAt: now,
          });
        }

        await transaction.runAsync(
          "INSERT OR REPLACE INTO app_metadata (key, value) VALUES ('onboarding_completed', 'true')",
        );
      });

      return ok(saved);
    },

    async createArea(input: { name: string; color: string }): Promise<Result<LifeArea>> {
      const existing = await listAreasFrom(db);
      const validationError = validateAreaName(
        input.name,
        existing.map((area) => area.name),
      );
      if (validationError) {
        return fail(validationError);
      }

      const now = new Date().toISOString();
      const id = generateId('area');
      const name = normalizeAreaName(input.name);
      const maxSort = existing.reduce((max, area) => Math.max(max, area.sortOrder), -1);
      const sortOrder = maxSort + 1;

      await db.runAsync(
        'INSERT INTO life_areas (id, name, color, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        id,
        name,
        input.color,
        sortOrder,
        now,
        now,
      );

      return ok({
        id,
        name,
        color: input.color,
        sortOrder,
        createdAt: now,
        updatedAt: now,
      });
    },

    async updateArea(
      id: string,
      input: { name: string; color: string },
    ): Promise<Result<LifeArea>> {
      const existing = await listAreasFrom(db);
      const target = existing.find((area) => area.id === id);
      if (!target) {
        return fail('That life area could not be found.');
      }

      const validationError = validateAreaName(
        input.name,
        existing.map((area) => area.name),
        target.name,
      );
      if (validationError) {
        return fail(validationError);
      }

      const now = new Date().toISOString();
      const name = normalizeAreaName(input.name);

      await db.runAsync(
        'UPDATE life_areas SET name = ?, color = ?, updated_at = ? WHERE id = ?',
        name,
        input.color,
        now,
        id,
      );

      return ok({
        ...target,
        name,
        color: input.color,
        updatedAt: now,
      });
    },

    async deleteArea(id: string): Promise<Result<void>> {
      const existing = await listAreasFrom(db);
      if (existing.length <= 1) {
        return fail('Keep at least one life area so you can color your day.');
      }

      await db.withExclusiveTransactionAsync(async (transaction) => {
        await transaction.runAsync('DELETE FROM day_blocks WHERE area_id = ?', id);
        await transaction.runAsync('DELETE FROM life_areas WHERE id = ?', id);
      });

      return ok(undefined);
    },

    async listBlocksInRange(startDateKey: string, endDateKey: string): Promise<DayBlock[]> {
      const rows = await db.getAllAsync<BlockRow>(
        'SELECT date_key, hour, area_id, updated_at FROM day_blocks WHERE date_key >= ? AND date_key <= ? ORDER BY date_key ASC, hour ASC',
        startDateKey,
        endDateKey,
      );
      return rows.map(mapBlockRow);
    },

    async setDayBlock(dateKey: string, hour: number, areaId: string): Promise<DayBlock> {
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT OR REPLACE INTO day_blocks (date_key, hour, area_id, updated_at) VALUES (?, ?, ?, ?)',
        dateKey,
        hour,
        areaId,
        now,
      );
      return { dateKey, hour, areaId, updatedAt: now };
    },

    async clearDayBlock(dateKey: string, hour: number): Promise<void> {
      await db.runAsync('DELETE FROM day_blocks WHERE date_key = ? AND hour = ?', dateKey, hour);
    },

    async clearDay(dateKey: string): Promise<void> {
      await db.runAsync('DELETE FROM day_blocks WHERE date_key = ?', dateKey);
    },
  };
}
