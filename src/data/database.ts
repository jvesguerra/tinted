import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { INITIAL_SCHEMA_SQL, SCHEMA_VERSION } from './migrations';

const DATABASE_NAME = 'color-your-day.db';
let databasePromise: Promise<SQLiteDatabase> | undefined;

export function openDatabase(): Promise<SQLiteDatabase> {
  databasePromise ??= openDatabaseAsync(DATABASE_NAME).catch((error: unknown) => {
    databasePromise = undefined;
    throw error;
  });
  return databasePromise;
}

export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.withExclusiveTransactionAsync(async (transaction) => {
    const version = await transaction.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if ((version?.user_version ?? 0) > SCHEMA_VERSION) {
      throw new Error('The local database was created by a newer app version.');
    }
    if ((version?.user_version ?? 0) < SCHEMA_VERSION) {
      await transaction.execAsync(INITIAL_SCHEMA_SQL);
      await transaction.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    }
  });
}
