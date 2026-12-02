import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, FontSize, Spacing } from '@/constants/theme';

type PlaceholderScreenProps = {
  title: string;
  subtitle: string;
};

// Temporary screen. Each tab replaces this with its real content.
export default function PlaceholderScreen({ title, subtitle }: PlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.eyebrow}>MULO</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.md,
    backgroundColor: Colors.background,
  },
  eyebrow: {
    color: Colors.accent,
    fontSize: FontSize.tiny,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.title,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.body,
    marginTop: Spacing.xs,
  },
});