import { db } from '@/db/client';
import { mealCountItems, mealCountSheets } from '@/db/schema';
import type { MealType } from '@/types/meal';

import { eq, and } from 'drizzle-orm';

type NewMealSheet = Omit<typeof mealCountSheets.$inferInsert, 'id'>;
type NewMealItem = Omit<typeof mealCountItems.$inferInsert, 'id'>;

/**
 * Create a new meal sheet for a specific date and meal type
 * @param date The date of the meal sheet in YYYY-MM-DD format
 * @param mealType The type of the meal
 * @returns The created meal sheet
 */
export async function createMealSheet(mealSheet: NewMealSheet){
  return db.insert(mealCountSheets).values({
    date: mealSheet.date,
    mealType: mealSheet.mealType,
    total: mealSheet.total ?? 0,
    imageUri: mealSheet.imageUri ?? null,
  }).returning().get();
}

/**
 * Get a meal sheet by its date and meal type
 * @param date The date of the meal sheet in 'YYYY-MM-DD' format
 * @param mealType The type of the meal
 * @returns The meal sheet matching the date and meal type, or undefined if not found
 */
export async function getMealSheetByDate(date: string, mealType: MealType){
  return db.select()
    .from(mealCountSheets)
    .where(
      and(
        eq(mealCountSheets.mealType, mealType),
        eq(mealCountSheets.date, date)
      )
    ).get();
}

/**
 * Update a meal sheet by its ID
 * @param sheetId The ID of the meal sheet to update
 * @param updateData The fields to update
 * @returns The updated meal sheet, or undefined if not found
 */
export async function updateMealSheet(sheetId: number, updateData: Partial<NewMealSheet>){
  return db.update(mealCountSheets)
    .set(updateData)
    .where(
      eq(mealCountSheets.id, sheetId)
    ).returning().get();
}

/**
 * Delete a meal sheet by its ID
 * @param sheetId The ID of the meal sheet to delete
 * @returns The deleted meal sheet, or undefined if not found
 */
export async function deleteMealSheet(sheetId: number){
  return db.delete(mealCountSheets)
    .where(
      eq(mealCountSheets.id, sheetId)
    ).returning().get();
}

/**
 * Create a new meal item for a specific meal sheet
 * @param newMealItem The details of the new meal item
 * @returns The created meal item
 */
export async function createMealItem(newMealItem: NewMealItem){
  return db.insert(mealCountItems).values({
    sheetId: newMealItem.sheetId,
    label: newMealItem.label,
    amount: newMealItem.amount,
  }).returning().get();
}

/**
 * Get all meal items associated with a specific meal sheet ID
 * @param sheetId The ID of the meal sheet for which to retrieve meal items
 * @returns An array of meal items associated with the specified meal sheet ID
 */
export async function getMealItemsBySheetId(sheetId: number){
  return db.select()
    .from(mealCountItems)
    .where(
      eq(mealCountItems.sheetId, sheetId)
    ).all();
}

/**
 * Delete a meal item by its ID
 * @param itemId The ID of the meal item to delete
 * @returns The deleted meal item, or undefined if not found
 */
export async function deleteMealItem(itemId: number){
  return db.delete(mealCountItems)
    .where(
      eq(mealCountItems.id, itemId)
    ).returning().get();
}