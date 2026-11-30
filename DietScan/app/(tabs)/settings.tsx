import { View, Text } from 'react-native';
import { useTheme } from '@/constants/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

function Settings() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container,{ paddingTop: insets.top, backgroundColor: theme.background }]}>
      <Text style={{ fontSize: 20, fontWeight: '600', color: theme.text }}>Settings</Text>
    </View>
  );
}   

export default Settings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
});