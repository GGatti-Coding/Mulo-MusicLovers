// Search screen. Basic version to test the YouTube service. Styled properly later.
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import PageHeader from '@/components/page-header';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { searchSongs } from '@/services/youtube';
import { Song } from '@/types';

export default function SearchScreen() {
  const { playSong } = usePlayer();
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch() {
    if (query.trim() === '') {
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const results = await searchSongs(query.trim());
      setSongs(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setIsLoading(false);
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Search" />

      <TextInput
        style={styles.input}
        placeholder="Search for songs"
        placeholderTextColor={Colors.textMuted}
        returnKeyType="search"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSearch}
      />

      {isLoading && <ActivityIndicator color={Colors.accent} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={songs}
        keyExtractor={(song) => song.id}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => playSong(item, songs)}>
            <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnail} />
            <View style={styles.rowText}>
              <Text style={styles.songTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.channel} numberOfLines={1}>
                {item.channel}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Spacing.xl * 2,
    paddingHorizontal: Spacing.md,
  },
  input: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.round,
    color: Colors.text,
    fontSize: FontSize.body,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  error: {
    color: Colors.text,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceRaised,
  },
  rowText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  songTitle: {
    color: Colors.text,
    fontSize: FontSize.body,
  },
  channel: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
  },
});