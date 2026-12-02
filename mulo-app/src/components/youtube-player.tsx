// The one YouTube player for the whole app. It lives in the root layout so it is never rebuilt.
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useYouTubeEvent, useYouTubePlayer, YoutubeView } from 'react-native-youtube-bridge';

import { Colors, FontSize, Spacing } from '@/constants/theme';
import { usePlayer } from '@/context/player-context';
import { Song } from '@/types';

// The player state numbers YouTube sends
const STATE_ENDED = 0;
const STATE_PLAYING = 1;
const STATE_PAUSED = 2;

// Inner part: only exists once a song has been picked, so the player always has a video
function Player({ song }: { song: Song }) {
  const { isPlaying, setIsPlaying, playNext } = usePlayer();
  const { width } = useWindowDimensions();

  // The player is created once, with the first song
  const player = useYouTubePlayer(song.id, {
    autoplay: true,
    controls: true,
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

  // Keep the button in sync with the video, and move on when a song ends
  useYouTubeEvent(
    player,
    'stateChange',
    (state) => {
      console.log('PLAYER state:', state);
      if (state === STATE_PLAYING) {
        setIsPlaying(true);
      } else if (state === STATE_PAUSED) {
        setIsPlaying(false);
      } else if (state === STATE_ENDED) {
        playNext();
      }
    },
    [playNext, setIsPlaying]
  );

  // If Android blocks autoplay, the button should say Play
  useYouTubeEvent(player, 'autoplayBlocked', () => setIsPlaying(false), [setIsPlaying]);
  useYouTubeEvent(player, 'error', (error) => console.log('PLAYER error:', error));

  // Full width, 16:9, and at least 200 px tall (ADR 2)
  const height = Math.max(200, Math.round((width * 9) / 16));

  function handleButtonPress() {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
    setIsPlaying(!isPlaying);
  }

  return (
    <View style={styles.container}>
      <YoutubeView player={player} height={height} width={width} />
      <Pressable style={styles.controls} onPress={handleButtonPress}>
        <Text style={styles.title} numberOfLines={1}>
          {song.title}
        </Text>
        <Text style={styles.button}>{isPlaying ? 'Pause' : 'Play'}</Text>
      </Pressable>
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
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    // Sits above the tab bar. This number is a first guess and may need tuning.
    bottom: 80,
    backgroundColor: Colors.surface,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  title: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.small,
    marginRight: Spacing.md,
  },
  button: {
    color: Colors.accent,
    fontSize: FontSize.body,
    fontWeight: 'bold',
  },
});