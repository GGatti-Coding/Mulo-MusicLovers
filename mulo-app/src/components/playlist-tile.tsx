// A playlist tile for the Home screen: coloured art, name and song count.
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, CoverColors, FontSize, Radius, Spacing } from '@/constants/theme';
import { Playlist } from '@/types';

type PlaylistTileProps = {
  playlist: Playlist;
  colorIndex: number;
  onPress: () => void;
};

export default function PlaylistTile({ playlist, colorIndex, onPress }: PlaylistTileProps) {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <View style={[styles.art, { backgroundColor: CoverColors[colorIndex % CoverColors.length] }]}>
        <Feather name="music" size={28} color="#ffffff" />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {playlist.name}
      </Text>
      <Text style={styles.meta}>
        {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: '48%',
    marginBottom: Spacing.md,
  },
  art: {
    height: 100,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  meta: {
    color: Colors.textMuted,
    fontSize: 14,
  },
});