# Testing Mulo

This document explains how to test Mulo, the Android music player built by Group 10, "Music Lovers". It covers setup, the automated checks, a manual test plan for every feature, security checks for the database rules, and a place to record results.

## Test account

Use this account to sign in without creating a new one.

| Field    | Value               |
|----------|---------------------|
| Username | `test1`             |
| Email    | `test1@example.com` |
| Password | `tester1`           |

This account exists only for testing. Do not use it for real data, and do not reuse this password anywhere else.

Some tests (marked **two accounts**) need a second user. Create one from the sign-in screen with "New here? Create an account", for example username `test2` and email `test2@example.com`.

## Test environment

| Item          | What we used                                              |
|---------------|-----------------------------------------------------------|
| Device        | Android phone or Android emulator                         |
| Runtime       | Expo SDK 58 development server (`npx expo start -c`)      |
| Backend       | Supabase project with `supabase/schema.sql` applied       |
| YouTube       | YouTube Data API v3 key                                   |
| Network       | Wi-Fi, plus airplane mode for the offline tests           |

### Setup

1. In `mulo-app/`, run `npm install`.
2. Create `mulo-app/.env` with these three values (the file is ignored by Git and must never be committed):

   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   EXPO_PUBLIC_YOUTUBE_API_KEY=...
   ```

3. In Supabase, run `supabase/schema.sql` once and turn off "Confirm email" under Authentication settings. If it stays on, new accounts cannot sign in until the email is confirmed.
4. Run `npx expo start -c` and open the app on the phone or emulator.

### Before each test session

- Check the YouTube quota. The free key allows 10,000 units per day, and each search costs about 100 units, so a full test run uses a noticeable share. If searches start failing with a quota message, stop and continue the next day.
- Start from a signed-out state unless a test says otherwise.

## Automated checks

Run these from `mulo-app/` before any manual testing. Both must finish with no errors.

| ID   | Command              | Expected result         |
|------|----------------------|-------------------------|
| A-01 | `npx tsc --noEmit`   | No TypeScript errors    |
| A-02 | `npx expo lint`      | No lint errors          |
| A-03 | `npx expo-doctor`    | All checks pass         |

The project has no unit tests yet. Jest with `jest-expo` would be the natural next step if the team adds them (the services in `src/services/` and the queue logic in `src/context/player-context.tsx` are the best first targets).

## Manual test plan

Mark each test **Pass**, **Fail** or **Blocked** in the results log at the end.

### 1. Sign up, sign in and sign out

| ID   | Steps | Expected result |
|------|-------|-----------------|
| S-01 | Open the app while signed out. | Only the sign-in screen is shown, with "Mulo" and "Welcome back". No tabs are reachable. |
| S-02 | Sign in with the test account. | The Home tab opens with a greeting that matches the time of day (Good morning before 12:00, Good afternoon before 18:00, Good evening after). |
| S-03 | Sign in with the test email and a wrong password. | An error message appears under the fields. The app stays on the sign-in screen. |
| S-04 | Tap "New here? Create an account", leave Username empty and tap Sign up. | "Please choose a username" appears. No account is created. |
| S-05 | Create a new account with a new username, email and password. | The app signs in straight away and opens Home. |
| S-06 | Try to create an account with the test email again. | An error message appears (the email is already registered). |
| S-07 | Tap the main button twice quickly. | The button shows "Please wait..." and only one request is sent. |
| S-08 | Sign in, close the app completely, then open it again. | The app opens signed in (the login stays on the phone). |
| S-09 | Play a song, open Profile, tap Sign out. | The music stops, the player disappears and the sign-in screen is shown. |
| S-10 | On Profile, check the email shown. | It matches the signed-in account. |

### 2. Home

| ID   | Steps | Expected result |
|------|-------|-----------------|
| H-01 | Sign in with an account that has no playlists. | "No playlists yet. Make one in your Library." is shown. |
| H-02 | Create five playlists, then return to Home. | Only the first four playlists appear as tiles. |
| H-03 | Tap "See all". | The Library tab opens. |
| H-04 | Tap a playlist tile. | That playlist's detail screen opens. |
| H-05 | Look at "Trending now". | Up to 10 songs load from YouTube's popular music in Canada. |
| H-06 | Tap a trending song. | It starts playing and the mini player appears at the top. |
| H-07 | Tap the three dots on a trending song. | The "Add to playlist" sheet opens. |

### 3. Search

| ID   | Steps | Expected result |
|------|-------|-----------------|
| Q-01 | With Songs selected, search for a song name. | Up to 20 results appear under "Top results". |
| Q-02 | Press search with an empty field. | Nothing happens and no request is sent. |
| Q-03 | Tap the X in the search field. | The text and all results are cleared. |
| Q-04 | Select Artists, search for an artist. | A list of channels with pictures appears. |
| Q-05 | Tap an artist. | The artist's most-viewed songs appear, with a back arrow and the artist's name. |
| Q-06 | Tap the back arrow on an artist. | The artist list returns. |
| Q-07 | Select Playlists, search for the name of a playlist set to Everyone (**two accounts**: made by the other user). | The playlist appears and opens when tapped. |
| Q-08 | Search for the name of a playlist set to Only me or Friends (**two accounts**). | The playlist does not appear. |
| Q-09 | Tap a song in the results. | It plays, and the search results become the play queue. |
| Q-10 | Search for nonsense text, for example `zzqxwv`. | The app shows an empty list without crashing. |

### 4. Player and Now Playing

| ID   | Steps | Expected result |
|------|-------|-----------------|
| P-01 | Play a song. | The video player is pinned at the top at full width, with a progress line and a mini bar showing title and channel. |
| P-02 | Tap pause, then play on the mini bar. | Playback pauses and resumes, and the icon changes. |
| P-03 | Tap next on the mini bar. | The next song in the queue plays. |
| P-04 | Switch between all four tabs while a song plays. | The song keeps playing and does not restart. |
| P-05 | Tap the mini bar. | Now Playing slides up from the bottom. The song does not restart. |
| P-06 | On Now Playing, drag the seek bar. | Playback jumps to the new position. |
| P-07 | Tap previous on the second song of a queue. | The first song plays. |
| P-08 | Tap previous on the first song of a queue. | The same song restarts from the beginning. |
| P-09 | Turn on shuffle and tap next several times. | A different song from the queue plays each time, never the current one. |
| P-10 | Tap repeat once (all), then let the last song in the queue end. | The queue starts again from the first song. |
| P-11 | Tap repeat again (one) and let the song end. | The same song plays again. |
| P-12 | Tap repeat a third time (off) and let the last song end. | Playback stops at the end of the queue. |
| P-13 | Move the volume slider. | The volume changes. |
| P-14 | Tap the heart. | The heart fills in and the song appears in Library, Liked songs. Tap again and it is removed. |
| P-15 | Tap the X on the mini bar. | The song stops and the player disappears. The full screen is available again. |
| P-16 | Close Now Playing with the down arrow or the Android back gesture. | The previous screen returns and the song keeps playing. |

### 5. Library and playlists

| ID   | Steps | Expected result |
|------|-------|-----------------|
| L-01 | Open Library. | The Playlists chip is selected and "+ New playlist" is shown. |
| L-02 | Tap "+ New playlist", leave the name empty and tap Create playlist. | "Please enter a playlist name" appears. |
| L-03 | Create a playlist with a name, description and visibility Everyone. | The screen returns to Library and the new playlist appears with "0 songs". |
| L-04 | From any song's three dots, add a song to that playlist. | The song is added and the song count goes up by one. |
| L-05 | Add the same song to the same playlist again. | "That song is already in this playlist" appears. |
| L-06 | Open the playlist and tap Play. | The first song plays and the playlist becomes the queue. |
| L-07 | Open an empty playlist. | The Play button is disabled and the "No songs yet" note is shown. |
| L-08 | In your own playlist, tap the three dots on a song and confirm Remove. | The song is removed from the list. |
| L-09 | On a playlist in Library, tap the three dots and choose Cancel, then repeat and confirm Delete. | Cancel keeps the playlist. Delete removes it from Library and Home. |
| L-10 | Open the Liked songs chip. | Songs hearted on Now Playing are listed. The three dots offer to remove a song. |
| L-11 | Open the Shared chip. | Songs you shared to Community are listed. The three dots offer to take a song off Community. |
| L-12 | **Two accounts**: open another user's Everyone playlist and tap the three dots on a song. | The "Add to playlist" sheet opens (you can copy the song to your own playlist, not remove it). |

### 6. Community

| ID   | Steps | Expected result |
|------|-------|-----------------|
| C-01 | Open Community on an empty database. | "Nothing shared yet. Be the first!" is shown. |
| C-02 | Tap "Share a song", search, pick a song, add a message and share. | A "Song shared" toast appears and the post shows at the top of the feed. |
| C-03 | Try to type more than 140 characters in the message. | The field stops at 140 characters. |
| C-04 | Share a song with no message. | The post is shared without a message. |
| C-05 | Tap the heart on a post, then tap it again. | The like count goes up by one, then back down. |
| C-06 | Pull down on the feed. | The feed refreshes. |
| C-07 | Tap play on a post. | The song plays and the feed becomes the queue, with each song only once. |
| C-08 | **Two accounts**: share as user A, then sign in as user B. | User B sees A's post with A's username and can like it. |
| C-09 | Remove a shared song from Library, Shared. | The post disappears from Community. |

### 7. Offline behaviour

| ID   | Steps | Expected result |
|------|-------|-----------------|
| O-01 | Turn on airplane mode. | The banner "You are offline. Searching, sharing and playing need internet." appears under the player. |
| O-02 | While offline, try a search. | A short error message appears on the screen. The app does not crash. |
| O-03 | Turn airplane mode off. | The banner disappears and search works again. |

## Security checks (database rules)

These confirm that the row level security in `supabase/schema.sql` works. All need **two accounts**. They can be run in the app, or in the Supabase dashboard by querying as each user.

| ID    | Check | Expected result |
|-------|-------|-----------------|
| R-01  | User B lists playlists. | B sees only their own playlists in Library, never A's. |
| R-02  | User B searches for A's playlist set to Only me or Friends. | Not found. |
| R-03  | User B opens A's Everyone playlist. | B can read it and play it, but cannot remove songs or delete it. |
| R-04  | User B tries to add a song to A's playlist (for example by calling the service with A's playlist id). | The database refuses the insert. |
| R-05  | User B views Liked songs. | Only B's own liked songs are listed. |
| R-06  | User B tries to delete A's Community post. | The database refuses the delete and the post stays. |
| R-07  | Signed out, request any table with only the anon key. | No rows are returned, since every policy is for signed-in users only. |

## Known limitations (not bugs)

These come from the project README and ADRs. Testers should not log them as failures.

- Friends visibility and "Let friends add songs" are saved but not enforced, because the app has no friends feature. Friends behaves like Only me.
- The Now Playing volume slider returns to full each time the screen is reopened.
- Music stops when the app goes to the background or the screen locks, since YouTube does not allow playback without the video visible.
- Comments on Community posts and a queue screen were planned but not built.
- Heavy searching can use up the shared daily YouTube quota.

## Results log

Copy this table for each test session.

| Date | Tester | Device / Android version | Test IDs run | Pass | Fail | Blocked | Notes |
|------|--------|--------------------------|--------------|------|------|---------|-------|
|      |        |                          |              |      |      |         |       |

### Bug report template

```
Test ID:
Device / Android version:
Signed in as:
Steps to reproduce:
1.
2.
Expected:
Actual:
Screenshot or screen recording:
```

## AI Assistance

This testing document was drafted with help from Claude (Anthropic), model: Claude Opus 5.5, in December 2026. Claude wrote the test cases by reading the project's source code, database schema, README and ADRs. Claude did not run the app, so the expected results describe what the code is meant to do and must be confirmed by the team on a real Android device. The team is responsible for reviewing and editing this document.
