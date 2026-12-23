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
// Strictly greater than the 230ms GPU slide swipe so MP3 teardown/seek NEVER runs mid-animation!
const SWIPE_HANDOFF_MS = 260;

function toSafeAudioUrl(rawPath: string): string {
  return rawPath
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : ''))
    .join('/');
}

/**
 * High-performance full-song looping background audio engine on ONE persistent HTMLAudioElement.
 * - Keeps the 240ms slide swipe transition 100% free of audio teardown & React re-render stalls:
 *   fades the outgoing song smoothly, debounces rapid slide taps, and swaps MP3s cleanly
 *   right as the slide lands (while still unlocking synchronously on the very first tap for iOS Safari).
 * - Silently prefetches the next slide's MP3 metadata into browser cache so startSeconds seeking is instant.
 * - Reliably honors `startSeconds`, remembers playback positions, and loops seamlessly.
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
  const fadeRafRef = useRef<number | null>(null);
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

  const clearFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const clearDeferredSwitch = useCallback(() => {
    if (deferredSwitchRef.current !== null) {
      window.clearTimeout(deferredSwitchRef.current);
      deferredSwitchRef.current = null;
    }
  }, []);

  const rampVolume = useCallback(
    (audio: HTMLAudioElement, targetVol: number, durationMs = 260, onDone?: () => void) => {
      clearFade();
      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          if (onDone) onDone();
        }
      };
      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [clearFade]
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
      if (Math.abs(el.currentTime - clamped) > 0.6) {
        el.currentTime = clamped;
      }
      if (Math.abs(el.currentTime - clamped) <= 1.2 || clamped === 0) {
        pendingSeekRef.current = null;
      }
    } catch {
      // Wait for canplay event if stream isn't seekable yet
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
        // Suppress intermediate React re-render while actively swapping from Song A -> Song B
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
        clearFade();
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
        clearFade();
        audio.pause();
        setAudioAvailable(false);
        setIsPlaying(false);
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

        isSwitchingTrackRef.current = shouldPlay && !mutedRef.current;
        clearFade();
        audio.pause();

        const safeUrl = toSafeAudioUrl(targetSrc);
        const saved = savedPositionsRef.current.get(targetSrc);
        const resumeAt =
          saved !== undefined && saved >= safeStart ? saved : safeStart;

        loadedSrcRef.current = targetSrc;
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        pendingSeekRef.current = resumeAt > 0 ? { src: targetSrc, time: resumeAt } : null;

        // Assigning src automatically initiates loading (avoiding redundant double-reset via audio.load())
        audio.src = safeUrl;
        setAudioAvailable((prev) => (prev ? prev : true));
      } else if (startMarkChanged) {
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        savedPositionsRef.current.delete(targetSrc);
        pendingSeekRef.current = { src: targetSrc, time: safeStart };
        applyPendingSeek(audio);
      }

      if (shouldPlay && !mutedRef.current) {
        unlockedRef.current = true;
        if (!isSameTrack || audio.paused) {
          audio.volume = isSameTrack && audio.volume > 0.1 ? audio.volume : 0.06;
          audio
            .play()
            .then(() => {
              isSwitchingTrackRef.current = false;
              setAudioAvailable((prev) => (prev ? prev : true));
              setIsPlaying((prev) => (prev ? prev : true));
              applyPendingSeek(audio);
              rampVolume(audio, TARGET_VOLUME, 280);
            })
            .catch(() => {
              isSwitchingTrackRef.current = false;
              setIsPlaying(false);
            });
        } else if (audio.volume < TARGET_VOLUME) {
          rampVolume(audio, TARGET_VOLUME, 220);
        }
      } else {
        isSwitchingTrackRef.current = false;
      }
    },
    [applyPendingSeek, clearFade, getAudio, rampVolume, resolveEffectiveTrack]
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

  // Warm-prefetch the upcoming slide's MP3 header/metadata quietly after the current slide settles
  useEffect(() => {
    const cleanNext = nextTrackSrc?.trim();
    if (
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
    }, 900);

    return () => window.clearTimeout(timer);
  }, [nextTrackSrc]);

  useEffect(() => {
    return () => {
      clearFade();
      clearDeferredSwitch();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (prefetchAudioRef.current) {
        prefetchAudioRef.current.src = '';
      }
    };
  }, [clearFade, clearDeferredSwitch]);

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
        audio
          .play()
          .then(() => {
            applyPendingSeek(audio);
            rampVolume(audio, TARGET_VOLUME, 240);
          })
          .catch(() => {});
      }
    },
    [applyPendingSeek, clearDeferredSwitch, getAudio, rampVolume]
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

      // Same track or first unlock or explicit button click -> handle cleanly without waiting
      if (!unlockedRef.current || immediate || isSameTrack) {
        unlockedRef.current = true;
        loadAndMaybePlay(trackSrc, true, false, startSeconds);
        return;
      }

      // Different song during slide navigation:
      // 1) Gently dip outgoing song volume during the 240ms visual swipe (zero DOM/decoder churn)
      // 2) Debounce rapid taps & swap MP3 cleanly right as the swipe finishes landing!
      const audio = audioRef.current;
      if (audio && !audio.paused && audio.volume > 0.08) {
        rampVolume(audio, 0.05, 220);
      }

      deferredSwitchRef.current = window.setTimeout(() => {
        deferredSwitchRef.current = null;
        loadAndMaybePlay(trackSrc, true, false, startSeconds);
      }, SWIPE_HANDOFF_MS);
    },
    [clearDeferredSwitch, loadAndMaybePlay, rampVolume, resolveEffectiveTrack]
  );

  const togglePlay = useCallback(() => {
    clearDeferredSwitch();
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
      rampVolume(audio, 0, 180, () => {
        audio.pause();
        setIsPlaying(false);
      });
    }
  }, [activeTrackSrc, activeStartSeconds, clearDeferredSwitch, getAudio, loadAndMaybePlay, rampVolume]);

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
