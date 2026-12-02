import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { AuthProvider } from '@/context/auth-context';
import { PlayerProvider } from '@/context/player-context';

// Navigation theme built from the Mulo colours.
const MuloTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.border,
  },
};

// Root layout. The shared state and the YouTube player will be added here (ADR 2).
export default function RootLayout() {
  return (
    <ThemeProvider value={MuloTheme}>
      <AuthProvider>
        <PlayerProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
            }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="now-playing" />
          </Stack>
          {/* The YouTube player goes here later (Ahmed), so it never unmounts */}
        </PlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}