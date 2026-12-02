// Shared page header: "MULO" label, title, optional subtitle and the profile button.
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Spacing } from '@/constants/theme';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
};

export default function PageHeader({ title, subtitle }: PageHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.textBlock}>
        <Text style={styles.eyebrow}>MULO</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <Pressable
        style={styles.iconButton}
        onPress={() => router.push('/profile')}
        accessibilityLabel="Profile">
        <Feather name="user" size={24} color={Colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  textBlock: {
    flex: 1,
  },
  eyebrow: {
    color: Colors.accent,
    fontSize: FontSize.tiny,
    fontWeight: 'bold',
    letterSpacing: 1.4,
    marginBottom: Spacing.xs,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.title,
    fontWeight: 'bold',
    lineHeight: 34,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.body,
    marginTop: Spacing.xs,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
});