import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Meal } from '@/data/sampleMeals';
import { useTheme } from '@/hooks/useTheme';
import { confirmDelete } from '@/components/DeleteConfirmation';

const ACTION_WIDTH = 76;
const CARD_RADIUS = 20;
// While closed, a right swipe is ignored here so it reaches the day carousel underneath
const PASS_THROUGH = 10_000;

type Props = {
  meal: Meal;
  onEdit?: (meal: Meal) => void;
  onDelete?: (meal: Meal) => void;
};

/** Meal Section with items and restrictions listed */
export default function MealSection({ meal }: { meal: Meal }) {
  const { theme } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.background }]}>
      {/* Lunch or Supper header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{meal.type}</Text>
      </View>

      {/* List of items for this meal */}
      {meal.items.map(item => (
        <Text key={item} style={[styles.item, { color: theme.text }]}>
          {item}
        </Text>
      ))}

      {/* List of restrictions for this meal */}
      {!!meal.restrictions?.length && (
        <View style={styles.tags}>
          {meal.restrictions.map(restriction => (
            <View key={restriction} style={[styles.tag, { backgroundColor: theme.background }]}>
              <Text style={[styles.tagText, { color: theme.secondary }]}>{restriction}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '700'
  },
  time: {
    fontSize: 15
  },
  item: {
    fontSize: 17
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tag: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500'
  },
});
