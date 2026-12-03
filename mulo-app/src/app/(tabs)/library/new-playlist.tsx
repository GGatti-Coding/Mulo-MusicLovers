// New Playlist screen: the form that creates a playlist in Supabase.
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import Chip from '@/components/chip';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { createPlaylist } from '@/services/playlists';
import { PlaylistVisibility } from '@/types';

const VISIBILITY_OPTIONS: { label: string; value: PlaylistVisibility }[] = [
  { label: 'Only me', value: 'me' },
  { label: 'Friends', value: 'friends' },
  { label: 'Everyone', value: 'everyone' },
];

export default function NewPlaylistScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<PlaylistVisibility>('me');
  const [friendsCanAdd, setFriendsCanAdd] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (name.trim() === '') {
      setError('Please enter a playlist name');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await createPlaylist({
        name: name.trim(),
        description: description.trim(),
        visibility,
        friendsCanAdd,
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setIsSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Pressable style={styles.backButton} onPress={() => router.back()} accessibilityLabel="Back to Library">
        <Feather name="arrow-left" size={24} color={Colors.text} />
      </Pressable>

      <Text style={styles.title}>New playlist</Text>
      <Text style={styles.subtitle}>Give your playlist a name and choose who can see it.</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Playlist name</Text>
        <TextInput
          style={styles.input}
          placeholder="Gym Mix"
          placeholderTextColor={Colors.textMuted}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="High-energy songs for workouts"
          placeholderTextColor={Colors.textMuted}
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.label}>Who can see it</Text>
        <View style={styles.chipRow}>
          {VISIBILITY_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={option.value === visibility}
              onPress={() => setVisibility(option.value)}
            />
          ))}
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Let friends add songs</Text>
          <Switch
            value={friendsCanAdd}
            onValueChange={setFriendsCanAdd}
            trackColor={{ false: Colors.border, true: Colors.primary }}
            thumbColor="#ffffff"
          />
        </View>

        {error !== '' && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.createButton} onPress={handleCreate} disabled={isSaving}>
          <Text style={styles.createButtonText}>
            {isSaving ? 'Creating...' : 'Create playlist'}
          </Text>
        </Pressable>
      </View>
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
  card: {
    padding: Spacing.md,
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
  input: {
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
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginBottom: 20,
  },
  toggleLabel: {
    color: Colors.text,
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  error: {
    color: Colors.text,
    fontSize: FontSize.small,
    marginBottom: Spacing.md,
  },
  createButton: {
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    color: Colors.onPrimary,
    fontSize: FontSize.body,
    fontWeight: 'bold',
  },
});