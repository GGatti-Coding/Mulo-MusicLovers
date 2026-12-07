# ADR 2: Navigation Strategy

| **Status**     | Accepted                                                                           |
|----------------|------------------------------------------------------------------------------------|
| **Date**       | Oct 30, 2026 (Updated Nov 17, 2026 and Dec 6, 2026)                                |
| **Decided by** | Jonah Rideout, Ahmed Yassine Messaoudi, Simon Waites, Guilherme Gatti, Jon Ibarlin |

## Context

Users of Mulo need to move quickly between browsing, searching, community content, and their saved playlists while a song keeps playing. The app has several main sections, and it should feel like a streaming app similar to Netflix and Spotify. Our mobile course uses Expo Router for navigation, and we have used it in our assignments. Songs play through the YouTube IFrame Player API, and YouTube requires embedded players to stay visible and be at least 200 by 200 pixels, so our navigation design has to leave room for the player.

## Options Considered

| **Option** | **Pros** | **Cons** |
|---|---|---|
| Expo Router bottom tabs with a pinned player (chosen) | Taught in our course. Main sections are always one tap away. The player is visible in a predictable place whenever a song is loaded, which follows YouTube's requirements. | Limited to about 3 to 5 tabs. The player takes a permanent share of the screen while a song is loaded. |
| Expo Router bottom tabs with a floating player card | The player can be moved out of the way of content. Leaves the top of the screen free. | More code for dragging and overlays. The card can cover content and is harder to keep clearly visible, which risks breaking YouTube's requirements. |
| Drawer navigation | Can hold many menu items. | Hides the main sections and takes an extra tap to switch screens. |
| Stack navigation only | Simplest to set up. | No quick way to move between main sections, and users would have to back out of screens to switch. |

## Decision

We will use Expo Router with a bottom tab bar of four tabs: Home, Search, Community, and Library. Account and settings will be reached from a profile icon, so the tab bar stays at four items.

The YouTube player will live in the app's root layout instead of inside a tab screen. When the app opens and no song is loaded, there is no player on screen, so the user has the full screen for browsing. When a song is playing, the player is pinned at the top of the screen at full width, with a thin progress line and a mini bar beneath it. The mini bar shows the song title and channel and has play/pause, next, and close buttons. The tab screens appear below it.

Tapping the mini bar opens the full-screen Now Playing view. On Now Playing, the same player is shown directly under the screen's header, with our own controls (seek bar, play/pause, next, previous, shuffle, repeat, volume, like) below it. The player is the same one in both views and is never recreated, so playback is not interrupted when switching between them. The close (X) button on the mini bar stops the song and removes the player, which returns the app to the state it had before a song was chosen.

The current song, queue, and signed-in user are stored in shared state (React Context). The playback progress that changes every second is kept in its own separate context, so those updates only redraw the progress line and seek bar and not every screen.

## Consequences

**Playback continues across navigation:** Music keeps playing while the user moves between tabs, because the player lives in the root layout. If it were placed inside a screen, it would be removed when the user changed tabs and the song would stop.

**Less room for content while playing:** While a song is playing and the user is browsing, the pinned player takes space at the top of the screen, which leaves less space for content. We accept this to follow YouTube's player requirements. When no song is playing, the full screen is available.

**More shared state:** The current song, queue, and user are shared by every screen, so we need to manage that state carefully. Keeping the per-second progress in its own context avoids redrawing the whole app while a song plays.

**Room to grow:** Adding screens later is easy, as long as the tab bar stays at five items or fewer.

**Player must stay mounted:** The design depends on the same player staying mounted while its position changes between Now Playing and the pinned position. We tested this on a real Android phone: the song does not restart when switching tabs or opening Now Playing, so the fallback of showing the player in one fixed position was not needed.

**Closing ends playback:** The close button stops the song completely. Users who only want to pause use the play/pause button instead.
