// Tells the app whether the phone currently has an internet connection.
import { useNetworkState } from 'expo-network';

export function useNetworkStatus() {
  const state = useNetworkState();

  // Only say offline when we know for sure (the values are undefined at first)
  const isOffline = state.isConnected === false || state.isInternetReachable === false;

  return { isOffline };
}