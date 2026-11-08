// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './persistence/schema.ts', // Percorso del file con le tabelle
  out: './drizzle',      // Cartella dove verranno creati i file SQL
  dialect: 'sqlite',
  driver: 'expo',        // Fondamentale per Expo SQLite
});