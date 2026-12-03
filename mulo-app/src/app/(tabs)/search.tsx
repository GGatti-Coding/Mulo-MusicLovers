// Search screen: header, search field, filter chips and results for songs, artists and playlists.
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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

import AddToPlaylistModal from '@/components/add-to-playlist-modal';
import Chip from '@/components/chip';
import PageHeader from '@/components/page-header';
import SongRow from '@/components/song-row';
import { Colors, CoverColors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { PlaylistSearchResult, searchPlaylists } from '@/services/playlists';
import { Artist, getArtistSongs, searchArtists, searchSongs } from '@/services/youtube';
import { Song } from '@/types';

const CHIPS = ['Songs', 'Artists', 'Playlists'];

export default function SearchScreen() {
  const router = useRouter();
  const { playSong } = usePlayer();
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [playlists, setPlaylists] = useState<PlaylistSearchResult[]>([]);
  // The artist whose songs are showing, and those songs
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [artistSongs, setArtistSongs] = useState<Song[]>([]);
  const [selectedChip, setSelectedChip] = useState('Songs');
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  // The song whose "add to playlist" sheet is open (null when closed)
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);

  // Searches for whichever chip is selected
  async function handleSearch() {
    if (query.trim() === '') {
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      if (selectedChip === 'Songs') {
        setSongs(await searchSongs(query.trim()));
      } else if (selectedChip === 'Artists') {
        setSelectedArtist(null);
        setArtists(await searchArtists(query.trim()));
      } else {
        setPlaylists(await searchPlaylists(query.trim()));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setIsLoading(false);
  }

  async function handleSelectArtist(artist: Artist) {
    setSelectedArtist(artist);
    setArtistSongs([]);
    setError('');
    setIsLoading(true);
    try {
      setArtistSongs(await getArtistSongs(artist.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setIsLoading(false);
  }

  function handleClear() {
    setQuery('');
    setSongs([]);
    setArtists([]);
    setPlaylists([]);
    setSelectedArtist(null);
    setArtistSongs([]);
    setError('');
  }

  function renderSongList(list: Song[], queueName: string) {
    return (
      <FlatList
        data={list}
        keyExtractor={(song) => song.id}
        renderItem={({ item }) => (
          <SongRow
            song={item}
            onPress={() => playSong(item, list, queueName)}
            onMorePress={() => setSongToAdd(item)}
          />
        )}
      />
    );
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

      {isLoading && <ActivityIndicator color={Colors.accent} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {selectedChip === 'Songs' && (
        <>
          {songs.length > 0 && <Text style={styles.resultsLabel}>Top results</Text>}
          {renderSongList(songs, 'Search results')}
        </>
      )}

      {selectedChip === 'Artists' && !selectedArtist && (
        <>
          {artists.length === 0 && !isLoading && error === '' && (
            <Text style={styles.note}>Type an artist name and press search.</Text>
          )}
          <FlatList
            data={artists}
            keyExtractor={(artist) => artist.id}
            renderItem={({ item }) => (
              <Pressable style={styles.artistRow} onPress={() => handleSelectArtist(item)}>
                <Image source={{ uri: item.thumbnailUrl }} style={styles.artistImage} />
                <Text style={styles.artistName} numberOfLines={1}>
                  {item.name}
                </Text>
              </Pressable>
            )}
          />
        </>
      )}

      {selectedChip === 'Artists' && selectedArtist && (
        <>
          <Pressable
            style={styles.artistHeader}
            onPress={() => setSelectedArtist(null)}
            accessibilityLabel="Back to artists">
            <Feather name="arrow-left" size={22} color={Colors.text} />
            <Text style={styles.artistHeaderText} numberOfLines={1}>
              {selectedArtist.name}
            </Text>
          </Pressable>
          {!isLoading && artistSongs.length === 0 && error === '' && (
            <Text style={styles.note}>No songs found for this artist.</Text>
          )}
          {renderSongList(artistSongs, selectedArtist.name)}
        </>
      )}

      {selectedChip === 'Playlists' && (
        <>
          {playlists.length === 0 && !isLoading && error === '' && (
            <Text style={styles.note}>
              Type a playlist name and press search. Only playlists set to Everyone show up.
            </Text>
          )}
          <FlatList
            data={playlists}
            keyExtractor={(playlist) => playlist.id}
            renderItem={({ item, index }) => (
              <Pressable
                style={styles.playlistRow}
                onPress={() =>
                  router.push({
                    pathname: '/library/[playlistId]',
                    params: { playlistId: item.id },
                  })
                }>
                <View
                  style={[styles.cover, { backgroundColor: CoverColors[index % CoverColors.length] }]}>
                  <Feather name="music" size={22} color="#ffffff" />
                </View>
                <View style={styles.playlistText}>
                  <Text style={styles.artistName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.playlistMeta} numberOfLines={1}>
                    Playlist · {item.songCount} {item.songCount === 1 ? 'song' : 'songs'} · by{' '}
                    {item.ownerName}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        </>
      )}

      {songToAdd && (
        <AddToPlaylistModal song={songToAdd} onClose={() => setSongToAdd(null)} />
      )}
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
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 64,
  },
  artistImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surfaceRaised,
  },
  artistName: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  artistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 44,
    marginBottom: Spacing.sm,
  },
  artistHeaderText: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.heading,
    fontWeight: '600',
  },
  playlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 64,
  },
  cover: {
    width: 52,
    height: 52,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistText: {
    flex: 1,
  },
  playlistMeta: {
    color: Colors.textMuted,
    fontSize: 14,
  },
});