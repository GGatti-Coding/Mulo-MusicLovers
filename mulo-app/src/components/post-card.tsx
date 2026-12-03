// One post in the Community feed: who shared it, their message, the song and a like button.
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import SongRow from '@/components/song-row';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { SharedPost } from '@/types';

// Avatars pick one of these colours based on the username
const AVATAR_COLORS = ['#2563eb', '#db2777', '#059669', '#ea580c', '#8b5cf6'];

function getAvatarColor(username: string) {
  let total = 0;
  for (const letter of username) {
    total += letter.charCodeAt(0);
  }
  return AVATAR_COLORS[total % AVATAR_COLORS.length];
}

// "5m", "2h" or "3d"
function timeAgo(dateString: string) {
  const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
  if (minutes < 1) {
    return 'now';
  }
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h`;
  }
  return `${Math.floor(hours / 24)}d`;
}

type PostCardProps = {
  post: SharedPost;
  onPlay: () => void;
  onMorePress: () => void;
  onLikePress: () => void;
};

export default function PostCard({ post, onPlay, onMorePress, onLikePress }: PostCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.author}>
        <View style={[styles.avatar, { backgroundColor: getAvatarColor(post.username) }]}>
          <Text style={styles.avatarText}>{post.username.slice(0, 2).toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.name}>{post.username}</Text>
          <Text style={styles.time}>shared a song · {timeAgo(post.createdAt)}</Text>
        </View>
      </View>

      {post.message !== '' && <Text style={styles.quote}>&quot;{post.message}&quot;</Text>}

      <SongRow song={post.song} onPress={onPlay} onMorePress={onMorePress} />

      <Pressable
        style={styles.likeButton}
        onPress={onLikePress}
        accessibilityLabel={`${post.likedByMe ? 'Unlike' : 'Like'}, ${post.likeCount} likes`}>
        <Ionicons
          name={post.likedByMe ? 'heart' : 'heart-outline'}
          size={22}
          color={post.likedByMe ? Colors.accent : Colors.textMuted}
        />
        <Text style={styles.likeCount}>{post.likeCount}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.lg,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: FontSize.small,
    fontWeight: 'bold',
  },
  name: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  time: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
  },
  quote: {
    color: Colors.text,
    fontSize: FontSize.body,
    marginBottom: Spacing.xs,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    minHeight: 44,
  },
  likeCount: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
  },
});