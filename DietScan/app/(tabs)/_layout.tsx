import { Tabs, TabList, TabTrigger, TabSlot, TabTriggerSlotProps } from 'expo-router/ui';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { SymbolView, SymbolViewProps } from 'expo-symbols';
import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScanMode } from '@/types/scan';
import DocumentScanner, {
  ScanDocumentResponseStatus,
} from 'react-native-document-scanner-plugin';
import { useTheme } from "@/constants/useTheme"
import TabButton from '@/components/TabButton';
import icons from '@/constants/navIcons';

const H = 64;

export default function TabLayout() {
  // insets for safe area handling
  const insets = useSafeAreaInsets();

  // theme for styling
  const { theme } = useTheme();

  // check if liquid glass effect is available
  const hasGlass = isLiquidGlassAvailable();

  // fallback is elevated buttons
  const fallbackBg = !hasGlass && {
    backgroundColor: theme.card,
    elevation: 4
  };


  // Scan mode based on the tab 
  const pathname = usePathname();
  const mode: ScanMode = pathname.startsWith('/history') ? 'count' : 'menu';

  return (
    <Tabs>
      {/* List of tabs */}
      <TabList style={{ display: 'none' }}>
        <TabTrigger name="index" href="/" />
        <TabTrigger name="history" href="/history" />
        <TabTrigger name="settings" href="/settings" />
      </TabList>

      {/* Current tab */}
      <TabSlot />

      {/* Navbar */}
      <View pointerEvents="box-none" style={[styles.row, { bottom: insets.bottom }]}>
        {/* Tab buttons */}
        <GlassView style={[styles.pill, fallbackBg]} isInteractive>
          <View style={styles.list}>
            <TabTrigger name="index" asChild >
              <TabButton icon="home" label="Home" />
            </TabTrigger>
            <TabTrigger name="history" asChild >
              <TabButton icon="history" label="History" />
            </TabTrigger>
            <TabTrigger name="settings" asChild >
              <TabButton icon="settings" label="Settings" />
            </TabTrigger>
          </View>
        </GlassView>

        {/* Camera button */}
        <GlassView style={[styles.circle, fallbackBg]} isInteractive>
          <Pressable style={styles.center} onPress={() => scanDocument(mode)}>
            <SymbolView name={icons.camera} size={28} tintColor={theme.text} />
          </Pressable>
        </GlassView>
      </View>
    </Tabs>
  );
}


/** Scan a document and navigate to the review screen. */
const scanDocument = async (mode: ScanMode) => {
  try {
    const { scannedImages, status } = await DocumentScanner.scanDocument();

    if (status === ScanDocumentResponseStatus.Success && scannedImages?.length) {
      router.push({ pathname: '/review', params: { imageUri: scannedImages[0], mode } });
    }
  } catch {
    Alert.alert('Scan failed', 'Could not scan the document. Please try again.');
  }
};

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  pill: {
    flex: 1,
    height: H,
    borderRadius: H / 2,
    overflow: 'hidden'
  },
  list: {
    flex: 1,
    flexDirection: 'row',
    padding: 4
  },
  circle: {
    width: H,
    height: H,
    borderRadius: H / 2,
    overflow: 'hidden'
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
});