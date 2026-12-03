// Liked songs: the songs a user has hearted. Row Level Security keeps each list private.
import { supabase } from '@/lib/supabase';
import { Song } from '@/types';

type LikedRow = {
  video_id: string;
  title: string;
  channel: string;
  thumbnail_url: string;
};

export async function getLikedSongs(): Promise<Song[]> {
  const { data, error } = await supabase
    .from('liked_songs')
    .select('video_id, title, channel, thumbnail_url')
    .order('liked_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as LikedRow[];
  return rows.map((row) => ({
    id: row.video_id,
    title: row.title,
    channel: row.channel,
    thumbnailUrl: row.thumbnail_url,
  }));
}

export async function isSongLiked(videoId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('liked_songs')
    .select('video_id')
    .eq('video_id', videoId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return data !== null;
}

export async function likeSong(song: Song) {
  const { error } = await supabase.from('liked_songs').insert({
    video_id: song.id,
    title: song.title,
    channel: song.channel,
    thumbnail_url: song.thumbnailUrl,
  });

  // 23505 means it was already liked, which is fine
  if (error && error.code !== '23505') {
    throw new Error(error.message);
  }
}

export async function unlikeSong(videoId: string) {
  const { error } = await supabase.from('liked_songs').delete().eq('video_id', videoId);

  if (error) {
    throw new Error(error.message);
  }
}