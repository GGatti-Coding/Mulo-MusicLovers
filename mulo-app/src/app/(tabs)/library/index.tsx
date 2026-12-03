// Owner: Simon Waites (Library screen)
// Library screen: your playlists, liked songs and the songs you have shared.
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import Chip from '@/components/chip';
import PageHeader from '@/components/page-header';
import SongRow from '@/components/song-row';
import { Colors, CoverColors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { deleteSharedSong, getMySharedPosts } from '@/services/community';
import { getLikedSongs, unlikeSong } from '@/services/liked-songs';
import { deletePlaylist, getPlaylists } from '@/services/playlists';
import { Playlist, SharedPost, Song } from '@/types';

const CHIPS = ['Playlists', 'Liked songs', 'Shared'];

export default function LibraryScreen() {
  const router = useRouter();
  const { playSong } = usePlayer();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [sharedPosts, setSharedPosts] = useState<SharedPost[]>([]);
  const [selectedChip, setSelectedChip] = useState('Playlists');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Reload each time the screen comes into view or the chip changes
  useFocusEffect(
    useCallback(() => {
      async function load() {
        setError('');
        try {
          if (selectedChip === 'Playlists') {
            setPlaylists(await getPlaylists());
          } else if (selectedChip === 'Liked songs') {
            setLikedSongs(await getLikedSongs());
          } else {
            setSharedPosts(await getMySharedPosts());
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Something went wrong');
        }
        setIsLoading(false);
      }
      load();
    }, [selectedChip])
  );

  function handleChipPress(chip: string) {
    if (chip === selectedChip) {
      return;
    }
    setIsLoading(true);
    setSelectedChip(chip);
  }

  function confirmDelete(playlist: Playlist) {
    Alert.alert('Delete playlist', `Delete ${playlist.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletePlaylist(playlist.id);
            setPlaylists((current) => current.filter((item) => item.id !== playlist.id));
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
          }
        },
      },
    ]);
  }

  function confirmUnlike(song: Song) {
    Alert.alert('Remove from Liked songs', `Remove ${song.title}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await unlikeSong(song.id);
            setLikedSongs((current) => current.filter((item) => item.id !== song.id));
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
          }
        },
      },
    ]);
  }

  function confirmDeleteShare(post: SharedPost) {
    Alert.alert('Remove from Community', `Take ${post.song.title} off Community?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSharedSong(post.id);
            setSharedPosts((current) => current.filter((item) => item.id !== post.id));
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
          }
        },
      },
    ]);
  }

  const sharedSongs = sharedPosts.map((post) => post.song);

  return (
    <View style={styles.container}>
      <PageHeader title="Your Library" />

      <View style={styles.chipRow}>
        {CHIPS.map((chip) => (
          <Chip
            key={chip}
            label={chip}
            selected={chip === selectedChip}
            onPress={() => handleChipPress(chip)}
          />
        ))}
      </View>

      {isLoading && <ActivityIndicator color={Colors.accent} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {selectedChip === 'Playlists' && (
        <>
          <Pressable
            style={styles.newButton}
            onPress={() => router.push('/library/new-playlist')}>
            <Text style={styles.newButtonText}>+ New playlist</Text>
          </Pressable>

          {!isLoading && playlists.length === 0 && error === '' && (
            <Text style={styles.note}>No playlists yet. Tap New playlist to make one.</Text>
          )}

          <FlatList
            data={playlists}
            keyExtractor={(playlist) => playlist.id}
            renderItem={({ item, index }) => (
              <View style={styles.row}>
                <Pressable
                  style={styles.link}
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
                  <View style={styles.text}>
                    <Text style={styles.title} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.meta}>
                      Playlist Â· {item.songCount} {item.songCount === 1 ? 'song' : 'songs'}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.moreButton}
                  onPress={() => confirmDelete(item)}
                  accessibilityLabel={`More options for ${item.name}`}>
                  <Feather name="more-horizontal" size={24} color={Colors.textMuted} />
                </Pressable>
              </View>
            )}
          />
        </>
      )}

      {selectedChip === 'Liked songs' && (
        <>
          {!isLoading && likedSongs.length === 0 && error === '' && (
            <Text style={styles.note}>No liked songs yet. Tap the heart on Now Playing.</Text>
          )}
          <FlatList
            data={likedSongs}
            keyExtractor={(song) => song.id}
            renderItem={({ item }) => (
              <SongRow
                song={item}
                onPress={() => playSong(item, likedSongs, 'Liked songs')}
                onMorePress={() => confirmUnlike(item)}
              />
            )}
          />
        </>
      )}

      {selectedChip === 'Shared' && (
        <>
          {!isLoading && sharedPosts.length === 0 && error === '' && (
            <Text style={styles.note}>You have not shared any songs yet.</Text>
          )}
          <FlatList
            data={sharedPosts}
            keyExtractor={(post) => post.id}
            renderItem={({ item }) => (
              <SongRow
                song={item.song}
                onPress={() => playSong(item.song, sharedSongs, 'Shared by you')}
                onMorePress={() => confirmDeleteShare(item)}
              />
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
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.md,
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
  newButton: {
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  newButtonText: {
    color: Colors.onPrimary,
    fontSize: FontSize.body,
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  link: {
    flex: 1,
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
  text: {
    flex: 1,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  meta: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  moreButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
