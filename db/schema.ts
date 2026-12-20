import { sqliteTable, int, text, uniqueIndex, primaryKey } from 'drizzle-orm/sqlite-core';

export const menu = sqliteTable('menu', {
  id: int('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  mealType: text('meal_type', { enum: ['Lunch', 'Supper'] }).notNull(),
  },
  (t) => [uniqueIndex('menu_date_meal_idx').on(t.date, t.mealType)]
);

export const food = sqliteTable('food', {
  id: int('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  restrictions: text('restrictions').notNull(),
});

export const menuFood = sqliteTable('menu_food', {
  menuId: int('menu_id')
    .notNull()
    .references(() => menu.id, { onDelete: 'cascade' }),
  foodId: int('food_id')
    .notNull()
    .references(() => food.id, { onDelete: 'cascade' }),
  position: int('position').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.menuId, t.foodId] })]
);

export const mealCountSheets = sqliteTable('meal_count_sheets', {
  id: int('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  mealType: text('meal_type', { enum: ['Lunch', 'Supper'] }).notNull(),
  total: int('total').notNull().default(0),
  imageUri: text('image_uri'),
  },
  (t) => [uniqueIndex('sheet_date_meal_idx').on(t.date, t.mealType)]
);

export const mealCountItems = sqliteTable('meal_count_items', {
  id: int('id').primaryKey({ autoIncrement: true }),
  sheetId: int('sheet_id')
    .notNull()
    .references(() => mealCountSheets.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: int('amount').default(0),
});