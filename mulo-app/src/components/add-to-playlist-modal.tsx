// A bottom sheet that lets you pick a playlist to add a song to.
// Show it by rendering it only while a song is chosen, for example:
//   {songToAdd && <AddToPlaylistModal song={songToAdd} onClose={() => setSongToAdd(null)} />}
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  ToastAndroid,
  View,
} from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { addSongToPlaylist, getPlaylists } from '@/services/playlists';
import { Playlist, Song } from '@/types';

type AddToPlaylistModalProps = {
  song: Song;
  onClose: () => void;
};

export default function AddToPlaylistModal({ song, onClose }: AddToPlaylistModalProps) {
  // null means the playlists are still loading
  const [playlists, setPlaylists] = useState<Playlist[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getPlaylists()
      .then(setPlaylists)
      .catch((err) => setError(err instanceof Error ? err.message : 'Something went wrong'));
  }, []);

  async function handlePick(playlist: Playlist) {
    try {
      await addSongToPlaylist(playlist.id, song);
      ToastAndroid.show(`Added to ${playlist.name}`, ToastAndroid.SHORT);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
    onClose();
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {/* Tapping the dark area closes the sheet */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <Text style={styles.title}>Add to playlist</Text>
          <Text style={styles.songName} numberOfLines={1}>
            {song.title}
          </Text>

          {playlists === null && error === '' && <ActivityIndicator color={Colors.accent} />}
          {error !== '' && <Text style={styles.message}>{error}</Text>}
          {playlists !== null && playlists.length === 0 && (
            <Text style={styles.message}>
              You have no playlists yet. Create one in the Library first.
            </Text>
          )}

          <FlatList
            data={playlists ?? []}
            keyExtractor={(playlist) => playlist.id}
            renderItem={({ item }) => (
              <Pressable style={styles.row} onPress={() => handlePick(item)}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.rowMeta}>
                  {item.songCount} {item.songCount === 1 ? 'song' : 'songs'}
                </Text>
              </Pressable>
            )}
          />

          <Pressable style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  sheet: {
    maxHeight: '60%',
    padding: Spacing.md,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.heading,
    fontWeight: 'bold',
  },
  songName: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  message: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    borderBottomColor: Colors.border,
    borderBottomWidth: 1,
  },
  rowName: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
    marginRight: Spacing.md,
  },
  rowMeta: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  cancelButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  cancelText: {
    color: Colors.accent,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
});