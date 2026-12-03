// Community screen: songs people have shared, with a button to share your own.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import AddToPlaylistModal from '@/components/add-to-playlist-modal';
import PageHeader from '@/components/page-header';
import PostCard from '@/components/post-card';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { getSharedSongs, setLiked } from '@/services/community';
import { SharedPost, Song } from '@/types';

export default function CommunityScreen() {
  const router = useRouter();
  const { playSong } = usePlayer();
  const [posts, setPosts] = useState<SharedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  // The song whose "add to playlist" sheet is open (null when closed)
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);

  async function loadPosts() {
    setError('');
    try {
      setPosts(await getSharedSongs());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setIsLoading(false);
  }

  // Reload each time the screen comes into view, for example after sharing a song
  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, [])
  );

  async function handleRefresh() {
    setIsRefreshing(true);
    await loadPosts();
    setIsRefreshing(false);
  }

  // Change one post's like on screen straight away
  function showLike(postId: string, liked: boolean) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? { ...post, likedByMe: liked, likeCount: post.likeCount + (liked ? 1 : -1) }
          : post
      )
    );
  }

  async function handleLike(post: SharedPost) {
    const liked = !post.likedByMe;
    showLike(post.id, liked);
    try {
      await setLiked(post.id, liked);
    } catch (err) {
      // Put it back if it didn't save
      showLike(post.id, !liked);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  // The songs in the feed become the play queue (each song once)
  const queue = posts
    .map((post) => post.song)
    .filter((song, index, all) => all.findIndex((other) => other.id === song.id) === index);

  return (
    <View style={styles.container}>
      <PageHeader title="Community" subtitle="See what people are sharing." />

      <Pressable style={styles.shareButton} onPress={() => router.push('/share-song')}>
        <Text style={styles.shareButtonText}>Share a song</Text>
      </Pressable>

      {isLoading && <ActivityIndicator color={Colors.accent} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}
      {!isLoading && posts.length === 0 && error === '' && (
        <Text style={styles.note}>Nothing shared yet. Be the first!</Text>
      )}

      <FlatList
        data={posts}
        keyExtractor={(post) => post.id}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPlay={() => playSong(item.song, queue, 'Community')}
            onMorePress={() => setSongToAdd(item.song)}
            onLikePress={() => handleLike(item)}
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
  shareButton: {
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  shareButtonText: {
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