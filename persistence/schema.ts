import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

/*
deve avere:
- un nome;
- una tipologia;
- un punteggio;
- una piantina che rappresenta visivamente il suo stato;
- un tasso di decadimento configurabile;
- un insieme di azioni associate;
- uno storico delle azioni e delle variazioni di punteggio;
- un grafico dell'andamento del punteggio.
*/

export const relationship = sqliteTable('relationship', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  type: text('type').notNull(),
  score: integer('score').notNull(),
}); 

export const action = sqliteTable('action', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  relationshipId: integer('relationship_id').notNull()
    .references(() => relationship.id, { onDelete: 'cascade' }),
  reward: integer('reward').notNull(),
  expirationDate: integer('expiration_date', { mode: 'timestamp' }).notNull()
});