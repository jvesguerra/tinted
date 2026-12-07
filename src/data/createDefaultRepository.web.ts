import type { ColorYourDayRepository } from './repository';
import { createWebColorYourDayRepository } from './webRepository';

export async function createDefaultRepository(): Promise<ColorYourDayRepository> {
  return createWebColorYourDayRepository();
}
