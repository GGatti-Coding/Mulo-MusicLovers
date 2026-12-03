import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import OfflineBanner from '@/components/offline-banner';
import PlayerHost from '@/components/youtube-player';
import { STATUS_BAR_HEIGHT } from '@/constants/layout';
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
        <Stack.Screen name="now-playing" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="profile" />
        <Stack.Screen name="share-song" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}

// Root layout. The one YouTube player lives here so it is never rebuilt (ADR 2).
// Everything sits below the status bar. The player is pinned above the screens.
export default function RootLayout() {
  return (
    <ThemeProvider value={MuloTheme}>
      <AuthProvider>
        <PlayerProvider>
          <StatusBar style="light" />
          <View style={styles.root}>
            <PlayerHost />
            <OfflineBanner />
            <View style={styles.content}>
              <RootNavigator />
            </View>
          </View>
        </PlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: STATUS_BAR_HEIGHT,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
});