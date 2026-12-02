// Holds the current song and queue so every screen can use the same player.
import { createContext, ReactNode, useContext, useState } from 'react';

import { Song } from '@/types';

type PlayerContextType = {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  playSong: (song: Song, newQueue?: Song[]) => void;
  playNext: () => void;
  playPrevious: () => void;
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

  // Where the current song sits in the queue (-1 if it isn't in there)
  function getCurrentIndex() {
    if (!currentSong) {
      return -1;
    }
    return queue.findIndex((song) => song.id === currentSong.id);
  }

  function playNext() {
    const index = getCurrentIndex();
    if (index === -1) {
      return;
    }
    const nextSong = queue[index + 1];
    if (nextSong) {
      setCurrentSong(nextSong);
      setIsPlaying(true);
    } else {
      // End of the queue, so stop
      setIsPlaying(false);
    }
  }

  function playPrevious() {
    const index = getCurrentIndex();
    if (index === -1) {
      return;
    }
    const previousSong = queue[index - 1];
    if (previousSong) {
      setCurrentSong(previousSong);
      setIsPlaying(true);
    }
  }

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
        isPlaying,
        playSong,
        playNext,
        playPrevious,
        setIsPlaying,
      }}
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