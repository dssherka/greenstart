import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';

// The default bar (49px) only leaves 10px for labels; 60px fits 12px text under the icon.
const TAB_BAR_HEIGHT = 60;

type IconName = ComponentProps<typeof Ionicons>['name'];
type IconColor = ComponentProps<typeof Ionicons>['color'];

function tabIcon(outline: IconName, filled: IconName) {
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    // The tab bar's color type also allows null and numbers, which the icon does not accept.
    const iconColor: IconColor = color == null || typeof color === 'number' ? undefined : color;
    return <Ionicons name={focused ? filled : outline} size={26} color={iconColor} />;
  }
  return TabIcon;
}

// Bottom tabs from the final Figma design: Home, Search, Diagnose, Garden.
export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Brand.primaryDark,
        tabBarInactiveTintColor: Brand.textSecondary,
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16 },
        // Add the bottom inset back, since a fixed height replaces the default home-indicator padding.
        tabBarStyle: { height: TAB_BAR_HEIGHT + insets.bottom },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home-outline', 'home') }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: tabIcon('search-outline', 'search') }} />
      <Tabs.Screen name="diagnose" options={{ title: 'Diagnose', tabBarIcon: tabIcon('medkit-outline', 'medkit') }} />
      <Tabs.Screen name="garden" options={{ title: 'Garden', tabBarIcon: tabIcon('leaf-outline', 'leaf') }} />
    </Tabs>
  );
}
