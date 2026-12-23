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
    startSeconds?: number
  ) => void;
}

const TARGET_VOLUME = 0.7;

function toSafeAudioUrl(rawPath: string): string {
  return rawPath
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : ''))
    .join('/');
}

/**
 * Full-song looping background audio engine built on ONE persistent HTMLAudioElement.
 * - Reliably honors `startSeconds` across loadedmetadata, canplay, and play() resolution
 *   (handling byte-range MP3 streams on Vite dev & Vercel CDN without resetting to 0:00).
 * - Updates live when editing `Start At (seconds)` in the Dev Slide Editor.
 * - Remembers each track's playback position when switching away and returning.
 * - Keeps the current song playing seamlessly on slides with empty `slideAudio[id]`.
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
  const fadeRafRef = useRef<number | null>(null);
  const deferredSwitchRef = useRef<number | null>(null);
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
    (audio: HTMLAudioElement, targetVol: number, durationMs = 280, onDone?: () => void) => {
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
      // Clear pending once audio has accepted the seek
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
        setAudioAvailable(true);
        applyPendingSeek(el);
      });
      el.addEventListener('canplay', () => {
        setAudioAvailable(true);
        applyPendingSeek(el);
      });
      el.addEventListener('playing', () => {
        setAudioAvailable(true);
        setIsPlaying(true);
        applyPendingSeek(el);
      });
      el.addEventListener('play', () => {
        setAudioAvailable(true);
        setIsPlaying(true);
      });
      el.addEventListener('pause', () => {
        setIsPlaying(false);
      });
      el.addEventListener('ended', () => {
        if (!mutedRef.current && unlockedRef.current) {
          pendingSeekRef.current = null;
          el.currentTime = 0;
          el.play().catch(() => {});
        }
      });
      el.addEventListener('error', () => {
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
        clearFade();
        if (loadedSrcRef.current && !Number.isNaN(audio.currentTime)) {
          savedPositionsRef.current.set(loadedSrcRef.current, audio.currentTime);
        }
        audio.pause();
        setIsPlaying(false);
        return;
      }

      const targetSrc = resolveEffectiveTrack(slideTrack);
      setCurrentTrackSrc(targetSrc);

      if (!targetSrc) {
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

        clearFade();
        audio.pause();

        const safeUrl = toSafeAudioUrl(targetSrc);
        const saved = savedPositionsRef.current.get(targetSrc);
        // Respect explicit startSeconds if this is the first play or saved position was before it
        const resumeAt =
          saved !== undefined && saved >= safeStart ? saved : safeStart;

        loadedSrcRef.current = targetSrc;
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        pendingSeekRef.current = resumeAt > 0 ? { src: targetSrc, time: resumeAt } : null;

        audio.src = safeUrl;
        audio.load();
        setAudioAvailable(true);
      } else if (startMarkChanged) {
        // Live update when tuning "Start At (seconds)" on the currently active slide!
        lastStartSecRef.current = { src: targetSrc, start: safeStart };
        savedPositionsRef.current.delete(targetSrc);
        pendingSeekRef.current = { src: targetSrc, time: safeStart };
        applyPendingSeek(audio);
      }

      if (shouldPlay && !mutedRef.current) {
        unlockedRef.current = true;
        if (!isSameTrack || audio.paused) {
          audio.volume = isSameTrack && audio.volume > 0.1 ? audio.volume : 0.08;
          audio
            .play()
            .then(() => {
              setAudioAvailable(true);
              setIsPlaying(true);
              applyPendingSeek(audio);
              rampVolume(audio, TARGET_VOLUME, 320);
            })
            .catch(() => {
              setIsPlaying(false);
            });
        } else if (audio.volume < TARGET_VOLUME) {
          rampVolume(audio, TARGET_VOLUME, 240);
        }
      }
    },
    [applyPendingSeek, clearFade, getAudio, rampVolume, resolveEffectiveTrack]
  );

  // Sync track & startSeconds when active slide changes (skip duplicate sync if deferred switch is already queued)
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

  useEffect(() => {
    return () => {
      clearFade();
      clearDeferredSwitch();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [clearFade, clearDeferredSwitch]);

  const startPlayback = useCallback(() => {
    if (mutedRef.current || suppressPlayback) return;
    unlockedRef.current = true;
    loadAndMaybePlay(activeTrackSrc, true, false, activeStartSeconds);
  }, [activeTrackSrc, activeStartSeconds, suppressPlayback, loadAndMaybePlay]);

  const seekTo = useCallback(
    (seconds: number) => {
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
    [applyPendingSeek, getAudio, rampVolume]
  );

  const playTrackImmediately = useCallback(
    (trackSrc: string | undefined, suppress = false, startSeconds = 0) => {
      clearDeferredSwitch();
      if (suppress) {
        loadAndMaybePlay(undefined, false, true, 0);
        return;
      }
      if (mutedRef.current) return;

      // On first user gesture, start synchronously so iOS Safari unlocks playback.
      // Once unlocked, defer track swap by 1 frame so the slide swipe animation paints first with zero stall.
      if (!unlockedRef.current) {
        unlockedRef.current = true;
        loadAndMaybePlay(trackSrc, true, false, startSeconds);
      } else {
        deferredSwitchRef.current = window.setTimeout(() => {
          deferredSwitchRef.current = null;
          loadAndMaybePlay(trackSrc, true, false, startSeconds);
        }, 24);
      }
    },
    [clearDeferredSwitch, loadAndMaybePlay]
  );

  const togglePlay = useCallback(() => {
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
  }, [activeTrackSrc, activeStartSeconds, getAudio, loadAndMaybePlay, rampVolume]);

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
