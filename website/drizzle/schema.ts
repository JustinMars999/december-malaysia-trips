import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const stopEvents = sqliteTable('trip_stop_events', {
  revision: integer('revision').primaryKey({ autoIncrement: true }),
  requestId: text('request_id').notNull(),
  stopId: text('stop_id').notNull(),
  version: integer('version').notNull(),
  action: text('action').notNull(),
  stopJson: text('stop_json'),
  recordedAt: integer('recorded_at').notNull(),
}, table => [
  uniqueIndex('trip_stop_events_request').on(table.requestId),
  uniqueIndex('trip_stop_events_version').on(table.stopId, table.version),
]);

export const stopFriends = sqliteTable('trip_stop_friends', {
  email: text('email').primaryKey().notNull(),
});
