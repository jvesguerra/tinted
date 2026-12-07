import { initializeDatabase, openDatabase } from './database';
import { createColorYourDayRepository, type ColorYourDayRepository } from './repository';

export async function createDefaultRepository(): Promise<ColorYourDayRepository> {
  const db = await openDatabase();
  await initializeDatabase(db);
  return createColorYourDayRepository(db);
}
