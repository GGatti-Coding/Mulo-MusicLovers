// A filter chip. The selected one is purple.
import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export default function Chip({ label, selected = false, onPress }: ChipProps) {
  return (
    <Pressable style={[styles.chip, selected && styles.chipSelected]} onPress={onPress}>
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: Colors.primary,
  },
  label: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  labelSelected: {
    color: Colors.onPrimary,
    fontWeight: '600',
  },
});