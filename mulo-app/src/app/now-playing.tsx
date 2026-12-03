// Owner: Ahmed Yassine Messaoudi (Now Playing screen and player)
// Now Playing screen: the full controls. The video itself lives in the root layout (ADR 2),
// so this screen leaves an empty space for it under the header.
import { Feather, Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  useWindowDimensions,
  View,
} from 'react-native';

import AddToPlaylistModal from '@/components/add-to-playlist-modal';
import SongRow from '@/components/song-row';
import { getVideoHeight, NOW_PLAYING_HEADER_HEIGHT } from '@/constants/layout';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { usePlayer, useProgress } from '@/context/player-context';
import { isSongLiked, likeSong, unlikeSong } from '@/services/liked-songs';

// Turn seconds into m:ss
function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${rest < 10 ? '0' : ''}${rest}`;
}

export default function NowPlayingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const {
    currentSong,
    queue,
    queueName,
    isPlaying,
    isShuffle,
    repeatMode,
    playSong,
    playNext,
    playPrevious,
    togglePlayPause,
    toggleShuffle,
    cycleRepeat,
    seekTo,
    setVolume,
  } = usePlayer();
  const { progress } = useProgress();

  // While dragging the seek slider we show the dragged value, not the real position
  const [seekValue, setSeekValue] = useState<number | null>(null);
  const [volume, setVolumeValue] = useState(100);
  const [showAddSheet, setShowAddSheet] = useState(false);
  // Whether the heart is on, remembered together with which song it belongs to
  const [likeState, setLikeState] = useState<{ songId: string; liked: boolean } | null>(null);

  const songId = currentSong?.id;

  // Find out if the current song is already liked each time the song changes
  useEffect(() => {
    if (!songId) {
      return;
    }
    let isCurrent = true;
    isSongLiked(songId)
      .then((liked) => {
        if (isCurrent) {
          setLikeState({ songId, liked });
        }
      })
      .catch(() => {
        // If the check fails the heart just stays off
      });
    return () => {
      isCurrent = false;
    };
  }, [songId]);

  if (!currentSong) {
    return null;
  }

  const isLiked = likeState !== null && likeState.songId === currentSong.id && likeState.liked;

  async function handleToggleLike() {
    if (!currentSong) {
      return;
    }
    const liked = !isLiked;
    setLikeState({ songId: currentSong.id, liked });
    try {
      if (liked) {
        await likeSong(currentSong);
        ToastAndroid.show('Added to Liked songs', ToastAndroid.SHORT);
      } else {
        await unlikeSong(currentSong.id);
        ToastAndroid.show('Removed from Liked songs', ToastAndroid.SHORT);
      }
    } catch {
      // Put the heart back if it didn't save
      setLikeState({ songId: currentSong.id, liked: !liked });
      ToastAndroid.show('Could not update Liked songs', ToastAndroid.SHORT);
    }
  }

  const currentIndex = queue.findIndex((song) => song.id === currentSong.id);
  const upNext = currentIndex >= 0 ? queue.slice(currentIndex + 1) : [];
  const shownTime = seekValue ?? progress.currentTime;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.iconButton}
          onPress={() => router.back()}
          accessibilityLabel="Close Now Playing">
          <Feather name="chevron-down" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={styles.label}>NOW PLAYING</Text>
          {queueName !== '' && (
            <Text style={styles.from} numberOfLines={1}>
              From {queueName}
            </Text>
          )}
        </View>
        <Pressable
          style={styles.iconButton}
          onPress={() => setShowAddSheet(true)}
          accessibilityLabel="More options">
          <Feather name="more-horizontal" size={24} color={Colors.text} />
        </Pressable>
      </View>

      {/* Empty space where the video from the root layout floats */}
      <View style={{ height: getVideoHeight(width) }} />

      <ScrollView contentContainerStyle={styles.body}>
        {/* Song info and the like button */}
        <View style={styles.info}>
          <View style={styles.infoText}>
            <Text style={styles.songTitle} numberOfLines={2}>
              {currentSong.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {currentSong.channel}
            </Text>
          </View>
          <Pressable
            style={styles.likeButton}
            onPress={handleToggleLike}
            accessibilityLabel={isLiked ? 'Remove from Liked songs' : 'Add to Liked songs'}>
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={28}
              color={isLiked ? Colors.accent : Colors.textMuted}
            />
          </Pressable>
        </View>

        {/* Seek slider */}
        <Slider
          minimumValue={0}
          maximumValue={progress.duration || 1}
          value={shownTime}
          onValueChange={setSeekValue}
          onSlidingComplete={(value) => {
            seekTo(value);
            setSeekValue(null);
          }}
          minimumTrackTintColor={Colors.primary}
          maximumTrackTintColor={Colors.border}
          thumbTintColor={Colors.accent}
        />
        <View style={styles.timeRow}>
          <Text style={styles.time}>{formatTime(shownTime)}</Text>
          <Text style={styles.time}>{formatTime(progress.duration)}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable
            style={styles.controlButton}
            onPress={toggleShuffle}
            accessibilityLabel="Shuffle">
            <Feather
              name="shuffle"
              size={26}
              color={isShuffle ? Colors.accent : Colors.textMuted}
            />
          </Pressable>
          <Pressable
            style={styles.controlButton}
            onPress={playPrevious}
            accessibilityLabel="Previous song">
            <Feather name="skip-back" size={26} color={Colors.text} />
          </Pressable>
          <Pressable
            style={styles.playButton}
            onPress={togglePlayPause}
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
            <Feather name={isPlaying ? 'pause' : 'play'} size={30} color={Colors.background} />
          </Pressable>
          <Pressable
            style={styles.controlButton}
            onPress={playNext}
            accessibilityLabel="Next song">
            <Feather name="skip-forward" size={26} color={Colors.text} />
          </Pressable>
          <Pressable
            style={styles.controlButton}
            onPress={cycleRepeat}
            accessibilityLabel="Repeat">
            <Feather
              name="repeat"
              size={26}
              color={repeatMode === 'off' ? Colors.textMuted : Colors.accent}
            />
            {repeatMode === 'one' && <Text style={styles.repeatOne}>1</Text>}
          </Pressable>
        </View>

        {/* Volume */}
        <View style={styles.volumeRow}>
          <Feather name="volume-2" size={24} color={Colors.textMuted} />
          <Slider
            style={styles.volumeSlider}
            minimumValue={0}
            maximumValue={100}
            value={volume}
            onValueChange={setVolumeValue}
            onSlidingComplete={setVolume}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.accent}
          />
        </View>

        {/* Up next */}
        {upNext.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Up next</Text>
            {upNext.map((song) => (
              <SongRow
                key={song.id}
                song={song}
                onPress={() => playSong(song, queue, queueName)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {showAddSheet && (
        <AddToPlaylistModal song={currentSong} onClose={() => setShowAddSheet(false)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    height: NOW_PLAYING_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
  },
  label: {
    color: Colors.accent,
    fontSize: FontSize.tiny,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  from: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
  },
  body: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 20,
    marginBottom: 12,
  },
  infoText: {
    flex: 1,
  },
  likeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  songTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: 'bold',
  },
  artist: {
    color: Colors.textMuted,
    fontSize: FontSize.body,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  time: {
    color: Colors.textMuted,
    fontSize: FontSize.small,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: Spacing.md,
  },
  controlButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOne: {
    position: 'absolute',
    color: Colors.accent,
    fontSize: 10,
    fontWeight: 'bold',
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.lg,
  },
  volumeSlider: {
    flex: 1,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: FontSize.heading,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
});
