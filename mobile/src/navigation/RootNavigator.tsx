// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthScreen from '../screens/AuthScreen';
import CardDetailScreen from '../screens/CardDetailScreen';
import FlashcardsScreen from '../screens/FlashcardsScreen';
import HomeScreen from '../screens/HomeScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ResultScreen from '../screens/ResultScreen';
import ReviewCompleteScreen from '../screens/ReviewCompleteScreen';
import ReviewScreen from '../screens/ReviewScreen';
import SavedScreen from '../screens/SavedScreen';
import ScanScreen from '../screens/ScanScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { colors } from '../theme';
import { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const Empty = () => null;

/** Nút Quét nổi bật ở giữa thanh tab: mở màn hình camera ở mọi nơi trong app. */
function ScanTabButton() {
  const navigation = useNavigation();
  return (
    <View style={styles.scanWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quét vật thể"
        onPress={() => navigation.navigate('Scan')}
        style={({ pressed }) => [styles.scanBtn, pressed && { transform: [{ scale: 0.95 }] }]}
      >
        <Ionicons name="scan" size={28} color="#fff" />
      </Pressable>
    </View>
  );
}

function Tabs() {
  // Android 15+ vẽ tràn viền: phải cộng phần thanh điều hướng hệ thống (3 nút / thanh cử chỉ) vào thanh tab,
  // nếu không các nút hệ thống sẽ đè lên nhãn tab.
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { height: 62 + insets.bottom, paddingTop: 6, paddingBottom: insets.bottom + 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, focused, size }) => {
          const icons: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
            Home: ['home', 'home-outline'],
            Flashcards: ['albums', 'albums-outline'],
            Progress: ['stats-chart', 'stats-chart-outline'],
            Settings: ['settings', 'settings-outline'],
          };
          const pair = icons[route.name];
          return pair ? <Ionicons name={focused ? pair[0] : pair[1]} size={size} color={color} /> : null;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Trang chủ' }} />
      <Tab.Screen name="Flashcards" component={FlashcardsScreen} options={{ title: 'Flashcard' }} />
      <Tab.Screen
        name="ScanTab"
        component={Empty}
        options={{ title: '', tabBarButton: () => <ScanTabButton /> }}
      />
      <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: 'Tiến độ' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Cài đặt' }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator({ onboarded }: { onboarded: boolean }) {
  return (
    <Stack.Navigator initialRouteName={onboarded ? 'Tabs' : 'Onboarding'} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Auth" component={AuthScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Scan" component={ScanScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="Result" component={ResultScreen} />
      <Stack.Screen name="Saved" component={SavedScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="CardDetail" component={CardDetailScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="ReviewComplete" component={ReviewCompleteScreen} options={{ animation: 'fade' }} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  scanWrap: { flex: 1, alignItems: 'center' },
  scanBtn: {
    width: 60, height: 60, borderRadius: 30, marginTop: -22, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', elevation: 6,
    shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
  },
});
