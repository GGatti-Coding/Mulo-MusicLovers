// Holds the current song and queue so every screen can use the same player.
import { createContext, ReactNode, useContext, useState } from 'react';

import { Song } from '@/types';

type PlayerContextType = {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  playSong: (song: Song, newQueue?: Song[]) => void;
  setIsPlaying: (playing: boolean) => void;
};

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);

  function playSong(song: Song, newQueue?: Song[]) {
    setCurrentSong(song);
    if (newQueue) {
      setQueue(newQueue);
    }
    setIsPlaying(true);
  }

  return (
    <PlayerContext.Provider
      value={{ currentSong, queue, isPlaying, playSong, setIsPlaying }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used inside a PlayerProvider');
  }
  return context;
}