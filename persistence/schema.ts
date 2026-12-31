import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import type { RelationshipType } from '../domain/relationshipTypes';

export const relationship = sqliteTable('relationship', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  type: text('type').$type<RelationshipType>().notNull(),
  score: integer('score').notNull(),
  lastDecayAt: integer('last_decay_at', { mode: 'timestamp' }).notNull(),
}); 

export const action = sqliteTable('action', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  relationshipId: integer('relationship_id').notNull()
    .references(() => relationship.id, { onDelete: 'cascade' }),
  reward: integer('reward').notNull(),
  expirationDate: integer('expiration_date', { mode: 'timestamp' })
});

export const actionPerformance = sqliteTable('action_performance', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  relationshipId: integer('relationship_id').notNull()
    .references(() => relationship.id, { onDelete: 'cascade' }),
  actionId: integer('action_id')
    .references(() => action.id, { onDelete: 'set null' }),
  actionName: text('action_name').notNull(),
  eventType: text('event_type').notNull().default('completion'),
  performedAt: integer('performed_at', { mode: 'timestamp' }).notNull(),
  scoreBefore: integer('score_before').notNull(),
  scoreDelta: integer('score_delta').notNull(),
  scoreAfter: integer('score_after').notNull(),
}, (table) => ({
  relationshipIndex: index('action_performance_relationship_idx')
    .on(table.relationshipId),
  actionIndex: index('action_performance_action_idx')
    .on(table.actionId),
  performedAtIndex: index('action_performance_performed_at_idx')
    .on(table.performedAt),
}));

export const appSetting = sqliteTable('app_setting', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});


