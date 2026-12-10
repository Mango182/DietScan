import { Pressable, Text, View, StyleSheet } from 'react-native';
import { BottomSheet, RNHostView } from '@expo/ui';
import { SymbolView } from 'expo-symbols';
import { Meal } from '@/types/meal';
import { useTheme } from '@/hooks/useTheme';


type Props = {
  dayKey: string;
  meal: Meal | null;
  onClose: () => void;
};

const dateFromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Bottom sheet for editing a meal */
export default function EditMeal({ dayKey, meal, onClose }: Props) {
  const { theme } = useTheme();
  return (
    <BottomSheet isPresented={meal !== null} onDismiss={onClose} snapPoints={['half', 'full']}>
      <RNHostView>
        <View style={styles.container}>
          {/* Title */}
          <Text style={[styles.title, { color: theme.text }]}>{dateFromKey(dayKey).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric' })}  {meal?.type}</Text>
          
          <Text style={[styles.text, { color: theme.text }]}>Edit {meal?.type}</Text>

          {/* Editing Form */}
          <View style={styles.form}>
            {/* Add your form fields here */}
          </View>

          {/* Confirm button */}
          <Pressable
            onPress={() => alert('Confirmed!')}
            style={({ pressed }) => [styles.confirmButton, { backgroundColor: theme.primary }, { opacity: pressed ? 0.7 : 1 }]}
          >
            <SymbolView name={{ ios: 'checkmark', android: 'check' }} size={24} tintColor="#fff" />
          </Pressable>
        </View>
      </RNHostView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  text: {
    fontSize: 17,
  },
  title: {
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 16,
  },
  form: {
    marginVertical: 16,
  },
  confirmButton: {
    marginTop: 'auto',
    alignSelf: 'flex-end',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
