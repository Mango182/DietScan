import { Restriction } from '@/types/restriction';

// Types and sample data for meals.
export type MealType = 'Lunch' | 'Supper' ;

export type Meal = {
  id: number;
  type: MealType;
  items: string[];
  restrictions?: Restriction[];
};

// Order of meals in the day.
export const MEAL_ORDER: MealType[] = ['Lunch', 'Supper'];

export function dateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysFromToday(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return dateKey(d);
}