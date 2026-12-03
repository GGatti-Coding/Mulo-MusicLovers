// Owner: Guilherme Gatti (Home screen)
// Home screen: a greeting, your playlists and what is trending now.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AddToPlaylistModal from '@/components/add-to-playlist-modal';
import PageHeader from '@/components/page-header';
import PlaylistTile from '@/components/playlist-tile';
import SongRow from '@/components/song-row';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { getPlaylists } from '@/services/playlists';
import { getTrendingSongs } from '@/services/youtube';
import { Playlist, Song } from '@/types';

// Only the first few playlists fit on Home. "See all" goes to the Library.
const MAX_TILES = 4;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const { playSong } = usePlayer();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [trending, setTrending] = useState<Song[]>([]);
  const [isLoadingPlaylists, setIsLoadingPlaylists] = useState(true);
  const [isLoadingTrending, setIsLoadingTrending] = useState(true);
  const [playlistError, setPlaylistError] = useState('');
  const [trendingError, setTrendingError] = useState('');
  // The song whose "add to playlist" sheet is open (null when closed)
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);

  // Reload playlists each time Home comes into view, so new ones show up
  useFocusEffect(
    useCallback(() => {
      async function load() {
        setPlaylistError('');
        try {
          setPlaylists(await getPlaylists());
        } catch (err) {
          setPlaylistError(err instanceof Error ? err.message : 'Something went wrong');
        }
        setIsLoadingPlaylists(false);
      }
      load();
    }, [])
  );

  // Trending only loads once (the service keeps the answer)
  useEffect(() => {
    async function loadTrending() {
      try {
        setTrending(await getTrendingSongs());
      } catch (err) {
        setTrendingError(err instanceof Error ? err.message : 'Something went wrong');
      }
      setIsLoadingTrending(false);
    }
    loadTrending();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <PageHeader title={getGreeting()} subtitle="What do you want to listen to?" />

        {/* Your playlists */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your playlists</Text>
          <Pressable onPress={() => router.push('/library')} accessibilityLabel="See all playlists">
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {isLoadingPlaylists && <ActivityIndicator color={Colors.accent} />}
        {playlistError !== '' && <Text style={styles.error}>{playlistError}</Text>}
        {!isLoadingPlaylists && playlists.length === 0 && playlistError === '' && (
          <Text style={styles.note}>No playlists yet. Make one in your Library.</Text>
        )}

        <View style={styles.tileGrid}>
          {playlists.slice(0, MAX_TILES).map((playlist, index) => (
            <PlaylistTile
              key={playlist.id}
              playlist={playlist}
              colorIndex={index}
              onPress={() =>
                router.push({
                  pathname: '/library/[playlistId]',
                  params: { playlistId: playlist.id },
                })
              }
            />
          ))}
        </View>

        {/* Trending now */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trending now</Text>
        </View>

        {isLoadingTrending && <ActivityIndicator color={Colors.accent} />}
        {trendingError !== '' && <Text style={styles.error}>{trendingError}</Text>}

        {trending.map((song) => (
          <SongRow
            key={song.id}
            song={song}
            onPress={() => playSong(song, trending, 'Trending now')}
            onMorePress={() => setSongToAdd(song)}
          />
        ))}

        <View style={styles.bottomSpace} />
      </ScrollView>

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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: FontSize.heading,
    fontWeight: '600',
  },
  seeAll: {
    color: Colors.accent,
    fontSize: FontSize.small,
    fontWeight: '600',
    paddingVertical: Spacing.sm,
  },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  note: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  error: {
    color: Colors.text,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  bottomSpace: {
    height: Spacing.lg,
  },
});