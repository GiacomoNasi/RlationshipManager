import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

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