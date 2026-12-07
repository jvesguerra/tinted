import type { SQLiteDatabase } from 'expo-sqlite';

interface AreaRecord {
  id: string;
  name: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface BlockRecord {
  date_key: string;
  hour: number;
  area_id: string;
  updated_at: string;
}

interface StoreState {
  userVersion: number;
  foreignKeys: boolean;
  metadata: Map<string, string>;
  areas: Map<string, AreaRecord>;
  blocks: Map<string, BlockRecord>;
}

function cloneState(state: StoreState): StoreState {
  return {
    userVersion: state.userVersion,
    foreignKeys: state.foreignKeys,
    metadata: new Map(state.metadata),
    areas: new Map(Array.from(state.areas.entries(), ([k, v]) => [k, { ...v }])),
    blocks: new Map(Array.from(state.blocks.entries(), ([k, v]) => [k, { ...v }])),
  };
}

function normalizeSql(sql: string): string {
  return sql.trim().replace(/\s+/g, ' ');
}

function blockKey(dateKey: string, hour: number): string {
  return `${dateKey}#${hour}`;
}

/**
 * Lightweight in-memory implementation of the SQLiteDatabase subset used by
 * initializeDatabase() and createColorYourDayRepository(), including rollback
 * semantics for withExclusiveTransactionAsync().
 */
export function createInMemorySQLiteDatabase(options?: {
  failNextCall?: boolean;
}): SQLiteDatabase & { setFailureMode(shouldFail: boolean): void } {
  let state: StoreState = {
    userVersion: 0,
    foreignKeys: false,
    metadata: new Map(),
    areas: new Map(),
    blocks: new Map(),
  };
  let shouldFail = Boolean(options?.failNextCall);

  function assertHealthy() {
    if (shouldFail) {
      throw new Error('Simulated SQLite failure');
    }
  }

  function makeExecutor(getState: () => StoreState, setState: (next: StoreState) => void) {
    const db = {
      setFailureMode(flag: boolean) {
        shouldFail = flag;
      },

      async execAsync(source: string): Promise<void> {
        assertHealthy();
        const sql = normalizeSql(source);
        if (/PRAGMA foreign_keys = ON/i.test(sql)) {
          getState().foreignKeys = true;
          return;
        }
        const versionMatch = /PRAGMA user_version = (\d+)/i.exec(sql);
        if (versionMatch) {
          getState().userVersion = Number(versionMatch[1]);
          return;
        }
        if (/CREATE TABLE IF NOT EXISTS/i.test(sql)) {
          return;
        }
        throw new Error(`Unsupported execAsync SQL in eval harness: ${sql}`);
      },

      async withExclusiveTransactionAsync(
        task: (txn: SQLiteDatabase) => Promise<void>,
      ): Promise<void> {
        assertHealthy();
        const snapshot = cloneState(getState());
        try {
          await task(db as unknown as SQLiteDatabase);
        } catch (error) {
          setState(snapshot);
          throw error;
        }
      },

      async getFirstAsync<T>(source: string, ...params: unknown[]): Promise<T | null> {
        assertHealthy();
        const sql = normalizeSql(source);
        if (/^PRAGMA user_version$/i.test(sql)) {
          return { user_version: getState().userVersion } as T;
        }
        if (/SELECT value FROM app_metadata WHERE key = 'onboarding_completed'/i.test(sql)) {
          const val = getState().metadata.get('onboarding_completed');
          return val !== undefined ? ({ value: val } as T) : null;
        }
        if (/SELECT value FROM app_metadata WHERE key = \?/i.test(sql)) {
          const val = getState().metadata.get(String(params[0]));
          return val !== undefined ? ({ value: val } as T) : null;
        }
        throw new Error(`Unsupported getFirstAsync SQL in eval harness: ${sql}`);
      },

      async getAllAsync<T>(source: string, ...params: unknown[]): Promise<T[]> {
        assertHealthy();
        const sql = normalizeSql(source);
        if (/FROM life_areas ORDER BY sort_order ASC, created_at ASC/i.test(sql)) {
          const rows = Array.from(getState().areas.values()).sort((a, b) =>
            a.sort_order !== b.sort_order
              ? a.sort_order - b.sort_order
              : a.created_at.localeCompare(b.created_at),
          );
          return rows.map((row) => ({ ...row })) as T[];
        }
        if (
          /FROM day_blocks WHERE date_key >= \? AND date_key <= \? ORDER BY date_key ASC, hour ASC/i.test(
            sql,
          )
        ) {
          const [start, end] = params as [string, string];
          const rows = Array.from(getState().blocks.values())
            .filter((row) => row.date_key >= start && row.date_key <= end)
            .sort((a, b) =>
              a.date_key !== b.date_key
                ? a.date_key.localeCompare(b.date_key)
                : a.hour - b.hour,
            );
          return rows.map((row) => ({ ...row })) as T[];
        }
        throw new Error(`Unsupported getAllAsync SQL in eval harness: ${sql}`);
      },

      async runAsync(source: string, ...params: unknown[]): Promise<{ changes: number }> {
        assertHealthy();
        const sql = normalizeSql(source);
        const current = getState();

        if (
          /INSERT OR REPLACE INTO app_metadata \(key, value\) VALUES \('onboarding_completed', 'true'\)/i.test(
            sql,
          )
        ) {
          current.metadata.set('onboarding_completed', 'true');
          return { changes: 1 };
        }
        if (
          /INSERT OR REPLACE INTO app_metadata \(key, value\) VALUES \('onboarding_completed', \?\)/i.test(
            sql,
          )
        ) {
          current.metadata.set('onboarding_completed', String(params[0]));
          return { changes: 1 };
        }
        if (/INSERT INTO life_areas/i.test(sql)) {
          const [id, name, color, sort_order, created_at, updated_at] = params as [
            string,
            string,
            string,
            number,
            string,
            string,
          ];
          current.areas.set(id, { id, name, color, sort_order, created_at, updated_at });
          return { changes: 1 };
        }
        if (/UPDATE life_areas SET name = \?, color = \?, sort_order = \?, updated_at = \? WHERE id = \?/i.test(sql)) {
          const [name, color, sort_order, updated_at, id] = params as [
            string,
            string,
            number,
            string,
            string,
          ];
          const existing = current.areas.get(id);
          if (existing) {
            current.areas.set(id, { ...existing, name, color, sort_order, updated_at });
            return { changes: 1 };
          }
          return { changes: 0 };
        }
        if (/UPDATE life_areas SET name = \?, color = \?, updated_at = \? WHERE id = \?/i.test(sql)) {
          const [name, color, updated_at, id] = params as [string, string, string, string];
          const existing = current.areas.get(id);
          if (existing) {
            current.areas.set(id, { ...existing, name, color, updated_at });
            return { changes: 1 };
          }
          return { changes: 0 };
        }
        if (/DELETE FROM life_areas WHERE id = \?/i.test(sql)) {
          const id = String(params[0]);
          const existed = current.areas.delete(id);
          if (current.foreignKeys) {
            for (const [key, block] of current.blocks.entries()) {
              if (block.area_id === id) {
                current.blocks.delete(key);
              }
            }
          }
          return { changes: existed ? 1 : 0 };
        }
        if (/DELETE FROM day_blocks WHERE area_id = \?/i.test(sql)) {
          const areaId = String(params[0]);
          let removed = 0;
          for (const [key, block] of current.blocks.entries()) {
            if (block.area_id === areaId) {
              current.blocks.delete(key);
              removed += 1;
            }
          }
          return { changes: removed };
        }
        if (/INSERT OR REPLACE INTO day_blocks/i.test(sql)) {
          const [date_key, hour, area_id, updated_at] = params as [string, number, string, string];
          if (current.foreignKeys && !current.areas.has(area_id)) {
            throw new Error(`FOREIGN KEY constraint failed for area_id=${area_id}`);
          }
          current.blocks.set(blockKey(date_key, hour), { date_key, hour, area_id, updated_at });
          return { changes: 1 };
        }
        if (/DELETE FROM day_blocks WHERE date_key = \? AND hour = \?/i.test(sql)) {
          const [dateKey, hour] = params as [string, number];
          const existed = current.blocks.delete(blockKey(dateKey, hour));
          return { changes: existed ? 1 : 0 };
        }
        if (/DELETE FROM day_blocks WHERE date_key = \?/i.test(sql)) {
          const dateKey = String(params[0]);
          let removed = 0;
          for (const [key, block] of current.blocks.entries()) {
            if (block.date_key === dateKey) {
              current.blocks.delete(key);
              removed += 1;
            }
          }
          return { changes: removed };
        }

        throw new Error(`Unsupported runAsync SQL in eval harness: ${sql}`);
      },
    };

    return db;
  }

  return makeExecutor(
    () => state,
    (next) => {
      state = next;
    },
  ) as unknown as SQLiteDatabase & { setFailureMode(shouldFail: boolean): void };
}
