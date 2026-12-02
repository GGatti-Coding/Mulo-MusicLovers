// All YouTube Data API calls live in this one file.
// If we ever hide the key behind a Supabase Edge Function, only this file changes.
import { Song } from '@/types';

const API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

// What we use from each search result
type YouTubeSearchItem = {
  id: { videoId: string };
  snippet: {
    title: string;
    channelTitle: string;
    thumbnails: { medium?: { url: string } };
  };
};

// YouTube sends titles with HTML codes like &amp; so we turn them back into text
function decodeHtml(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// Search YouTube for music videos that can be played inside our app
export async function searchSongs(query: string): Promise<Song[]> {
  if (!API_KEY) {
    throw new Error('Missing YouTube key. Check your .env file.');
  }

  const url =
    `${SEARCH_URL}?part=snippet&type=video&videoCategoryId=10` +
    `&videoEmbeddable=true&maxResults=20` +
    `&q=${encodeURIComponent(query)}&key=${API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message ?? 'YouTube request failed');
  }

  return data.items.map((item: YouTubeSearchItem) => ({
    id: item.id.videoId,
    title: decodeHtml(item.snippet.title),
    channel: decodeHtml(item.snippet.channelTitle),
    thumbnailUrl: item.snippet.thumbnails.medium?.url ?? '',
  }));
}