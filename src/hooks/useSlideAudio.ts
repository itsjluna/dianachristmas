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
// Strictly after the 230ms slide swipe settles — zero audio work runs during the swipe!
const SWIPE_HANDOFF_MS = 320;

function toSafeAudioUrl(rawPath: string): string {
  return rawPath
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : ''))
    .join('/');
}

/**
 * Ultra-low-overhead full-song looping background audio engine on ONE persistent HTMLAudioElement.
 * - Zero audio IPC / zero volume rAF loops during slide swipe transitions (matching audio-off 0-lag framerate).
 * - Uses coarse 3-step setTimeout fade-in instead of 60Hz rAF volume mutations (avoids Chromium WASAPI IPC stalls).
 * - Uses media fragment `#t=<sec>` + single seek so the browser fetches/decodes once at startSeconds without flushing 0:00.
 * - Cancels intermediate track loads on rapid tapping and keeps iOS Safari first-tap unlock synchronous.
 */
export function useSlideAudio(
  activeTrackSrc: string | undefined,
  fallbackTrackSrc?: string,
  suppressPlayback = false,
  activeStartSeconds = 0,
  nextTrackSrc?: string
): MusicController {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prefetchAudioRef = useRef<HTMLAudioElement | null>(null);
  const prefetchedSrcRef = useRef<string | null>(null);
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
  const [currentTrackSrc, setCurrentTrackSrc] = useState<string | null>(
    activeTrackSrc || fallbackTrackSrc || null
  );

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

  // Lightweight 3-step fade (3 calls total instead of 36+ 60Hz rAF audio.volume IPC calls!)
  const gentleFadeIn = useCallback(
    (audio: HTMLAudioElement) => {
      clearFades();
      audio.volume = 0.22;
      const t1 = window.setTimeout(() => {
        if (!audio.paused) audio.volume = 0.46;
      }, 90);
      const t2 = window.setTimeout(() => {
        if (!audio.paused) audio.volume = TARGET_VOLUME;
      }, 185);
      fadeTimersRef.current = [t1, t2];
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
      el.preload = 'auto';
      el.volume = TARGET_VOLUME;
      el.setAttribute('playsinline', 'true');

      el.addEventListener('loadedmetadata', () => {
        setAudioAvailable((prev) => (prev ? prev : true));
        applyPendingSeek(el);
      });
      el.addEventListener('canplay', () => {
        setAudioAvailable((prev) => (prev ? prev : true));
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
        setAudioAvailable((prev) => (prev ? prev : true));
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
      setCurrentTrackSrc((prev) => (prev === targetSrc ? prev : targetSrc));

      if (!targetSrc) {
        isSwitchingTrackRef.current = false;
        clearFades();
        audio.pause();
        setAudioAvailable(false);
        setIsPlaying(false);
        return;
      }

      // When muted / not playing, don't waste decoder or network resources switching MP3s
      if (!shouldPlay || mutedRef.current) {
        setAudioAvailable(true);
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
        audio.pause();

        const baseUrl = toSafeAudioUrl(targetSrc);
        const saved = savedPositionsRef.current.get(targetSrc);
        const resumeAt =
          saved !== undefined && saved >= safeStart ? saved : safeStart;

        loadedSrcRef.current = targetSrc;
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        pendingSeekRef.current = resumeAt > 0 ? { src: targetSrc, time: resumeAt } : null;

        // Media fragment #t=<sec> lets the browser seek directly on first fetch without decoding 0:00 first
        audio.src = resumeAt > 0 ? `${baseUrl}#t=${Math.floor(resumeAt)}` : baseUrl;
        setAudioAvailable((prev) => (prev ? prev : true));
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

  // Sync track & startSeconds when active slide changes (skip duplicate sync if debounced handoff is queued)
  useEffect(() => {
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

  // Quietly prefetch next slide's MP3 metadata well after all entrance animations settle
  useEffect(() => {
    const cleanNext = nextTrackSrc?.trim();
    if (
      mutedRef.current ||
      !unlockedRef.current ||
      !cleanNext ||
      cleanNext === loadedSrcRef.current ||
      cleanNext === prefetchedSrcRef.current
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (!prefetchAudioRef.current) {
        const pre = document.createElement('audio');
        pre.preload = 'metadata';
        pre.muted = true;
        prefetchAudioRef.current = pre;
      }
      prefetchedSrcRef.current = cleanNext;
      prefetchAudioRef.current.src = toSafeAudioUrl(cleanNext);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [nextTrackSrc]);

  useEffect(() => {
    return () => {
      clearFades();
      clearDeferredSwitch();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (prefetchAudioRef.current) {
        prefetchAudioRef.current.src = '';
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

      const resolvedTarget = resolveEffectiveTrack(trackSrc);
      const isSameTrack = resolvedTarget !== null && loadedSrcRef.current === resolvedTarget;

      // Same track, very first iOS unlock tap, or explicit button click -> run immediately
      if (!unlockedRef.current || immediate || isSameTrack) {
        unlockedRef.current = true;
        loadAndMaybePlay(trackSrc, true, false, startSeconds);
        return;
      }

      // Different song during slide swipe:
      // Touch ZERO audio properties during the 230ms visual swipe (exact same 0-lag profile as audio off!).
      // Swap cleanly once the swipe settles; rapid tapping cancels all intermediate swaps.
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
      loadAndMaybePlay(activeTrackSrc, true, false, activeStartSeconds);
    } else {
      mutedRef.current = true;
      setIsMuted(true);
      if (loadedSrcRef.current && !Number.isNaN(audio.currentTime)) {
        savedPositionsRef.current.set(loadedSrcRef.current, audio.currentTime);
      }
      audio.pause();
      setIsPlaying(false);
    }
  }, [activeTrackSrc, activeStartSeconds, clearDeferredSwitch, clearFades, getAudio, loadAndMaybePlay]);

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
