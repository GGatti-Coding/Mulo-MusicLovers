// Community: the shared songs feed, sharing a song, and likes.
import { getUserId, supabase } from '@/lib/supabase';
import { SharedPost, Song } from '@/types';

// One row as it comes back from Supabase, with the author and likes joined in
type PostRow = {
  id: string;
  video_id: string;
  title: string;
  channel: string;
  thumbnail_url: string;
  message: string | null;
  created_at: string;
  profiles: { username: string } | null;
  shared_song_likes: { user_id: string }[];
};

const POST_SELECT = '*, profiles(username), shared_song_likes(user_id)';

function toPost(row: PostRow, userId: string | null): SharedPost {
  return {
    id: row.id,
    username: row.profiles?.username ?? 'Someone',
    message: row.message ?? '',
    song: {
      id: row.video_id,
      title: row.title,
      channel: row.channel,
      thumbnailUrl: row.thumbnail_url,
    },
    createdAt: row.created_at,
    likeCount: row.shared_song_likes.length,
    likedByMe: row.shared_song_likes.some((like) => like.user_id === userId),
  };
}

export async function getSharedSongs(): Promise<SharedPost[]> {
  const userId = await getUserId();

  const { data, error } = await supabase
    .from('shared_songs')
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as PostRow[];
  return rows.map((row) => toPost(row, userId));
}

// Only the posts the signed-in user made (for the Library "Shared" chip)
export async function getMySharedPosts(): Promise<SharedPost[]> {
  const userId = await getUserId();
  if (!userId) {
    return [];
  }

  const { data, error } = await supabase
    .from('shared_songs')
    .select(POST_SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as PostRow[];
  return rows.map((row) => toPost(row, userId));
}

export async function shareSong(song: Song, message: string) {
  const { error } = await supabase.from('shared_songs').insert({
    video_id: song.id,
    title: song.title,
    channel: song.channel,
    thumbnail_url: song.thumbnailUrl,
    message: message === '' ? null : message,
  });

  if (error) {
    throw new Error(error.message);
  }
}

// Take one of your own posts off Community
export async function deleteSharedSong(postId: string) {
  const { error } = await supabase.from('shared_songs').delete().eq('id', postId);

  if (error) {
    throw new Error(error.message);
  }
}

// Like a post (liked = true) or take the like back (liked = false)
export async function setLiked(postId: string, liked: boolean) {
  if (liked) {
    const { error } = await supabase.from('shared_song_likes').insert({ shared_song_id: postId });
    if (error && error.code !== '23505') {
      throw new Error(error.message);
    }
    return;
  }

  const userId = await getUserId();
  if (!userId) {
    throw new Error('You are not signed in');
  }
  const { error } = await supabase
    .from('shared_song_likes')
    .delete()
    .eq('shared_song_id', postId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message);
  }
}