import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { dateKey } from '@/data/sampleMeals';
import { useTheme } from '@/constants/useTheme';
import SwipeCarousel, { SwipeCarouselHandle } from './SwipeCarousel';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

type Props = {
  selected: Date;
  onSelect: (date: Date) => void;
};

export default function WeekStrip({ selected, onSelect }: Props) {
  const { theme } = useTheme();
  const dark = useColorScheme() === 'dark';
  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selected);
  const carousel = useRef<SwipeCarouselHandle>(null);

  // Starts with monday of that week
  const monday = new Date(selected);
  monday.setDate(selected.getDate() - ((selected.getDay() + 6) % 7));

  // The 7 days of the week `offset` weeks away from the selected one
  const weekDays = (offset: number) =>
    DAY_LETTERS.map((_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + offset * 7 + i);
      return d;
    });

  const shiftWeek = (weeks: number) => {
    const d = new Date(selected);
    d.setDate(selected.getDate() + weeks * 7);
    onSelect(d);
  };

  const renderWeek = (offset: number) => (
    <View style={styles.row}>
      {weekDays(offset).map((d, i) => {
        const key = dateKey(d);
        const isSelected = key === selectedKey;
        const isToday = key === todayKey;
        const textColor = isSelected ? '#fff' : isToday ? theme.primary : theme.text;

        return (
          <Pressable key={key} onPress={() => onSelect(d)} style={styles.day}>
            <Text style={[styles.letter, { color: dark ? '#8e8e93' : '#6e6e73' }]}>{DAY_LETTERS[i]}</Text>
            <View style={[styles.circle, isSelected && { backgroundColor: isToday ? theme.primary : theme.background }]}>
              <Text style={[styles.number, { color: isSelected && !isToday ? (dark ? '#000' : '#fff') : textColor }]}>
                {d.getDate()}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={styles.row}>
      <Arrow direction="left" color={theme.primary} onPress={() => carousel.current?.prev()} />

      <SwipeCarousel
        ref={carousel}
        pageKey={dateKey(monday)}
        renderPage={renderWeek}
        onChange={shiftWeek}
      />

      <Arrow direction="right" color={theme.primary} onPress={() => carousel.current?.next()} />
    </View>
  );
}

// Defined outside WeekStrip so it isn't recreated (and remounted) on every render
function Arrow({ direction, color, onPress }: { direction: 'left' | 'right'; color: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.arrow} hitSlop={8}>
      <Text style={[styles.arrowText, { color }]}>{direction === 'left' ? '‹' : '›'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrow: {
    paddingHorizontal: 4,
  },
  arrowText: {
    fontSize: 28,
    fontWeight: '300'
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  letter: {
    fontSize: 12,
    fontWeight: '600'
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  number: {
    fontSize: 17,
    fontWeight: '600'
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5
  },
});
