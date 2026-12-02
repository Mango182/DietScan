import { useColorScheme } from 'react-native';
import Colors from '@/constants/colors';

export function useTheme() {
  const colorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  return {
    theme: Colors[colorScheme],
    isDark: colorScheme === 'dark',
    colorScheme,
  };
}
