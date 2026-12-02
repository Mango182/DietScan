import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { interpolate, type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { Meal } from '@/types/meal';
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

/** Meal Section with items and restrictions listed. Swipe left to reveal Edit / Delete. */
export default function MealSection({ meal, onEdit, onDelete }: Props) {
  const { theme } = useTheme();
  // A plain number, not a shared value: the swipeable reads this prop during render
  const [open, setOpen] = useState(false);

  return (
    <ReanimatedSwipeable
      friction={1}
      overshootRight={false}
      rightThreshold={40}
      dragOffsetFromLeft={open ? 10 : PASS_THROUGH}
      onSwipeableWillOpen={() => setOpen(true)}
      onSwipeableWillClose={() => setOpen(false)}
      renderRightActions={(progress, _translation, methods) => (
        <View style={styles.actions}>
          <Action
            progress={progress}
            index={1}
            label="Edit"
            color="#0A84FF"
            onPress={() => {
              methods.close();
              onEdit?.(meal);
            }}
          />
          <Action progress={progress} index={0} label="Delete" color="#FF3B30" onPress={() => confirmDelete(methods, meal, onDelete)} />
        </View>
      )}
    >
      <View style={[styles.card, { backgroundColor: theme.card }]}>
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
              <View key={restriction} style={[styles.tag, { backgroundColor: theme.muted }]}>
                <Text style={[styles.tagText, { color: theme.secondary }]}>{restriction}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ReanimatedSwipeable>
  );
}

type ActionProps = {
  progress: SharedValue<number>;
  /** 0 = outermost button; it appears last */
  index: number;
  label: string;
  color: string;
  onPress: () => void;
};

/** A round action button that fades and scales in as the card is dragged open */
function Action({ progress, index, label, color, onPress }: ActionProps) {
  const style = useAnimatedStyle(() => {
    // Stagger: the inner button arrives first, the outer one follows
    const start = index === 1 ? 0.2 : 0.5;
    const p = interpolate(progress.get(), [start, 1], [0, 1], 'clamp');
    return { opacity: p, transform: [{ scale: 0.8 + 0.2 * p }] };
  });

  return (
    <Animated.View style={style}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.action, { backgroundColor: color, opacity: pressed ? 0.7 : 1 }]}
      >
        <Text style={styles.actionText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: CARD_RADIUS,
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
  actions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
    paddingLeft: 12,
  },
  action: {
    flex: 1,
    width: ACTION_WIDTH,
    borderRadius: CARD_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
