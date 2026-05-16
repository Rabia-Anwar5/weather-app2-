import { Stack } from 'expo-router';
import React from 'react';
import { LocationProvider } from '../constants/LocationContext'; // Import here
import { ThemeProvider } from '../constants/ThemeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LocationProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </LocationProvider>
    </ThemeProvider>
  );
}