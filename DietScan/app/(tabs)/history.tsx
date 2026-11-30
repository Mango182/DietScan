import { View, Text, StyleSheet } from "react-native"
import HistoryCard from "@/components/HistoryCard"
import HistoryCalender from "@/components/HistoryCalender/HistoryCalender"
import { useTheme } from "@/constants/useTheme"
import { useSafeAreaInsets } from "react-native-safe-area-context"


export default function history() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      {/* History Heading */}
      <Text style={[styles.text, { color: theme.text }]}>
        History
      </Text>
      
      {/* Calendar Date Picker */}
      <HistoryCalender />
      
      {/* History Card */}
      <HistoryCard />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});