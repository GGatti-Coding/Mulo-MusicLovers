// Profile screen. Shows who is signed in and lets them sign out.
import { Button, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { usePlayer } from '@/context/player-context';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { stopPlayer } = usePlayer();
  const router = useRouter();

  function handleSignOut() {
    stopPlayer();
    signOut();
  }
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/'); // Fallback to home route
    }
  };

  return (
    <View style={styles.container}>
      <Pressable 
      onPress={handleBack} 
      style={styles.backbutton}>
        <Text style={styles.buttonText}>⬅ Go back</Text>
      </Pressable>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <Pressable style={styles.button} onPress={handleSignOut}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  backbutton: {
    backgroundColor: Colors.background,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.title,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  email: {
    color: Colors.textMuted,
    fontSize: FontSize.body,
    marginBottom: Spacing.lg,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.round,
    padding: Spacing.md,
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.onPrimary,
    fontSize: FontSize.body,
    fontWeight: 'bold',
  },
});