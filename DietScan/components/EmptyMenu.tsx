import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/constants/useTheme';


/** Displays a message when no meals are available for the day. */
export default function EmptyMenu() {
  const { theme } = useTheme();

  return (
    <View style={styles.empty}>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>No meals for this day</Text>
      <Text style={[styles.emptyText, { color: theme.secondary }]}>
        Tap the camera to scan a meal sheet.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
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