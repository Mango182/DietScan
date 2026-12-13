// NeighborHealth brand palette
const tealBlue = '#055160';
const funBlue = '#1e64af';
const spindle = '#a7c2e7';
const red = '#E53935';

// Light theme mirrors the logo: soft grey canvas, white surfaces, Fun Blue brand
const light = {
  text: '#0f2a4a',
  background: '#f5f5f5',
  tint: funBlue,
  tabIconDefault: '#8fa6c6',
  tabIconSelected: funBlue,
  secondary: tealBlue,
  subtext: '#4a5f7a',
  placeholder: '#7f93ad',
  muted: spindle,
  card: '#ffffff',
  cardAlt: '#eaf1fb',
  modal: '#ffffff',
  sheet: '#ffffff',
  border: '#d3e0f2',
  input: '#eef3fa',
  iconColor: funBlue,
  primary: funBlue,
  danger: red,
};

export type ThemeColors = typeof light;

// Dark theme: navy-tinted blacks, Spindle highlights, Fun Blue actions
const dark: ThemeColors = {
  text: '#eaf1fb',
  background: '#0a111c',
  tint: spindle,
  tabIconDefault: '#5b6f8c',
  tabIconSelected: spindle,
  secondary: spindle,
  subtext: '#9fb0c8',
  placeholder: '#7286a3',
  muted: '#1f3a5f',
  card: '#121c2b',
  cardAlt: '#172539',
  modal: '#152132',
  sheet: '#152132',
  border: '#24354d',
  input: '#1a2840',
  iconColor: spindle,
  primary: funBlue,
  danger: red,
};

export default { light, dark };
