import { View, Text, Image } from 'react-native';
import { useLocalSearchParams, useRoute } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScanMode } from '@/types/scan';


export default function Review() {
  const { imageUri, mode } = useLocalSearchParams<{ imageUri: string; mode: ScanMode }>();
  
  // If no image URI is provided, display a message and exit early.
  if (!imageUri) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <Text>No scan to review.</Text>
      </SafeAreaView>
    );
  }

  // Render the image if an image URI is provided.
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <Image
          source={{ uri: imageUri }}
          resizeMode="contain"
          style={{ flex: 1 }}
        />

        {/* Menu scans become meals on Home; count scans become numbers in History. */}
        <Text>{mode === 'count' ? 'Meal count' : 'Monthly menu'}</Text>
        <Text>{imageUri}</Text>
      </View>
    </SafeAreaView>
  );
}