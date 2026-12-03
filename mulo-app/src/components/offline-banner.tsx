// A bar shown under the player when the phone has no internet.
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/use-network-status';

export default function OfflineBanner() {
  const { isOffline } = useNetworkStatus();

  if (!isOffline) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <Feather name="wifi-off" size={18} color={Colors.warning} />
      <Text style={styles.text}>You are offline. Searching, sharing and playing need internet.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surfaceRaised,
  },
  text: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.small,
  },
});