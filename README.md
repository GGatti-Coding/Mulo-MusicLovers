# Mulo

Mulo is an Android music player built with React Native and Expo. You search for songs on YouTube, play them in the app, save them to playlists, like them, and share them with other Mulo users in a Community feed.

Mulo was made by Group 10, "Music Lovers", for the Mobile Application Development course at SAIT.

## Features

- **Sign up and sign in** with email and password (Supabase Auth). The login stays on the phone.
- **Home**: your playlists as tiles, plus "Trending now" (YouTube's most popular music in Canada).
- **Search**: songs, artists and playlists. Tap an artist to see their songs. Playlist search finds playlists other people set to Everyone.
- **Player**: one YouTube player for the whole app. A mini player stays pinned at the top with play/pause, next and close. Tap it to open Now Playing.
- **Now Playing**: play/pause, next, previous, shuffle, repeat, seek bar, volume and a heart to like the song.
- **Library**: your playlists, your liked songs, and the songs you have shared.
- **Playlists**: create a playlist, add songs from search, open a playlist to play or remove songs, delete a playlist.
- **Community**: a feed of songs people shared, with a message and likes. You can share a song from Now Playing and remove your own posts from Library.
- **Offline banner**: a message appears when the phone has no internet.

## Tech

- Expo SDK 58, React Native, TypeScript (strict)
- expo-router (file-based routing, tabs and stacks)
- Supabase (auth, Postgres database, row level security)
- YouTube Data API v3 (search and trending)
- react-native-youtube-bridge (YouTube playback)

## Running the app

You need Node.js, an Android phone or emulator, a Supabase project and a YouTube Data API key.

1. Install the packages:

   ```
   npm install
   ```

2. Create a Supabase project. In the Supabase SQL editor, run `supabase/schema.sql`. This creates the tables, the profile trigger and the security rules. In Authentication settings, turn off "Confirm email".

3. Create a YouTube Data API v3 key in Google Cloud Console.

4. Start the app:

   ```
   npx expo start -c
   ```

5. Open it on an Android phone or emulator from the Expo terminal.

Checks:

```
npx tsc --noEmit
npx expo lint
```

## Project structure

```
src/
  app/            Screens (expo-router): tabs, now-playing, share-song, profile, sign-in
  components/     Reusable pieces: player, song row, chips, modals, banners
  constants/      Colours, spacing and layout values (theme.ts, layout.ts)
  context/        Auth state and player state
  hooks/          Network status
  lib/            Supabase client
  services/       Supabase and YouTube calls (playlists, community, liked songs, youtube)
  types/          Shared TypeScript types
supabase/
  schema.sql      Database tables and security rules
```

## Known limitations

- YouTube's free API quota is 10,000 units per day, shared by everyone using the key. Each search uses about 100 units, so heavy searching can run it out for the day.
- Playlist visibility "Friends" and "Let friends add songs" are saved but not enforced yet, because the app has no friends feature. Friends behaves like Only me. Everyone is enforced.
- The Now Playing volume slider resets to full when you reopen the screen.
- Comments on Community posts and a queue screen were planned but not built.
- Trending is YouTube's most popular music list, not hand-picked.

## AI Assistance

Parts of this project were developed with help from Claude (Anthropic), model: Claude Sonnet 5.5, used between Nov-Dec 2026. Claude helped with the youtube APIs, libraries, and the custom player. 
All AI-generated code was reviewed and modified by the team. 
