import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HabitProvider } from './src/HabitContext';
import CharacterScreen from './src/screens/CharacterScreen';
import HabitsScreen from './src/screens/HabitsScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TodayScreen from './src/screens/TodayScreen';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const Tab = createBottomTabNavigator();
const ONBOARDING_KEY = 'onboarded_v1';

const TAB_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Today:     'today-outline',
  Character: 'shield-outline',
  Progress:  'bar-chart-outline',
  Habits:    'list-outline',
  Settings:  'settings-outline',
};

export default function App() {
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then(v => setOnboarded(v === 'true'));
  }, []);

  if (onboarded === null) return null;

  function completeOnboarding() {
    AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setOnboarded(true);
  }

  return (
    <SafeAreaProvider>
      <HabitProvider>
        <StatusBar style="auto" />
        {!onboarded ? (
          <OnboardingScreen onDone={completeOnboarding} />
        ) : (
          <NavigationContainer>
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#6C63FF',
                tabBarInactiveTintColor: '#aaa',
                tabBarStyle: { borderTopColor: '#eee', paddingBottom: 4 },
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name={TAB_ICONS[route.name]} size={size} color={color} />
                ),
              })}
            >
              <Tab.Screen name="Today"     component={TodayScreen} />
              <Tab.Screen name="Character" component={CharacterScreen} />
              <Tab.Screen name="Progress"  component={ProgressScreen} />
              <Tab.Screen name="Habits"    component={HabitsScreen} />
              <Tab.Screen name="Settings"  component={SettingsScreen} />
            </Tab.Navigator>
          </NavigationContainer>
        )}
      </HabitProvider>
    </SafeAreaProvider>
  );
}
