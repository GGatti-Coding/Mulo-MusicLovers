# ADR 4: Database Storage

| **Status**     | Accepted                                                                           |
|----------------|------------------------------------------------------------------------------------|
| **Date**       | Oct 30, 2026 (Updated Dec 6, 2026)                                                 |
| **Decided by** | Jonah Rideout, Ahmed Yassine Messaoudi, Simon Waites, Guilherme Gatti, Jon Ibarlin |

## Context

Mulo needs user accounts, saved playlists, user settings, and community features such as sharing songs. This data has to be shared between users and stored outside the device, so the app needs a remote database. A potential Jam feature (listening together) would also need updates to reach other devices quickly. We confirmed that we may use an external database and APIs.

Our program has covered relational databases, and at least one team member has used Supabase in a previous course project. We have one term to build the app, so we want a solution that does not require us to build and host our own server.

## Options Considered

| **Option** | **Pros** | **Cons** |
|---|---|---|
| Supabase (chosen) | Hosted PostgreSQL database, so it uses SQL and relational design like our course work. Built-in user authentication, so we do not store passwords ourselves. Realtime updates for features like Jam. Free tier. JavaScript library works with React Native. | Free tier has limits and may pause an inactive project. Security depends on setting up access rules correctly. Depends on an outside service. |
| Firebase | Popular, with authentication and realtime updates built in. | Document database instead of relational, so it differs from what we learned. Harder to keep related data consistent. |
| Our own backend and database | Full control of features and hosting. | We would need to build, host, and secure a server. Too much extra work for our timeline. |
| Local storage only | Simplest option. Works offline. | Cannot support accounts, sharing, or community features. |

## Decision

We use Supabase as our remote database and authentication service. Accounts, playlists, shared songs, liked songs, and community data are stored in Supabase.

We use AsyncStorage only to keep the Supabase login session on the device, so users stay signed in when they reopen the app. Supabase gives us a relational database, user sign-in, and realtime updates without building a server, and it connects to our existing database knowledge because it is built on PostgreSQL.

The database has six tables: profiles, playlists, playlist_songs, shared_songs, shared_song_likes, and liked_songs. A database trigger creates a profile (with the username) when a user signs up. The access rules (row-level security) for every table are written in supabase/schema.sql. Email confirmation is turned off in Supabase so users can use the app right after signing up.

Each playlist has a visibility setting: Only me, Friends, or Everyone. Playlists set to Everyone can be found in Search and viewed by other users. The Friends option and "Let friends add songs" are saved with the playlist but are not enforced, because the app has no friends feature, so Friends currently behaves like Only me.

## Consequences

**No server to build:** We built accounts, shared playlists, and community posts without writing or hosting server code.

**Internet required for account features:** Sign-in, playlists, and community features need a connection. When the device is offline, the app shows an offline banner.

**Security must be set up correctly:** The Supabase URL and anon key are stored inside the app, so we turned on row-level security so users can only read and change data they are allowed to. The anon key is meant to be public, and the access rules are what protect the data.

**YouTube API key is in the app:** The YouTube key is stored in the app's environment values, so it can be extracted from the app. We restricted it to the YouTube Data API v3 only, so it cannot be used for anything else. We did not restrict it to our app, because an app restriction would stop it from working in any build that is not signed the way we expect, such as a teammate's or marker's copy. The worst case is that someone uses up our daily quota. A production version would move the YouTube calls into a Supabase Edge Function so the key stays on the server. We accept this for a course project.

**Limited YouTube quota:** The YouTube Data API allows 10,000 units a day, shared by everyone using the key, and each search costs about 100 units. We keep the Trending list in memory after the first load, but we do not cache search results. When the quota is used up, searches show an error message and the rest of the app keeps working. We also check YouTube's current rules on how long its data may be stored.

**Friends visibility not enforced:** The Friends option and "Let friends add songs" are saved but do nothing yet. Making them work would need a friends feature and new access rules.

**Dependence on an outside service:** The free tier for Supabase has limits and may pause an inactive project, so we will check that our project is running before demos.

**Data tied to one provider:** Our data lives in Supabase, so moving to another service later would take work. We accept this for a course project.

**Login session stored unencrypted on the device:** AsyncStorage does not encrypt its data, so the Supabase login session is stored in plain form on the phone. We accept this for a course project because the app holds no payment or highly sensitive data, and encrypted storage such as Expo SecureStore could be added later.
