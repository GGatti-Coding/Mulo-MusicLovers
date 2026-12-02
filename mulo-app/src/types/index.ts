// Shared types used across the app

// A song from YouTube. The id is the YouTube video id.
export type Song = {
  id: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
};

// The signed-in user (filled in from Supabase later)
export type AppUser = {
  id: string;
  email: string;
};