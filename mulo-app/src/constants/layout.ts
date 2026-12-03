// Sizes shared by the root layout, the player and the Now Playing screen.
import { StatusBar } from 'react-native';

// Height of the Android status bar. The whole app sits below it.
export const STATUS_BAR_HEIGHT = StatusBar.currentHeight ?? 0;

// Height of the Now Playing header row (16 padding + 44 button + 16 padding)
export const NOW_PLAYING_HEADER_HEIGHT = 76;

// The video is full width, 16:9, and at least 200 px tall (ADR 2)
export function getVideoHeight(width: number) {
  return Math.max(200, Math.round((width * 9) / 16));
}