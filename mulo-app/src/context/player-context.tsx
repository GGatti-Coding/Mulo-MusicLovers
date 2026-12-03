// Holds the current song, queue and playback state so every screen can use the same player.
import { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react';

import { Song } from '@/types';

export type RepeatMode = 'off' | 'all' | 'one';

// The actions the real YouTube player offers. The player registers them here.
type PlayerControls = {
  play: () => void;
  pause: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
};

type Progress = {
  currentTime: number;
  duration: number;
};

type PlayerContextType = {
  currentSong: Song | null;
  queue: Song[];
  queueName: string;
  isPlaying: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  playSong: (song: Song, newQueue?: Song[], sourceName?: string) => void;
  playNext: () => void;
  playPrevious: () => void;
  togglePlayPause: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  setIsPlaying: (playing: boolean) => void;
  stopPlayer: () => void;
  registerControls: (controls: PlayerControls | null) => void;
};

const PlayerContext = createContext<PlayerContextType | null>(null);

// Progress changes every second, so it lives in its own context.
// That way only the screens that show it update that often.
type ProgressContextType = {
  progress: Progress;
  setProgress: (progress: Progress) => void;
};

const ProgressContext = createContext<ProgressContextType | null>(null);

function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>({ currentTime: 0, duration: 0 });

  return (
    <ProgressContext.Provider value={{ progress, setProgress }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [queueName, setQueueName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const controlsRef = useRef<PlayerControls | null>(null);

  const registerControls = useCallback((controls: PlayerControls | null) => {
    controlsRef.current = controls;
  }, []);

  function playSong(song: Song, newQueue?: Song[], sourceName?: string) {
    setCurrentSong(song);
    if (newQueue) {
      setQueue(newQueue);
      setQueueName(sourceName ?? '');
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
    if (!currentSong || queue.length === 0) {
      return;
    }
    const index = getCurrentIndex();

    // Shuffle: pick any other song in the queue
    if (isShuffle && queue.length > 1) {
      let randomIndex = index;
      while (randomIndex === index) {
        randomIndex = Math.floor(Math.random() * queue.length);
      }
      setCurrentSong(queue[randomIndex]);
      setIsPlaying(true);
      return;
    }

    const nextSong = queue[index + 1];
    if (nextSong) {
      setCurrentSong(nextSong);
      setIsPlaying(true);
    } else if (repeatMode === 'all') {
      // End of the queue with repeat on: start again from the top
      setCurrentSong(queue[0]);
      setIsPlaying(true);
    }
  }

  function playPrevious() {
    const previousSong = queue[getCurrentIndex() - 1];
    if (previousSong) {
      setCurrentSong(previousSong);
      setIsPlaying(true);
    } else {
      // Already on the first song, so just start it again
      controlsRef.current?.seekTo(0);
    }
  }

  function togglePlayPause() {
    if (isPlaying) {
      controlsRef.current?.pause();
    } else {
      controlsRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  }

  function toggleShuffle() {
    setIsShuffle(!isShuffle);
  }

  // Repeat goes off, then all, then one, then back to off
  function cycleRepeat() {
    if (repeatMode === 'off') {
      setRepeatMode('all');
    } else if (repeatMode === 'all') {
      setRepeatMode('one');
    } else {
      setRepeatMode('off');
    }
  }

  function seekTo(seconds: number) {
    controlsRef.current?.seekTo(seconds);
  }

  function setVolume(volume: number) {
    controlsRef.current?.setVolume(volume);
  }

  // Used when signing out, so the music stops
  function stopPlayer() {
    setCurrentSong(null);
    setQueue([]);
    setQueueName('');
    setIsPlaying(false);
  }

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
        queueName,
        isPlaying,
        isShuffle,
        repeatMode,
        playSong,
        playNext,
        playPrevious,
        togglePlayPause,
        toggleShuffle,
        cycleRepeat,
        seekTo,
        setVolume,
        setIsPlaying,
        stopPlayer,
        registerControls,
      }}
    >
      <ProgressProvider>{children}</ProgressProvider>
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

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used inside a PlayerProvider');
  }
  return context;
}