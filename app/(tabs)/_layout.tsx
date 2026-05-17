import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { useAppLocation } from '../../constants/LocationContext';
import { useTheme } from '../../constants/ThemeContext';

export default function TabsLayout() {
  const { theme } = useTheme();
  const { t } = useAppLocation();

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: theme.surface,
        borderTopColor: theme.border,
        height: 60,
        paddingBottom: 8,
      },
      tabBarActiveTintColor: theme.tabIconSelected,
      tabBarInactiveTintColor: theme.tabIconDefault,
    }}>
      <Tabs.Screen 
        name="index" 
        options={{
          title: t('Home'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home" size={24} color={color} />,
        }} 
      />
      <Tabs.Screen 
        name="prayer" 
        options={{
          title: t('Prayer'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="calendar-clock" size={24} color={color} />,
        }} 
      />
      <Tabs.Screen 
        name="explore" 
        options={{
          title: t('Location'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="map-marker" size={24} color={color} />,
        }} 
      />
      <Tabs.Screen 
        name="settings" 
        options={{
          title: t('Settings'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="cog" size={24} color={color} />,
        }} 
      />
    </Tabs>
  );
}