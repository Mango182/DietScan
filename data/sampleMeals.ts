import { Meal, daysFromToday } from '@/types/meal';

export const SAMPLE_MEALS: Record<string, Meal[]> = {
  [daysFromToday(0)]: [
    { type: 'Lunch', items: ['Salad', 'Grilled Cheese'], restrictions: ['Vegetarian'] },
    { type: 'Supper', items: ['Pasta', 'Garlic Bread'] },
  ],
  [daysFromToday(-1)]: [
    { type: 'Lunch', items: ['Tomato Soup', 'Sandwich'] },
    { type: 'Supper', items: ['Steak', 'Mashed Potatoes'] },
  ],
};