import { Pressable, StyleSheet, Text } from 'react-native';
import { SymbolView, SymbolViewProps } from 'expo-symbols';
import { TabTriggerSlotProps } from 'expo-router/ui';
import { useTheme } from "@/constants/useTheme";
import icons, { TabIcon } from "@/constants/navIcons";


const H = 64;

// `ref` is dropped from the slot props: its type targets TabTrigger's child, not Pressable.
type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & {
  icon: TabIcon;
  label: string;
};

function TabButton({icon, label, isFocused, ...props }: TabButtonProps) {
  const { theme } = useTheme();
  const color = isFocused ? theme.primary : theme.text;

  return (
    <Pressable {...props} style={[styles.tab, isFocused && styles.tabActive]}>
      <SymbolView name={icons[icon]} size={24} tintColor={color} />
      {label && <Text style={[styles.label, { color }]}>{label}</Text>}
    </Pressable>
  );
}

export default TabButton;

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: H / 2,
    gap: 2
  },
  tabActive: {
    backgroundColor: 'rgba(120,120,128,0.2)'
  },
  label: {
    fontSize: 12,
    fontWeight: '600'
  },
});