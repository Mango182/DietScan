import { sqliteTable, int, text } from 'drizzle-orm/sqlite-core';

export const mealSheets = sqliteTable('meal_sheets', {
  id: int('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  mealType: text('meal_type', { enum: ['Lunch', 'Supper'] }).notNull(),
  total: int('total').notNull(),
  imageUri: text('image_uri'),
});

export const mealItems = sqliteTable('meal_items', {
  id: int('id').primaryKey({ autoIncrement: true }),
  sheetId: int('sheet_id')
    .notNull()
    .references(() => mealSheets.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: int('amount').notNull().default(0),
});