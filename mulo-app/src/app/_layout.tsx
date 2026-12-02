import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/auth-context';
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

// Signed-in users see the app. Signed-out users only see the sign-in screen.
function RootNavigator() {
  const { user, isLoading } = useAuth();

  // Wait until we know if there is a saved login
  if (isLoading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="now-playing" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="share-song" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}

// Root layout. The shared state and the YouTube player will be added here (ADR 2).
export default function RootLayout() {
  return (
    <ThemeProvider value={MuloTheme}>
      <AuthProvider>
        <PlayerProvider>
          <StatusBar style="light" />
          <RootNavigator />
          {/* The YouTube player goes here later (Ahmed), so it never unmounts */}
        </PlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}