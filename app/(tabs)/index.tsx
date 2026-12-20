import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { deleteMenu, getMenusBetween, saveMenu } from '@/db/menuRepo';
import { Meal , dateKey } from '@/types/meal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import WeekStrip from '@/components/WeekStrip';
import MealSection from '@/components/MealSection';
import EditMeal from '@/components/EditMeal';

import { useTheme } from '@/hooks/useTheme';
import EmptyMenu from '@/components/EmptyMenu';
import SwipeCarousel from '@/components/SwipeCarousel';


export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  
  const { theme } = useTheme();

  const [selected, setSelected] = useState(new Date());
  const [mealsByDay, setMealsByDay] = useState<Record<string, Meal[]>>({});

  // The day `offset` days away from the selected one
  const dayAt = (offset: number) => {
    const d = new Date(selected);
    d.setDate(selected.getDate() + offset);
    return d;
  };

  // Load a week either side of the selected day, so swiping to a neighbour is instant
  const selectedKey = dateKey(selected);
  const from = dateKey(dayAt(-7));
  const to = dateKey(dayAt(7));
  const loadMeals = useCallback(() => getMenusBetween(from, to), [from, to]);

  useEffect(() => {
    let cancelled = false; // ignore results that arrive after the user has moved on
    loadMeals()
      .then(meals => { if (!cancelled) setMealsByDay(meals); })
      .catch(e => Alert.alert('Could not load meals', String(e)));
    return () => { cancelled = true; };
  }, [loadMeals]);

  const reload = () =>
    loadMeals()
      .then(setMealsByDay)
      .catch(e => Alert.alert('Could not load meals', String(e)));

  // Delete a meal from the database
  const deleteMeal = (key: string, meal: Meal) =>
    deleteMenu(key, meal.type)
      .then(reload)
      .catch(e => Alert.alert('Could not delete meal', String(e)));

  // The meal open in the edit sheet (null = sheet closed)
  const [editing, setEditing] = useState<{ key: string; meal: Meal } | null>(null);
  const editMeal = (key: string, meal: Meal) => setEditing({ key, meal });

  // Save the edited food list and close the sheet
  const saveMeal = (items: string[]) => {
    if (!editing) return;
    const { key, meal } = editing;
    saveMenu(key, meal.type, items)
      .then(() => {
        setEditing(null);
        return reload();
      })
      .catch(e => Alert.alert('Could not save meal', String(e)));
  };

  // Check if today is the selected day
  const isToday = selectedKey === dateKey(new Date());

  const changeDay = (delta: -1 | 1) => setSelected(dayAt(delta));

  const renderDay = (offset: number) => {
    const day = dayAt(offset);
    const key = dateKey(day);
    const dayIsToday = key === dateKey(new Date());
    const meals: Meal[] = mealsByDay[key] ?? [];

    return (
      // Keyed by date so each day starts scrolled to the top
      <ScrollView key={key} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}>
        <Text style={[styles.dayTitle, { color: theme.text }]}>
          {dayIsToday ? 'Today' : day.toLocaleDateString(undefined, { weekday: 'long' })}
        </Text>
        <Text style={[styles.daySubtitle, { color: theme.secondary }]}>
          {day.toLocaleDateString(
            undefined,
            dayIsToday ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' },
          )}
        </Text>

        {meals.length > 0 ? meals.map(meal => (
            <MealSection key={meal.type} meal={meal} onEdit={m => editMeal(key, m)} onDelete={m => deleteMeal(key, m)} />
          )) : <EmptyMenu />}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {/* Header + week strip stay fixed at the top */}
      <View style={[styles.top, { paddingTop: insets.top}]}>
        <View style={styles.monthRow}>
          <Text style={[styles.month, { color: theme.text }]}>
            {selected.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </Text>
          {!isToday && (
            <Pressable onPress={() => setSelected(new Date())} hitSlop={8}>
              <Text style={styles.todayButton}>Today</Text>
            </Pressable>
          )}
        </View>

        <WeekStrip
          selected={selected}
          onSelect={setSelected}
        />
      </View>

      <SwipeCarousel pageKey={dateKey(selected)} renderPage={renderDay} onChange={changeDay} />

      <EditMeal dayKey={editing?.key ?? ''} meal={editing?.meal ?? null} onClose={() => setEditing(null)} onSave={saveMeal} />
    </View>
  );
}


const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { paddingHorizontal: 12, paddingBottom: 8, gap: 12 },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  month: {
    fontSize: 17,
    fontWeight: '600',
  },
  todayButton: {
    color: '#0A84FF',
    fontSize: 17,
  },
  content: {
    paddingHorizontal: 16,
    gap: 12,
  },
  dayTitle: {
    fontSize: 34,
    fontWeight: '700',
    marginTop: 8,
  },
  daySubtitle: {
    fontSize: 15,
    marginTop: -10,
    marginBottom: 4,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 15,
  },
});
