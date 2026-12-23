import { useCallback, useEffect, useRef, useState } from 'react';

export interface MusicController {
  isPlaying: boolean;
  audioAvailable: boolean;
  togglePlay: () => void;
  startPlayback: () => void;
}

export function useBackgroundMusic(audioSrc: string): MusicController {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(false);

  useEffect(() => {
    const audio = new Audio(audioSrc);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0.65;
    audioRef.current = audio;

    const handleCanPlay = () => setAudioAvailable(true);
    const handleError = () => {
      setAudioAvailable(false);
      setIsPlaying(false);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('canplaythrough', handleCanPlay);
    audio.addEventListener('loadeddata', handleCanPlay);
    audio.addEventListener('error', handleError);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.pause();
      audio.removeEventListener('canplaythrough', handleCanPlay);
      audio.removeEventListener('loadeddata', handleCanPlay);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audioRef.current = null;
    };
  }, [audioSrc]);

  const startPlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audioAvailable) return;
    audio.play().catch(() => {
      setIsPlaying(false);
    });
  }, [audioAvailable]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audioAvailable) return;
    if (audio.paused) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [audioAvailable]);

  return { isPlaying, audioAvailable, togglePlay, startPlayback };
}
