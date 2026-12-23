import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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

const TARGET_VOLUME = 0.7;
// Clean runway past the 230ms mobile slide glide so MediaCodec init never collides with swipe frames
const SWIPE_HANDOFF_MS = 320;
const IS_IOS =
  typeof navigator !== 'undefined' &&
  /iPad|iPhone|iPod/.test(navigator.userAgent);

function toSafeAudioUrl(rawPath: string): string {
  return rawPath
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : ''))
    .join('/');
}

/**
 * Mobile-optimized single-element full-song looping background audio engine:
 * - Strictly ONE HTMLAudioElement (zero dual-decoder hardware codec contention on mobile).
 * - ZERO React state updates / re-renders when switching songs between slides (derives currentTrackSrc).
 * - Single native src swap (no separate pause -> AudioSession teardown -> play cycle).
 * - Zero audio IPC during the 230ms visual swipe, with #t=<sec> direct seeking.
 */
export function useSlideAudio(
  activeTrackSrc: string | undefined,
  fallbackTrackSrc?: string,
  suppressPlayback = false,
  activeStartSeconds = 0
): MusicController {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);
  const savedPositionsRef = useRef<Map<string, number>>(new Map());
  const pendingSeekRef = useRef<{ src: string; time: number } | null>(null);
  const lastStartSecRef = useRef<{ src: string | null; start: number }>({
    src: null,
    start: 0,
  });
  const fadeTimersRef = useRef<number[]>([]);
  const deferredSwitchRef = useRef<number | null>(null);
  const isSwitchingTrackRef = useRef<boolean>(false);
  const unlockedRef = useRef<boolean>(false);
  const mutedRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(
    Boolean(activeTrackSrc || fallbackTrackSrc)
  );
  // Only set when user manually picks an alternate song on the same slide (e.g. Christmas Songs)
  const [manualOverrideSrc, setManualOverrideSrc] = useState<string | null>(null);

  const clearFades = useCallback(() => {
    for (const id of fadeTimersRef.current) {
      window.clearTimeout(id);
    }
    fadeTimersRef.current = [];
  }, []);

  const clearDeferredSwitch = useCallback(() => {
    if (deferredSwitchRef.current !== null) {
      window.clearTimeout(deferredSwitchRef.current);
      deferredSwitchRef.current = null;
    }
  }, []);

  const gentleFadeIn = useCallback(
    (audio: HTMLAudioElement) => {
      clearFades();
      // iOS Safari ignores HTMLAudioElement.volume (always 1.0) — skip useless IPC calls on iPhone/iPad
      if (IS_IOS) return;
      audio.volume = 0.3;
      const t1 = window.setTimeout(() => {
        if (!audio.paused) audio.volume = TARGET_VOLUME;
      }, 140);
      fadeTimersRef.current = [t1];
    },
    [clearFades]
  );

  const applyPendingSeek = useCallback((el: HTMLAudioElement) => {
    const pending = pendingSeekRef.current;
    if (!pending || loadedSrcRef.current !== pending.src) return;
    if (el.readyState < 1) return;

    const maxTime =
      Number.isFinite(el.duration) && el.duration > 1
        ? el.duration - 0.5
        : pending.time;
    const clamped = Math.max(0, Math.min(pending.time, maxTime));

    try {
      if (Math.abs(el.currentTime - clamped) > 0.8) {
        el.currentTime = clamped;
      }
      if (Math.abs(el.currentTime - clamped) <= 1.4 || clamped === 0) {
        pendingSeekRef.current = null;
      }
    } catch {
      // Wait for canplay if stream isn't seekable yet
    }
  }, []);

  const getAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const el = document.createElement('audio');
      el.loop = true;
      // 'metadata' avoids greedy multi-MB mobile download bursts while still streaming smoothly on play()
      el.preload = 'metadata';
      el.volume = TARGET_VOLUME;
      el.setAttribute('playsinline', 'true');

      el.addEventListener('loadedmetadata', () => {
        setAudioAvailable((prev) => (prev ? prev : true));
        applyPendingSeek(el);
      });
      el.addEventListener('canplay', () => {
        applyPendingSeek(el);
      });
      el.addEventListener('playing', () => {
        isSwitchingTrackRef.current = false;
        setAudioAvailable((prev) => (prev ? prev : true));
        setIsPlaying((prev) => (prev ? prev : true));
        applyPendingSeek(el);
      });
      el.addEventListener('play', () => {
        isSwitchingTrackRef.current = false;
        setIsPlaying((prev) => (prev ? prev : true));
      });
      el.addEventListener('pause', () => {
        if (!isSwitchingTrackRef.current) {
          setIsPlaying((prev) => (prev ? false : prev));
        }
      });
      el.addEventListener('ended', () => {
        if (!mutedRef.current && unlockedRef.current) {
          pendingSeekRef.current = null;
          el.currentTime = 0;
          el.play().catch(() => {});
        }
      });
      el.addEventListener('error', () => {
        isSwitchingTrackRef.current = false;
        setAudioAvailable(false);
        setIsPlaying(false);
      });

      audioRef.current = el;
    }
    return audioRef.current;
  }, [applyPendingSeek]);

  const resolveEffectiveTrack = useCallback(
    (slideTrack: string | undefined): string | null => {
      if (slideTrack && slideTrack.trim().length > 0) {
        return slideTrack.trim();
      }
      if (loadedSrcRef.current) {
        return loadedSrcRef.current;
      }
      return fallbackTrackSrc || null;
    },
    [fallbackTrackSrc]
  );

  const loadAndMaybePlay = useCallback(
    (
      slideTrack: string | undefined,
      shouldPlay: boolean,
      suppress = false,
      startSeconds = 0
    ) => {
      const audio = getAudio();

      if (suppress) {
        isSwitchingTrackRef.current = false;
        clearFades();
        if (loadedSrcRef.current && !Number.isNaN(audio.currentTime)) {
          savedPositionsRef.current.set(loadedSrcRef.current, audio.currentTime);
        }
        audio.pause();
        setIsPlaying(false);
        return;
      }

      const targetSrc = resolveEffectiveTrack(slideTrack);

      if (!targetSrc) {
        isSwitchingTrackRef.current = false;
        clearFades();
        audio.pause();
        setAudioAvailable(false);
        setIsPlaying(false);
        return;
      }

      if (!shouldPlay || mutedRef.current) {
        setAudioAvailable((prev) => (prev ? prev : true));
        return;
      }

      const safeStart = Math.max(0, Number.isFinite(startSeconds) ? startSeconds : 0);
      const isSameTrack = loadedSrcRef.current === targetSrc;
      const startMarkChanged =
        isSameTrack &&
        Boolean(slideTrack && slideTrack.trim().length > 0) &&
        lastStartSecRef.current.src === targetSrc &&
        lastStartSecRef.current.start !== safeStart;

      if (!isSameTrack) {
        if (loadedSrcRef.current && !Number.isNaN(audio.currentTime) && audio.currentTime > 0) {
          savedPositionsRef.current.set(loadedSrcRef.current, audio.currentTime);
        }

        isSwitchingTrackRef.current = true;
        clearFades();

        const baseUrl = toSafeAudioUrl(targetSrc);
        const saved = savedPositionsRef.current.get(targetSrc);
        const resumeAt =
          saved !== undefined && saved >= safeStart ? saved : safeStart;

        loadedSrcRef.current = targetSrc;
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        pendingSeekRef.current = resumeAt > 0 ? { src: targetSrc, time: resumeAt } : null;

        // Direct src reassignment transitions the mobile media session in one step (no separate pause teardown)
        audio.src = resumeAt > 0 ? `${baseUrl}#t=${Math.floor(resumeAt)}` : baseUrl;
      } else if (startMarkChanged) {
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        savedPositionsRef.current.delete(targetSrc);
        pendingSeekRef.current = { src: targetSrc, time: safeStart };
        applyPendingSeek(audio);
      }

      unlockedRef.current = true;
      if (!isSameTrack || audio.paused) {
        gentleFadeIn(audio);
        audio
          .play()
          .then(() => {
            isSwitchingTrackRef.current = false;
            setAudioAvailable((prev) => (prev ? prev : true));
            setIsPlaying((prev) => (prev ? prev : true));
            applyPendingSeek(audio);
          })
          .catch(() => {
            isSwitchingTrackRef.current = false;
            clearFades();
            setIsPlaying(false);
          });
      } else if (audio.volume < TARGET_VOLUME) {
        audio.volume = TARGET_VOLUME;
      }
    },
    [applyPendingSeek, clearFades, gentleFadeIn, getAudio, resolveEffectiveTrack]
  );

  // Reset manual override when slide changes; skip duplicate sync when deferred switch is already queued
  useEffect(() => {
    setManualOverrideSrc(null);
    if (deferredSwitchRef.current !== null && !suppressPlayback) {
      return;
    }
    loadAndMaybePlay(
      activeTrackSrc,
      unlockedRef.current && !mutedRef.current,
      suppressPlayback,
      activeStartSeconds
    );
  }, [activeTrackSrc, suppressPlayback, activeStartSeconds, loadAndMaybePlay]);

  useEffect(() => {
    return () => {
      clearFades();
      clearDeferredSwitch();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [clearFades, clearDeferredSwitch]);

  const startPlayback = useCallback(() => {
    clearDeferredSwitch();
    if (mutedRef.current || suppressPlayback) return;
    unlockedRef.current = true;
    loadAndMaybePlay(activeTrackSrc, true, false, activeStartSeconds);
  }, [activeTrackSrc, activeStartSeconds, suppressPlayback, clearDeferredSwitch, loadAndMaybePlay]);

  const seekTo = useCallback(
    (seconds: number) => {
      clearDeferredSwitch();
      const audio = getAudio();
      const targetSrc = loadedSrcRef.current;
      if (!targetSrc) return;
      const safeSec = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
      savedPositionsRef.current.set(targetSrc, safeSec);
      lastStartSecRef.current = { src: targetSrc, start: safeSec };
      pendingSeekRef.current = { src: targetSrc, time: safeSec };
      applyPendingSeek(audio);
      if (audio.paused && !mutedRef.current) {
        unlockedRef.current = true;
        gentleFadeIn(audio);
        audio
          .play()
          .then(() => {
            applyPendingSeek(audio);
          })
          .catch(() => {});
      }
    },
    [applyPendingSeek, clearDeferredSwitch, gentleFadeIn, getAudio]
  );

  const playTrackImmediately = useCallback(
    (
      trackSrc: string | undefined,
      suppress = false,
      startSeconds = 0,
      immediate = false
    ) => {
      clearDeferredSwitch();
      if (suppress) {
        loadAndMaybePlay(undefined, false, true, 0);
        return;
      }
      if (mutedRef.current) return;

      if (immediate && trackSrc) {
        setManualOverrideSrc(trackSrc);
      }

      const resolvedTarget = resolveEffectiveTrack(trackSrc);
      const isSameTrack = resolvedTarget !== null && loadedSrcRef.current === resolvedTarget;

      if (!unlockedRef.current || immediate || isSameTrack) {
        unlockedRef.current = true;
        loadAndMaybePlay(trackSrc, true, false, startSeconds);
        return;
      }

      // Zero audio calls and zero React re-renders during the 230ms mobile swipe!
      deferredSwitchRef.current = window.setTimeout(() => {
        deferredSwitchRef.current = null;
        loadAndMaybePlay(trackSrc, true, false, startSeconds);
      }, SWIPE_HANDOFF_MS);
    },
    [clearDeferredSwitch, loadAndMaybePlay, resolveEffectiveTrack]
  );

  const togglePlay = useCallback(() => {
    clearDeferredSwitch();
    clearFades();
    const audio = getAudio();

    if (audio.paused) {
      mutedRef.current = false;
      unlockedRef.current = true;
      setIsMuted(false);
      loadAndMaybePlay(manualOverrideSrc ?? activeTrackSrc, true, false, activeStartSeconds);
    } else {
      mutedRef.current = true;
      setIsMuted(true);
      if (loadedSrcRef.current && !Number.isNaN(audio.currentTime)) {
        savedPositionsRef.current.set(loadedSrcRef.current, audio.currentTime);
      }
      audio.pause();
      setIsPlaying(false);
    }
  }, [
    activeTrackSrc,
    activeStartSeconds,
    clearDeferredSwitch,
    clearFades,
    getAudio,
    loadAndMaybePlay,
    manualOverrideSrc,
  ]);

  const currentTrackSrc =
    manualOverrideSrc ?? activeTrackSrc ?? loadedSrcRef.current ?? fallbackTrackSrc ?? null;

  return useMemo(
    () => ({
      isPlaying,
      isMuted,
      audioAvailable,
      currentTrackSrc,
      togglePlay,
      startPlayback,
      seekTo,
      playTrackImmediately,
    }),
    [
      isPlaying,
      isMuted,
      audioAvailable,
      currentTrackSrc,
      togglePlay,
      startPlayback,
      seekTo,
      playTrackImmediately,
    ]
  );
}
