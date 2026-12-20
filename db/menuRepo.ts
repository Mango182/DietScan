import { db } from '@/db/client';
import { food, menu, menuFood } from '@/db/schema';
import type { Meal, MealType } from '@/types/meal';
import { MEAL_ORDER } from '@/types/meal';
import type { Restriction } from '@/types/restriction';

import { and, asc, between, eq, inArray } from 'drizzle-orm';

/**
 * Get menus which fall between the two dates
 * @param from Start date in 'YYYY-MM-DD' format
 * @param to End date in 'YYYY-MM-DD' format
 * @returns Meals by date, in MEAL_ORDER, with its food names in display order and the restrictions of its foods
 */
export async function getMenusBetween(from: string, to: string): Promise<Record<string, Meal[]>> {
  const rows = db
    .select({
      menuId: menu.id,
      date: menu.date,
      mealType: menu.mealType,
      foodName: food.name,
      restrictions: food.restrictions,
    })
    .from(menu)
    .leftJoin(menuFood, eq(menuFood.menuId, menu.id))
    .leftJoin(food, eq(food.id, menuFood.foodId))
    .where(between(menu.date, from, to))
    .orderBy(asc(menu.date), asc(menuFood.position))
    .all();

  // Fold the joined rows (one per food) back into one Meal per menu
  const meals = new Map<number, Meal & { date: string }>();
  for (const row of rows) {
    let meal = meals.get(row.menuId);
    if (!meal) {
      meal = { id: row.menuId, date: row.date, type: row.mealType, items: [], restrictions: [] };
      meals.set(row.menuId, meal);
    }
    if (row.foodName) meal.items.push(row.foodName);
    for (const r of parseRestrictions(row.restrictions)) {
      if (!meal.restrictions!.includes(r)) meal.restrictions!.push(r);
    }
  }

  const byDate: Record<string, Meal[]> = {};
  for (const { date, ...meal } of meals.values()) {
    (byDate[date] ??= []).push(meal);
  }
  for (const list of Object.values(byDate)) {
    list.sort((a, b) => MEAL_ORDER.indexOf(a.type) - MEAL_ORDER.indexOf(b.type));
  }
  return byDate;
}

/**
 * Get the meals for a single date
 * @param date The date in 'YYYY-MM-DD' format
 * @returns The meals for that date, in MEAL_ORDER
 */
export async function getMenusByDate(date: string): Promise<Meal[]> {
  return (await getMenusBetween(date, date))[date] ?? [];
}

/**
 * Create or replace the menu for a date and meal type.
 * Foods are matched by name; unknown names are added to the food table with no restrictions.
 * @param date The date in 'YYYY-MM-DD' format
 * @param mealType The type of the meal
 * @param foodNames The food names in display order
 * @returns The menu's ID
 */
export async function saveMenu(date: string, mealType: MealType, foodNames: string[]): Promise<number> {
  const names = [...new Set(foodNames.map(n => n.trim()).filter(Boolean))];

  return db.transaction(tx => {
    const menuRow = tx
      .insert(menu)
      .values({ date, mealType })
      .onConflictDoUpdate({ target: [menu.date, menu.mealType], set: { date } })
      .returning({ id: menu.id })
      .get();

    // Make sure every food exists, then look up all their IDs
    if (names.length) {
      tx.insert(food)
        .values(names.map(name => ({ name, restrictions: '[]' })))
        .onConflictDoNothing({ target: food.name })
        .run();
    }
    const foods = names.length
      ? tx.select({ id: food.id, name: food.name }).from(food).where(inArray(food.name, names)).all()
      : [];
    const idByName = new Map(foods.map(f => [f.name, f.id]));

    // Replace this menu's food list
    tx.delete(menuFood).where(eq(menuFood.menuId, menuRow.id)).run();
    if (names.length) {
      tx.insert(menuFood)
        .values(names.map((name, position) => ({ menuId: menuRow.id, foodId: idByName.get(name)!, position })))
        .run();
    }

    return menuRow.id;
  });
}

/**
 * Delete the menu for a date and meal type (its food links are removed by cascade; the foods stay)
 * @param date The date in 'YYYY-MM-DD' format
 * @param mealType The type of the meal
 * @returns The deleted menu, or undefined if not found
 */
export async function deleteMenu(date: string, mealType: MealType) {
  return db
    .delete(menu)
    .where(and(eq(menu.date, date), eq(menu.mealType, mealType)))
    .returning()
    .get();
}

/**
 * Set the restrictions of a food
 * @param name The food's name
 * @param restrictions The food's restrictions
 * @returns The updated food, or undefined if not found
 */
export async function setFoodRestrictions(name: string, restrictions: Restriction[]) {
  return db
    .update(food)
    .set({ restrictions: JSON.stringify(restrictions) })
    .where(eq(food.name, name))
    .returning()
    .get();
}

function parseRestrictions(json: string | null): Restriction[] {
  if (!json) return [];
  try {
    return JSON.parse(json) as Restriction[];
  } catch {
    return [];
  }
}
