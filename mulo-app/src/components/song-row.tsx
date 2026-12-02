// One song in a list: cover, title, artist and a "more" button.
import { Feather } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { Song } from '@/types';

type SongRowProps = {
  song: Song;
  onPress: () => void;
  onMorePress?: () => void;
};

export default function SongRow({ song, onPress, onMorePress }: SongRowProps) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.link} onPress={onPress}>
        <Image source={{ uri: song.thumbnailUrl }} style={styles.art} />
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={1}>
            {song.title}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {song.channel}
          </Text>
        </View>
      </Pressable>

      {onMorePress && (
        <Pressable
          style={styles.moreButton}
          onPress={onMorePress}
          accessibilityLabel={`More options for ${song.title}`}>
          <Feather name="more-horizontal" size={24} color={Colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  link: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 64,
  },
  art: {
    width: 52,
    height: 52,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceRaised,
  },
  text: {
    flex: 1,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  artist: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  moreButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});