// All playlist database calls (Supabase).
import { getUserId, supabase } from '@/lib/supabase';
import { NewPlaylist, Playlist, Song } from '@/types';

// A public playlist found by searching (made by someone else)
export type PlaylistSearchResult = {
  id: string;
  name: string;
  songCount: number;
  ownerName: string;
};

// Get every playlist the signed-in user made, newest first
export async function getPlaylists(): Promise<Playlist[]> {
  const userId = await getUserId();
  if (!userId) {
    return [];
  }

  const { data, error } = await supabase
    .from('playlists')
    .select('id, name, playlist_songs(count)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    songCount: row.playlist_songs[0]?.count ?? 0,
  }));
}

// Find playlists other people have set to "Everyone", by name
export async function searchPlaylists(query: string): Promise<PlaylistSearchResult[]> {
  const userId = await getUserId();

  let request = supabase
    .from('playlists')
    .select('id, name, user_id, playlist_songs(count)')
    .eq('visibility', 'everyone')
    .ilike('name', `%${query}%`)
    .order('created_at', { ascending: false })
    .limit(20);

  // Your own playlists are already in your Library
  if (userId) {
    request = request.neq('user_id', userId);
  }

  const { data, error } = await request;

  if (error) {
    throw new Error(error.message);
  }

  // Look up the names of the people who made them
  const ownerIds = Array.from(new Set(data.map((row) => row.user_id as string)));
  const ownerNames = new Map<string, string>();
  if (ownerIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username')
      .in('id', ownerIds);
    (profiles ?? []).forEach((profile) => ownerNames.set(profile.id, profile.username));
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    songCount: row.playlist_songs[0]?.count ?? 0,
    ownerName: ownerNames.get(row.user_id) ?? 'Someone',
  }));
}

// Get one playlist's name, description and whether it belongs to the signed-in user
export async function getPlaylist(
  playlistId: string
): Promise<{ name: string; description: string | null; isMine: boolean }> {
  const userId = await getUserId();

  const { data, error } = await supabase
    .from('playlists')
    .select('name, description, user_id')
    .eq('id', playlistId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { name: data.name, description: data.description, isMine: data.user_id === userId };
}

// Make a new playlist and give back its id
export async function createPlaylist(playlist: NewPlaylist): Promise<string> {
  const { data, error } = await supabase
    .from('playlists')
    .insert({
      name: playlist.name,
      description: playlist.description === '' ? null : playlist.description,
      visibility: playlist.visibility,
      friends_can_add: playlist.friendsCanAdd,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data.id;
}

// Delete a playlist (its songs are deleted with it)
export async function deletePlaylist(playlistId: string): Promise<void> {
  const { error } = await supabase.from('playlists').delete().eq('id', playlistId);

  if (error) {
    throw new Error(error.message);
  }
}

// Get the songs in one playlist, in the order they were added
export async function getPlaylistSongs(playlistId: string): Promise<Song[]> {
  const { data, error } = await supabase
    .from('playlist_songs')
    .select('video_id, title, channel, thumbnail_url')
    .eq('playlist_id', playlistId)
    .order('added_at', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data.map((row) => ({
    id: row.video_id,
    title: row.title,
    channel: row.channel,
    thumbnailUrl: row.thumbnail_url,
  }));
}

// Add a song to a playlist
export async function addSongToPlaylist(playlistId: string, song: Song): Promise<void> {
  const { error } = await supabase.from('playlist_songs').insert({
    playlist_id: playlistId,
    video_id: song.id,
    title: song.title,
    channel: song.channel,
    thumbnail_url: song.thumbnailUrl,
  });

  if (error) {
    // 23505 means the song is already in this playlist
    if (error.code === '23505') {
      throw new Error('That song is already in this playlist');
    }
    throw new Error(error.message);
  }
}

// Take a song out of a playlist
export async function removeSongFromPlaylist(playlistId: string, videoId: string): Promise<void> {
  const { error } = await supabase
    .from('playlist_songs')
    .delete()
    .eq('playlist_id', playlistId)
    .eq('video_id', videoId);

  if (error) {
    throw new Error(error.message);
  }
}