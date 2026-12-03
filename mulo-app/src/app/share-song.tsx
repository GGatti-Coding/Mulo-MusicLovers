// Share Song screen: pick a song, add a short message, and post it to Community.
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  View,
} from 'react-native';

import SongRow from '@/components/song-row';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { shareSong } from '@/services/community';
import { searchSongs } from '@/services/youtube';
import { Song } from '@/types';

export default function ShareSongScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [selected, setSelected] = useState<Song | null>(null);
  const [message, setMessage] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch() {
    if (query.trim() === '') {
      return;
    }
    setError('');
    setIsSearching(true);
    try {
      setResults(await searchSongs(query.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
    setIsSearching(false);
  }

  function handleSelect(song: Song) {
    setSelected(song);
    setResults([]);
  }

  async function handleShare() {
    if (!selected) {
      return;
    }
    setError('');
    setIsSharing(true);
    try {
      await shareSong(selected, message.trim());
      ToastAndroid.show('Song shared', ToastAndroid.SHORT);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setIsSharing(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Pressable style={styles.backButton} onPress={() => router.back()} accessibilityLabel="Back to Community">
        <Feather name="arrow-left" size={24} color={Colors.text} />
      </Pressable>

      <Text style={styles.title}>Share a song</Text>
      <Text style={styles.subtitle}>Pick a song and add a short message.</Text>

      {/* Step 1: find a song */}
      <View style={styles.searchField}>
        <Feather name="search" size={20} color={Colors.textMuted} />
        <TextInput
          style={styles.input}
          placeholder="Search for a song"
          placeholderTextColor={Colors.textMuted}
          returnKeyType="search"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
        />
      </View>

      {isSearching && <ActivityIndicator color={Colors.accent} />}
      {results.map((song) => (
        <SongRow key={song.id} song={song} onPress={() => handleSelect(song)} />
      ))}

      {/* Step 2: the chosen song and the message */}
      {selected && (
        <View style={styles.card}>
          <Text style={styles.label}>Song to share (tap it to change)</Text>
          <SongRow song={selected} onPress={() => setSelected(null)} />

          <Text style={styles.label}>Message (optional)</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Perfect for the drive home."
            placeholderTextColor={Colors.textMuted}
            maxLength={140}
            value={message}
            onChangeText={setMessage}
          />

          <Pressable style={styles.shareButton} onPress={handleShare} disabled={isSharing}>
            <Text style={styles.shareButtonText}>{isSharing ? 'Sharing...' : 'Share'}</Text>
          </Pressable>
        </View>
      )}

      {error !== '' && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.title,
    fontWeight: 'bold',
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.body,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surfaceRaised,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.body,
    paddingVertical: 0,
  },
  card: {
    padding: Spacing.md,
    marginTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.lg,
  },
  label: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  messageInput: {
    minHeight: 52,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surfaceRaised,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    color: Colors.text,
    fontSize: FontSize.body,
    marginBottom: Spacing.md,
  },
  shareButton: {
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButtonText: {
    color: Colors.onPrimary,
    fontSize: FontSize.body,
    fontWeight: 'bold',
  },
  error: {
    color: Colors.text,
    fontSize: FontSize.small,
    marginTop: Spacing.md,
  },
});