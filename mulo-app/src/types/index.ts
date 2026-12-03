// Shared types used across the app

// A song from YouTube. The id is the YouTube video id.
export type Song = {
  id: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
};

// The signed-in user, taken from the Supabase session
export type AppUser = {
  id: string;
  email: string;
};

// A playlist as shown in the Library
export type Playlist = {
  id: string;
  name: string;
  songCount: number;
};

// Who can see a playlist
export type PlaylistVisibility = 'me' | 'friends' | 'everyone';

// What the New Playlist form sends
export type NewPlaylist = {
  name: string;
  description: string;
  visibility: PlaylistVisibility;
  friendsCanAdd: boolean;
};

// A post in the Community feed
export type SharedPost = {
  id: string;
  username: string;
  message: string;
  song: Song;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
};