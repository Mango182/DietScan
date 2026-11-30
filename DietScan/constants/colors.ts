const blue = '#2563eb';
const red = '#E53935';

const light = {
  text: '#000',
  background: '#fff',
  tint: '#2f95dc',
  tabIconDefault: '#ccc',
  tabIconSelected: '#2f95dc',
  secondary: '#6e6e73',
  subtext: '#6b7280',
  placeholder: '#6b7280',
  muted: '#94a3b8',
  card: '#ebe8e8',
  cardAlt: '#ebe8e8',
  modal: '#ebe8e8',
  border: '#d1d5db',
  input: '#f1f5f9',
  iconColor: '#000',
  primary: blue,
  danger: red,
};

export type ThemeColors = typeof light;

const dark: ThemeColors = {
  text: '#fff',
  background: '#000',
  tint: '#fff',
  tabIconDefault: '#ccc',
  tabIconSelected: '#fff',
  secondary: '#8e8e93',
  subtext: '#94a3b8',
  placeholder: '#94a3b8',
  muted: '#475569',
  card: '#1e293b',
  cardAlt: '#1e293b',
  modal: '#1e293b',
  border: '#334155',
  input: '#1e293b',
  iconColor: '#fff',
  primary: blue,
  danger: red,
};

export default { light, dark };
