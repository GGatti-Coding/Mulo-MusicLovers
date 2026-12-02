// Playlist detail screen. Placeholder until the real screen is built.
// Owner: Simon Waites (Library)
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Spacing } from '@/constants/theme';

export default function PlaylistScreen() {
  const { playlistId } = useLocalSearchParams<{ playlistId: string }>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Playlist</Text>
      <Text style={styles.id}>{playlistId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.heading,
  },
  id: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
    marginTop: Spacing.sm,
  },
});