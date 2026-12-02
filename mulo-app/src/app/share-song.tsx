// Share a song with the community. Placeholder until the real screen is built.
import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize } from '@/constants/theme';

export default function ShareSongScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Share a song</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.heading,
  },
});