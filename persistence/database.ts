import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../drizzle/migrations';
import * as schema from './schema';

const expoDb = openDatabaseSync('my_database.db');

export const db = drizzle(expoDb, { schema });

let databaseReady: Promise<void> | null = null;

export function ensureDatabaseReady() {
  if (!databaseReady) {
    databaseReady = migrate(db, migrations).catch((error: unknown) => {
      databaseReady = null;
      throw error;
    });
  }

  return databaseReady;
}
