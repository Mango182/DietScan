import { SymbolViewProps } from 'expo-symbols';

const icons = {
  home: { ios: 'house.fill', android: 'home' },
  history: { ios: 'clock', android: 'history' },
  settings: { ios: 'gearshape.fill', android: 'settings' },
  camera: { ios: 'camera.fill', android: 'scan' },
  check: { ios: 'checkmark', android: 'check' },
  close: { ios: 'xmark', android: 'close' },
} satisfies Record<string, SymbolViewProps['name']>;

export type TabIcon = keyof typeof icons;

export default icons;