import { Pressable, Text, View, StyleSheet, TextInput } from 'react-native';
import { useState } from 'react';
import { BottomSheet, RNHostView } from '@expo/ui';
import { SymbolView } from 'expo-symbols';
import { Meal } from '@/types/meal';
import { useTheme } from '@/hooks/useTheme';
import icons from '@/constants/navIcons';


type Props = {
  dayKey: string;
  meal: Meal | null;
  onClose: () => void;
  /** Called with the food names when the confirm button is pressed */
  onSave: (items: string[]) => void;
};

// Convert a date key to a date string
const dateStringFromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const dateStr = date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  return dateStr;
};

// A food item in the list. `id` is a stable React key, so each row keeps its
// input when items above it are removed.
type Item = { id: number; name: string };
let nextItemId = 0;
const newItem = (name: string): Item => ({ id: nextItemId++, name });

/** Bottom sheet for editing a meal */
export default function EditMeal({ dayKey, meal, onClose, onSave }: Props) {
  const { theme } = useTheme();

  // Sheet Header
  const dateStr = dateStringFromKey(dayKey);
  const mealType = meal?.type;

  const [items, setItems] = useState(() => (meal?.items ?? []).map(newItem));
  
  // Text in the "Add a food item" box
  const [draft, setDraft] = useState('');

  // Reset form when a different meal is opened.
  const [prevMeal, setPrevMeal] = useState(meal);
  if (meal !== prevMeal) {
    setPrevMeal(meal);
    setItems((meal?.items ?? []).map(newItem));
    setDraft('');
  }

  // Add food item to the list
  const addItem = () => {
    const name = draft.trim();
    if (!name) return;
    setItems(prev => [...prev, newItem(name)]);
    setDraft('');
  };

  // Rename a food item in the list
  const renameItem = (id: number, name: string) =>
    setItems(prev => prev.map(item => (item.id === id ? { ...item, name } : item)));

  // Remove a food item from the list
  const removeItem = (id: number) => setItems(prev => prev.filter(item => item.id !== id));

  // Leaving an item you've cleared out removes it
  const removeIfEmpty = (id: number) =>
    setItems(prev => prev.filter(item => item.id !== id || item.name.trim() !== ''));


  return (
    <BottomSheet
      isPresented={meal !== null}
      onDismiss={onClose}
      snapPoints={['half', 'full']}
      containerColor={theme.modal}
    >
      <RNHostView>
        <View style={styles.container}>
          {/* Title */}
          <Text style={[styles.title, { color: theme.text }]}>
            {mealType} &mdash; {dateStr}
          </Text>

          {/* Editing Form */}
          <View style={styles.form}>
            <Text style={[styles.text, { color: theme.text }]}>Food Items:</Text>

            {/* List of food items */}
            {items.map(item => (
              <View key={item.id} style={[styles.row, { borderBottomColor: theme.border }]}>
                <Text style={[styles.bullet, { color: theme.text }]}>•</Text>
                <TextInput
                  style={[styles.itemInput, { color: theme.text }]}
                  value={item.name}
                  onChangeText={name => renameItem(item.id, name)}
                  onEndEditing={() => removeIfEmpty(item.id)}
                />
                {/* Remove button */}
                <Pressable onPress={() => removeItem(item.id)} style={styles.remove}>
                  <SymbolView name={icons.close} size={16} tintColor={theme.subtext} />
                </Pressable>
              </View>
            ))}

            {/* Add box: Enter adds the item and keeps the keyboard open for the next one */}
            <TextInput
              style={[styles.addInput, { color: theme.text, backgroundColor: theme.input }]}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={addItem}
              submitBehavior="submit"
              returnKeyType="done"
              placeholder="Add a food item…"
              placeholderTextColor={theme.placeholder}
            />
          </View>

          {/* Confirm button */}
          <Pressable
            onPress={() => {
              // Include text still in the add box, so it isn't silently dropped
              const names = [...items.map(item => item.name), draft].map(n => n.trim()).filter(Boolean);
              onSave(names);
            }}
            style={({ pressed }) => [styles.confirmButton, { backgroundColor: theme.primary }, { opacity: pressed ? 0.7 : 1 }]}
          >
            <SymbolView name={icons.check} size={24} tintColor="#fff" />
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
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bullet: {
    fontSize: 17,
    marginRight: 8,
  },
  itemInput: {
    flex: 1,
    fontSize: 17,
    paddingVertical: 8,
  },
  remove: {
    padding: 4,
  },
  addInput: {
    marginTop: 8,
    fontSize: 17,
    borderRadius: 8,
    padding: 10,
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
