// Stack for the Library tab: the playlist list, one playlist's songs, and New Playlist.
import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';

export default function LibraryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    />
  );
}