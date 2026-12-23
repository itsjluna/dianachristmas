import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { audioEngine } from '../utils/audioEngine';

export interface MusicController {
  isPlaying: boolean;
  isMuted: boolean;
  audioAvailable: boolean;
  currentTrackSrc: string | null;
  togglePlay: () => void;
  startPlayback: () => void;
  seekTo: (seconds: number) => void;
  playTrackImmediately: (
    trackSrc: string | undefined,
    suppress?: boolean,
    startSeconds?: number,
    immediate?: boolean
  ) => void;
}

/**
 * Lightweight reactive subscriber hook for components that actually display audio state
 * (bottom-left volume button, OurSongSlide, ChristmasSongsSlide).
 * StoryShell itself calls audioEngine imperatively so audio state ticks NEVER re-render StoryShell!
 */
export function useAudioState(
  activeTrackSrc?: string,
  activeStartSeconds = 0
): MusicController {
  const snap = useSyncExternalStore(audioEngine.subscribe, audioEngine.getSnapshot);

  const togglePlay = useCallback(() => {
    audioEngine.togglePlay(activeTrackSrc, activeStartSeconds);
  }, [activeTrackSrc, activeStartSeconds]);

  const startPlayback = useCallback(() => {
    audioEngine.startPlayback();
  }, []);

  const seekTo = useCallback((sec: number) => {
    audioEngine.seekTo(sec);
  }, []);

  const playTrackImmediately = useCallback(
    (
      trackSrc: string | undefined,
      suppress = false,
      startSeconds = 0,
      immediate = false
    ) => {
      audioEngine.requestTrack(trackSrc, suppress, startSeconds, immediate);
    },
    []
  );

  return useMemo(
    () => ({
      isPlaying: snap.isPlaying,
      isMuted: snap.isMuted,
      audioAvailable: snap.audioAvailable,
      currentTrackSrc: snap.currentTrackSrc,
      togglePlay,
      startPlayback,
      seekTo,
      playTrackImmediately,
    }),
    [
      snap.isPlaying,
      snap.isMuted,
      snap.audioAvailable,
      snap.currentTrackSrc,
      togglePlay,
      startPlayback,
      seekTo,
      playTrackImmediately,
    ]
  );
}
