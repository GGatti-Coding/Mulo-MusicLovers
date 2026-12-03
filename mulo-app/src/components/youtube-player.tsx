// The one YouTube player for the whole app. It lives in the root layout so it is never rebuilt.
// On most screens it is pinned at the top with a mini bar. On Now Playing it floats under the header.
import { Feather } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useYouTubeEvent, useYouTubePlayer, YoutubeView } from 'react-native-youtube-bridge';

import { Colors, FontSize, Spacing } from '@/constants/theme';
import {
  getVideoHeight,
  NOW_PLAYING_HEADER_HEIGHT,
  STATUS_BAR_HEIGHT,
} from '@/constants/layout';
import { usePlayer, useProgress } from '@/context/player-context';
import { Song } from '@/types';

// The player state numbers YouTube sends
const STATE_ENDED = 0;
const STATE_PLAYING = 1;
const STATE_PAUSED = 2;

// Inner part: only exists once a song has been picked, so the player always has a video
function Player({ song }: { song: Song }) {
  const {
    isPlaying,
    setIsPlaying,
    playNext,
    repeatMode,
    registerControls,
    togglePlayPause,
    stopPlayer,
  } = usePlayer();
  const { progress, setProgress } = useProgress();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const isNowPlaying = usePathname() === '/now-playing';

  // The player is created once, with the first song
  const player = useYouTubePlayer(song.id, {
    autoplay: true,
    controls: false,
    playsinline: true,
  });

  // Switch videos only when the song really changes
  const loadedId = useRef(song.id);
  useEffect(() => {
    if (song.id !== loadedId.current) {
      loadedId.current = song.id;
      player.loadVideoById(song.id);
    }
  }, [song.id, player]);

  // Let the rest of the app control this player
  useEffect(() => {
    registerControls({
      play: () => player.play(),
      pause: () => player.pause(),
      seekTo: (seconds) => player.seekTo(seconds, true),
      setVolume: (volume) => player.setVolume(volume),
    });
    return () => registerControls(null);
  }, [player, registerControls]);

  // Share the playback position so the progress bars can show it
  const progressData = useYouTubeEvent(player, 'progress', 1000);
  useEffect(() => {
    if (progressData) {
      setProgress({ currentTime: progressData.currentTime, duration: progressData.duration });
    }
  }, [progressData, setProgress]);

  // Keep the button in sync with the video, and move on when a song ends
  useYouTubeEvent(
    player,
    'stateChange',
    (state) => {
      if (state === STATE_PLAYING) {
        setIsPlaying(true);
      } else if (state === STATE_PAUSED) {
        setIsPlaying(false);
      } else if (state === STATE_ENDED) {
        if (repeatMode === 'one') {
          player.seekTo(0, true);
          player.play();
        } else {
          setIsPlaying(false);
          playNext();
        }
      }
    },
    [playNext, setIsPlaying, repeatMode, player]
  );

  // If Android blocks autoplay, the button should say Play
  useYouTubeEvent(player, 'autoplayBlocked', () => setIsPlaying(false), [setIsPlaying]);

  const height = getVideoHeight(width);
  const percent = progress.duration > 0 ? (progress.currentTime / progress.duration) * 100 : 0;

  return (
    <View style={isNowPlaying ? styles.floating : styles.pinned}>
      <YoutubeView player={player} height={height} width={width} />

      {/* The mini bar is only shown when the player is pinned at the top */}
      {!isNowPlaying && (
        <>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>
          <View style={styles.miniBar}>
            <Pressable style={styles.miniText} onPress={() => router.push('/now-playing')}>
              <Text style={styles.miniTitle} numberOfLines={1}>
                {song.title}
              </Text>
              <Text style={styles.miniArtist} numberOfLines={1}>
                {song.channel}
              </Text>
            </Pressable>
            <Pressable
              style={styles.miniButton}
              onPress={togglePlayPause}
              accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
              <Feather name={isPlaying ? 'pause' : 'play'} size={24} color={Colors.text} />
            </Pressable>
            <Pressable style={styles.miniButton} onPress={playNext} accessibilityLabel="Next song">
              <Feather name="skip-forward" size={24} color={Colors.text} />
            </Pressable>
            <Pressable
              style={styles.miniButton}
              onPress={stopPlayer}
              accessibilityLabel="Close player">
              <Feather name="x" size={24} color={Colors.textMuted} />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

// Outer part: shows nothing until the first song is picked
export default function PlayerHost() {
  const { currentSong } = usePlayer();

  if (!currentSong) {
    return null;
  }

  return <Player song={currentSong} />;
}

const styles = StyleSheet.create({
  // Pinned: sits at the top, pushing the screens down
  pinned: {
    backgroundColor: Colors.surface,
  },
  // Now Playing: floats over the empty space under the Now Playing header
  floating: {
    position: 'absolute',
    top: STATUS_BAR_HEIGHT + NOW_PLAYING_HEADER_HEIGHT,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
    backgroundColor: Colors.surface,
  },
  progressTrack: {
    height: 3,
    backgroundColor: Colors.border,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
  },
  miniBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  miniText: {
    flex: 1,
    paddingVertical: 6,
  },
  miniTitle: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  miniArtist: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  miniButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});