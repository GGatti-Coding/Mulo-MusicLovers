// All YouTube Data API calls live in this one file.
// If we ever hide the key behind a Supabase Edge Function, only this file changes.
import { Song } from '@/types';

const API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// An artist (a YouTube channel) found by searching
export type Artist = {
  id: string;
  name: string;
  thumbnailUrl: string;
};

type Thumbnails = {
  medium?: { url: string };
  default?: { url: string };
};

// What we use from each kind of result
type VideoSearchItem = {
  id: { videoId: string };
  snippet: { title: string; channelTitle: string; thumbnails: Thumbnails };
};

type ChannelSearchItem = {
  id: { channelId: string };
  snippet: { title: string; thumbnails: Thumbnails };
};

// The "most popular" list gives the video id as plain text, not inside an object
type PopularVideoItem = {
  id: string;
  snippet: { title: string; channelTitle: string; thumbnails: Thumbnails };
};

// Trending is kept here so switching tabs doesn't use up the daily YouTube quota
let cachedTrending: Song[] | null = null;

// YouTube sends titles with HTML codes like &amp; so we turn them back into text
function decodeHtml(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function getThumbnail(thumbnails: Thumbnails): string {
  return thumbnails.medium?.url ?? thumbnails.default?.url ?? '';
}

// Every YouTube call goes through here. The endpoint is "search" or "videos".
async function callYouTube(endpoint: string, params: string) {
  if (!API_KEY) {
    throw new Error('Missing YouTube key. Check your .env file.');
  }

  const response = await fetch(`${BASE_URL}/${endpoint}?part=snippet&${params}&key=${API_KEY}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message ?? 'YouTube request failed');
  }

  return data;
}

// Turn a search result for a video into one of our songs
function videoToSong(item: VideoSearchItem): Song {
  return {
    id: item.id.videoId,
    title: decodeHtml(item.snippet.title),
    channel: decodeHtml(item.snippet.channelTitle),
    thumbnailUrl: getThumbnail(item.snippet.thumbnails),
  };
}

// Search YouTube for music videos that can be played inside our app
export async function searchSongs(query: string): Promise<Song[]> {
  const data = await callYouTube(
    'search',
    `type=video&videoCategoryId=10&videoEmbeddable=true&maxResults=20&q=${encodeURIComponent(query)}`
  );

  return (data.items ?? []).map((item: VideoSearchItem) => videoToSong(item));
}

// Search YouTube for artists (channels)
export async function searchArtists(query: string): Promise<Artist[]> {
  const data = await callYouTube(
    'search',
    `type=channel&maxResults=10&q=${encodeURIComponent(query)}`
  );

  return (data.items ?? []).map((item: ChannelSearchItem) => ({
    id: item.id.channelId,
    name: decodeHtml(item.snippet.title),
    thumbnailUrl: getThumbnail(item.snippet.thumbnails),
  }));
}

// The most-watched music videos on an artist's channel
export async function getArtistSongs(channelId: string): Promise<Song[]> {
  const data = await callYouTube(
    'search',
    `type=video&videoCategoryId=10&videoEmbeddable=true&maxResults=20&order=viewCount&channelId=${channelId}`
  );

  return (data.items ?? []).map((item: VideoSearchItem) => videoToSong(item));
}

// YouTube's most popular music videos in Canada, for the Home screen
export async function getTrendingSongs(): Promise<Song[]> {
  if (cachedTrending) {
    return cachedTrending;
  }

  const data = await callYouTube(
    'videos',
    'chart=mostPopular&videoCategoryId=10&maxResults=10&regionCode=CA'
  );

  const songs: Song[] = (data.items ?? []).map((item: PopularVideoItem) => ({
    id: item.id,
    title: decodeHtml(item.snippet.title),
    channel: decodeHtml(item.snippet.channelTitle),
    thumbnailUrl: getThumbnail(item.snippet.thumbnails),
  }));

  cachedTrending = songs;
  return songs;
}