import { useState } from 'react';
import { View, StyleSheet } from "react-native"


export default function HistoryCalender() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  return (
    <View style={styles.container}>
      <input
        type="date"
        value={selectedDate.toISOString().split('T')[0]}
        onChange={e => setSelectedDate(new Date(e.target.value))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
});