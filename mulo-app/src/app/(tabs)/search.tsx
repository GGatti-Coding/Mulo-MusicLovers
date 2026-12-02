// Search screen: header, search field, filter chips and results. Only the Songs chip is wired up so far.
import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import Chip from '@/components/chip';
import PageHeader from '@/components/page-header';
import SongRow from '@/components/song-row';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { searchSongs } from '@/services/youtube';
import { Song } from '@/types';

const CHIPS = ['Songs', 'Artists', 'Playlists'];

export default function SearchScreen() {
  const { currentSong, playSong } = usePlayer();
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedChip, setSelectedChip] = useState('Songs');
  const [isFocused, setIsFocused] = useState(false);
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

  function handleClear() {
    setQuery('');
    setSongs([]);
    setError('');
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Search" />

      <View style={[styles.searchField, isFocused && styles.searchFieldFocused]}>
        <Feather name="search" size={20} color={Colors.textMuted} />
        <TextInput
          style={styles.input}
          placeholder="Search songs, artists, playlists"
          placeholderTextColor={Colors.textMuted}
          returnKeyType="search"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {query !== '' && (
          <Pressable style={styles.clearButton} onPress={handleClear} accessibilityLabel="Clear search">
            <Feather name="x" size={24} color={Colors.textMuted} />
          </Pressable>
        )}
      </View>

      <View style={styles.chipRow}>
        {CHIPS.map((chip) => (
          <Chip
            key={chip}
            label={chip}
            selected={chip === selectedChip}
            onPress={() => setSelectedChip(chip)}
          />
        ))}
      </View>

      {selectedChip !== 'Songs' && (
        <Text style={styles.note}>{selectedChip} search is not built yet.</Text>
      )}

      {selectedChip === 'Songs' && (
        <>
          {isLoading && <ActivityIndicator color={Colors.accent} />}
          {error !== '' && <Text style={styles.error}>{error}</Text>}
          {songs.length > 0 && <Text style={styles.resultsLabel}>Top results</Text>}

          <FlatList
            data={songs}
            keyExtractor={(song) => song.id}
            // Extra room at the bottom so the player never covers the last songs
            contentContainerStyle={{ paddingBottom: currentSong ? 380 : Spacing.xl }}
            renderItem={({ item }) => (
              <SongRow song={item} onPress={() => playSong(item, songs)} />
            )}
          />
        </>
      )}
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
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    marginBottom: Spacing.md,
    paddingLeft: Spacing.md,
    paddingRight: 6,
    backgroundColor: Colors.surfaceRaised,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
  },
  searchFieldFocused: {
    borderColor: Colors.accent,
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.body,
    paddingVertical: 0,
  },
  clearButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  note: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
  },
  error: {
    color: Colors.text,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  resultsLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
    marginBottom: Spacing.xs,
  },
});