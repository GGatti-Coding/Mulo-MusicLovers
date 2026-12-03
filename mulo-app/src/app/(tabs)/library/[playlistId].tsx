// Playlist detail screen: the songs in one playlist, with play, remove or add to your own playlist.
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import AddToPlaylistModal from '@/components/add-to-playlist-modal';
import SongRow from '@/components/song-row';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { getPlaylist, getPlaylistSongs, removeSongFromPlaylist } from '@/services/playlists';
import { Song } from '@/types';

export default function PlaylistScreen() {
  const { playlistId } = useLocalSearchParams<{ playlistId: string }>();
  const router = useRouter();
  const { playSong } = usePlayer();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  // Songs can only be removed from your own playlists
  const [isMine, setIsMine] = useState(true);
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  // The song whose "add to playlist" sheet is open (null when closed)
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);

  // Reload each time the screen comes into view
  useFocusEffect(
    useCallback(() => {
      async function load() {
        setError('');
        try {
          const [playlist, playlistSongs] = await Promise.all([
            getPlaylist(playlistId),
            getPlaylistSongs(playlistId),
          ]);
          setName(playlist.name);
          setDescription(playlist.description ?? '');
          setIsMine(playlist.isMine);
          setSongs(playlistSongs);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Something went wrong');
        }
        setIsLoading(false);
      }
      load();
    }, [playlistId])
  );

  function handlePlayAll() {
    if (songs.length > 0) {
      playSong(songs[0], songs, name);
    }
  }

  function confirmRemove(song: Song) {
    Alert.alert('Remove song', `Remove ${song.title} from this playlist?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeSongFromPlaylist(playlistId, song.id);
            setSongs((current) => current.filter((item) => item.id !== song.id));
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.backButton} onPress={() => router.back()} accessibilityLabel="Back">
        <Feather name="arrow-left" size={24} color={Colors.text} />
      </Pressable>

      <Text style={styles.title}>{name}</Text>
      {description !== '' && <Text style={styles.description}>{description}</Text>}
      <Text style={styles.count}>
        {songs.length} {songs.length === 1 ? 'song' : 'songs'}
      </Text>

      <Pressable
        style={[styles.playButton, songs.length === 0 && styles.playButtonDisabled]}
        onPress={handlePlayAll}
        disabled={songs.length === 0}>
        <Feather name="play" size={20} color={Colors.onPrimary} />
        <Text style={styles.playButtonText}>Play</Text>
      </Pressable>

      {isLoading && <ActivityIndicator color={Colors.accent} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}
      {!isLoading && songs.length === 0 && error === '' && isMine && (
        <Text style={styles.note}>
          No songs yet. Use the three dots on a search result to add some.
        </Text>
      )}

      <FlatList
        data={songs}
        keyExtractor={(song) => song.id}
        renderItem={({ item }) => (
          <SongRow
            song={item}
            onPress={() => playSong(item, songs, name)}
            onMorePress={() => (isMine ? confirmRemove(item) : setSongToAdd(item))}
          />
        )}
      />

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
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.title,
    fontWeight: 'bold',
  },
  description: {
    color: Colors.textMuted,
    fontSize: FontSize.body,
    marginTop: Spacing.xs,
  },
  count: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    marginBottom: Spacing.md,
  },
  playButtonDisabled: {
    opacity: 0.4,
  },
  playButtonText: {
    color: Colors.onPrimary,
    fontSize: FontSize.body,
    fontWeight: 'bold',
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
});