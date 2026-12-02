import { Alert } from 'react-native';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { Meal } from '@/types/meal';

export const confirmDelete = (methods: SwipeableMethods, meal: Meal, onDelete?: (meal: Meal) => void) => {
  Alert.alert(`Delete ${meal.type}?`, 'This meal will be removed from the day.', [
    { text: 'Cancel', style: 'cancel', onPress: methods.close },
    { text: 'Delete', style: 'destructive', onPress: () => onDelete?.(meal) },
  ]);
};