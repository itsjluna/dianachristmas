export interface AudioSnapshot {
  isPlaying: boolean;
  isMuted: boolean;
  audioAvailable: boolean;
  currentTrackSrc: string | null;
}

const TARGET_VOLUME = 0.7;
const MAX_CACHED_BLOBS = 4;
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
 * Singleton imperative audio engine completely decoupled from StoryShell's React render tree.
 * - Eliminates React re-render cascades on StoryShell whenever audio events fire.
 * - Monotonic switchToken prevents stale play()/AbortError rejections from flipping UI state mid-swipe.
 * - Keeps a tiny 4-track in-memory Blob URL LRU cache for the upcoming slide so switching tracks
 *   hits local RAM (0ms network wait, instant startSeconds seek) without creating a second <audio> decoder.
 * - Uses double-rAF handoff so React + GPU CSS slide animations commit frame 1 before media switches,
 *   while still unlocking synchronously on the very first user tap for iOS Safari.
 */
class SlideAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<() => void>();
  private loadedTrackKey: string | null = null;
  private savedPositions = new Map<string, number>();
  private pendingSeek: { key: string; time: number } | null = null;
  private lastStartSec: { key: string | null; start: number } = { key: null, start: 0 };

  private blobCache = new Map<string, string>();
  private warmingControllers = new Map<string, AbortController>();

  private unlocked = false;
  private muted = false;
  private switching = false;
  private switchToken = 0;
  private raf1: number | null = null;
  private raf2: number | null = null;
  private deferTimer: number | null = null;
  private fadeTimer: number | null = null;

  private activeSlideTrack: string | undefined;
  private fallbackTrack: string | undefined;
  private manualOverrideTrack: string | null = null;

  private snapshot: AudioSnapshot = {
    isPlaying: false,
    isMuted: false,
    audioAvailable: true,
    currentTrackSrc: null,
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): AudioSnapshot => this.snapshot;

  private emit(partial: Partial<AudioSnapshot>) {
    const next: AudioSnapshot = { ...this.snapshot, ...partial };
    if (
      next.isPlaying === this.snapshot.isPlaying &&
      next.isMuted === this.snapshot.isMuted &&
      next.audioAvailable === this.snapshot.audioAvailable &&
      next.currentTrackSrc === this.snapshot.currentTrackSrc
    ) {
      return;
    }
    this.snapshot = next;
    for (const listener of this.listeners) {
      listener();
    }
  }

  private clearScheduled() {
    if (this.raf1 !== null) {
      window.cancelAnimationFrame(this.raf1);
      this.raf1 = null;
    }
    if (this.raf2 !== null) {
      window.cancelAnimationFrame(this.raf2);
      this.raf2 = null;
    }
    if (this.deferTimer !== null) {
      window.clearTimeout(this.deferTimer);
      this.deferTimer = null;
    }
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private gentleFadeIn(el: HTMLAudioElement) {
    this.clearFade();
    if (IS_IOS) return;
    el.volume = 0.42;
    this.fadeTimer = window.setTimeout(() => {
      this.fadeTimer = null;
      if (!el.paused) el.volume = TARGET_VOLUME;
    }, 65);
  }

  private applyPendingSeek(el: HTMLAudioElement) {
    const pending = this.pendingSeek;
    if (!pending || this.loadedTrackKey !== pending.key) return;
    if (el.readyState < 1) return;

    const maxTime =
      Number.isFinite(el.duration) && el.duration > 1
        ? el.duration - 0.5
        : pending.time;
    const clamped = Math.max(0, Math.min(pending.time, maxTime));

    try {
      if (Math.abs(el.currentTime - clamped) > 0.75) {
        el.currentTime = clamped;
      }
      if (Math.abs(el.currentTime - clamped) <= 1.3 || clamped === 0) {
        this.pendingSeek = null;
      }
    } catch {
      // Wait for canplay if stream isn't seekable yet
    }
  }

  private ensureAudio(): HTMLAudioElement {
    if (this.audio) return this.audio;

    const el = document.createElement('audio');
    el.loop = true;
    el.preload = 'metadata';
    el.volume = TARGET_VOLUME;
    el.setAttribute('playsinline', 'true');

    el.addEventListener('loadedmetadata', () => {
      this.applyPendingSeek(el);
      this.emit({ audioAvailable: true });
    });
    el.addEventListener('canplay', () => {
      this.applyPendingSeek(el);
    });
    el.addEventListener('playing', () => {
      this.switching = false;
      this.applyPendingSeek(el);
      this.emit({ audioAvailable: true, isPlaying: true });
    });
    el.addEventListener('play', () => {
      this.switching = false;
      this.emit({ isPlaying: true });
    });
    el.addEventListener('pause', () => {
      if (!this.switching) {
        this.emit({ isPlaying: false });
      }
    });
    el.addEventListener('ended', () => {
      if (!this.muted && this.unlocked) {
        this.pendingSeek = null;
        el.currentTime = 0;
        el.play().catch(() => {});
      }
    });
    el.addEventListener('error', () => {
      this.switching = false;
      this.emit({ audioAvailable: false, isPlaying: false });
    });

    this.audio = el;
    return el;
  }

  private resolveTrack(slideTrack?: string): string | null {
    if (slideTrack && slideTrack.trim().length > 0) return slideTrack.trim();
    if (this.loadedTrackKey) return this.loadedTrackKey;
    return this.fallbackTrack || null;
  }

  private executeLoadAndPlay(
    slideTrack: string | undefined,
    shouldPlay: boolean,
    suppress: boolean,
    startSeconds: number,
    token: number
  ) {
    if (token !== this.switchToken) return;
    const el = this.ensureAudio();

    if (suppress) {
      this.switching = false;
      this.clearFade();
      if (this.loadedTrackKey && !Number.isNaN(el.currentTime)) {
        this.savedPositions.set(this.loadedTrackKey, el.currentTime);
      }
      el.pause();
      this.emit({ isPlaying: false });
      return;
    }

    const targetKey = this.resolveTrack(slideTrack);
    if (!targetKey) {
      this.switching = false;
      this.clearFade();
      el.pause();
      this.emit({ audioAvailable: false, isPlaying: false, currentTrackSrc: null });
      return;
    }

    if (!shouldPlay || this.muted) {
      this.emit({ audioAvailable: true, currentTrackSrc: targetKey });
      return;
    }

    const safeStart = Math.max(0, Number.isFinite(startSeconds) ? startSeconds : 0);
    const isSameTrack = this.loadedTrackKey === targetKey;
    const startMarkChanged =
      isSameTrack &&
      Boolean(slideTrack && slideTrack.trim().length > 0) &&
      this.lastStartSec.key === targetKey &&
      this.lastStartSec.start !== safeStart;

    if (!isSameTrack) {
      if (this.loadedTrackKey && !Number.isNaN(el.currentTime) && el.currentTime > 0) {
        this.savedPositions.set(this.loadedTrackKey, el.currentTime);
      }

      this.switching = true;
      this.clearFade();

      const saved = this.savedPositions.get(targetKey);
      const resumeAt = saved !== undefined && saved >= safeStart ? saved : safeStart;

      this.loadedTrackKey = targetKey;
      this.lastStartSec = { key: targetKey, start: safeStart };
      this.pendingSeek = resumeAt > 0 ? { key: targetKey, time: resumeAt } : null;

      // Prefer local in-memory Blob URL (0ms network wait!) when warmed; fall back to HTTP URL with #t=
      const cachedBlob = this.blobCache.get(targetKey);
      if (cachedBlob) {
        el.src = cachedBlob;
      } else {
        const baseUrl = toSafeAudioUrl(targetKey);
        el.src = resumeAt > 0 ? `${baseUrl}#t=${Math.floor(resumeAt)}` : baseUrl;
      }
    } else if (startMarkChanged) {
      this.lastStartSec = { key: targetKey, start: safeStart };
      this.savedPositions.delete(targetKey);
      this.pendingSeek = { key: targetKey, time: safeStart };
      this.applyPendingSeek(el);
    }

    this.unlocked = true;
    this.emit({ audioAvailable: true, currentTrackSrc: targetKey });

    if (!isSameTrack || el.paused) {
      this.gentleFadeIn(el);
      el.play()
        .then(() => {
          if (token !== this.switchToken) return;
          this.switching = false;
          this.applyPendingSeek(el);
          this.emit({ audioAvailable: true, isPlaying: true, currentTrackSrc: targetKey });
        })
        .catch(() => {
          // Ignore stale AbortError rejections caused by tapping to another slide
          if (token !== this.switchToken) return;
          this.switching = false;
          this.clearFade();
          this.emit({ isPlaying: false });
        });
    } else if (!IS_IOS && el.volume < TARGET_VOLUME) {
      el.volume = TARGET_VOLUME;
    }
  }

  /**
   * Called from StoryShell when the active slide's metadata updates (e.g. initial mount,
   * lightbox video open/close, or Dev Editor changing Start At seconds).
   */
  syncSlideContext(
    activeTrack: string | undefined,
    fallbackTrack: string | undefined,
    suppress: boolean,
    startSeconds: number
  ) {
    const trackChanged = this.activeSlideTrack !== activeTrack;
    this.activeSlideTrack = activeTrack;
    this.fallbackTrack = fallbackTrack;
    if (trackChanged) {
      this.manualOverrideTrack = null;
    }

    // If a fresh navigation handoff is already scheduled and we're not suppressing, don't duplicate
    if (this.raf1 !== null || this.raf2 !== null || this.deferTimer !== null) {
      if (!suppress) return;
    }

    const token = ++this.switchToken;
    this.executeLoadAndPlay(
      this.manualOverrideTrack ?? activeTrack,
      this.unlocked && !this.muted,
      suppress,
      startSeconds,
      token
    );
  }

  /**
   * Called directly from slide navigation handlers (goNext / goPrev / goToSlide) or Christmas Songs buttons.
   */
  requestTrack(
    trackSrc: string | undefined,
    suppress = false,
    startSeconds = 0,
    immediate = false,
    delayMs = 0
  ) {
    this.clearScheduled();
    const token = ++this.switchToken;

    if (suppress) {
      this.executeLoadAndPlay(undefined, false, true, 0, token);
      return;
    }

    if (immediate && trackSrc) {
      // Explicit Play click on a track card always unmutes so paused tracks can be played again
      this.muted = false;
      this.emit({ isMuted: false });
      this.manualOverrideTrack = trackSrc;
    } else {
      this.manualOverrideTrack = null;
    }

    if (this.muted) {
      const targetKey = this.resolveTrack(trackSrc);
      this.emit({ currentTrackSrc: targetKey, audioAvailable: Boolean(targetKey) });
      return;
    }

    const targetKey = this.resolveTrack(trackSrc);
    const isSameTrack = targetKey !== null && this.loadedTrackKey === targetKey;

    // First tap (iOS Safari unlock), explicit button click, or same song -> run synchronously
    if (!this.unlocked || immediate || isSameTrack) {
      this.unlocked = true;
      this.executeLoadAndPlay(trackSrc, true, false, startSeconds, token);
      return;
    }

    // When leaving an actively playing <video>, let the 230ms slide-in settle before switching OS audio sessions
    if (delayMs > 0) {
      this.deferTimer = window.setTimeout(() => {
        this.deferTimer = null;
        this.executeLoadAndPlay(trackSrc, true, false, startSeconds, token);
      }, delayMs);
      return;
    }

    // Already unlocked & switching songs: yield strictly 2 animation frames (~24ms) so React
    // commits the new slide and starts the GPU CSS glide BEFORE touching the audio element.
    // Because the next MP3 is warmed in local RAM Blob cache, audio starts almost immediately!
    this.raf1 = window.requestAnimationFrame(() => {
      this.raf1 = null;
      this.raf2 = window.requestAnimationFrame(() => {
        this.raf2 = null;
        this.executeLoadAndPlay(trackSrc, true, false, startSeconds, token);
      });
    });
  }

  startPlayback() {
    this.clearScheduled();
    if (this.muted) return;
    this.unlocked = true;
    const token = ++this.switchToken;
    this.executeLoadAndPlay(
      this.manualOverrideTrack ?? this.activeSlideTrack,
      true,
      false,
      this.lastStartSec.start,
      token
    );
  }

  seekTo(seconds: number) {
    this.clearScheduled();
    const el = this.ensureAudio();
    const key = this.loadedTrackKey;
    if (!key) return;
    const safeSec = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
    this.savedPositions.set(key, safeSec);
    this.lastStartSec = { key, start: safeSec };
    this.pendingSeek = { key, time: safeSec };
    this.applyPendingSeek(el);
    if (el.paused && !this.muted) {
      this.unlocked = true;
      this.gentleFadeIn(el);
      const token = ++this.switchToken;
      el.play()
        .then(() => {
          if (token !== this.switchToken) return;
          this.applyPendingSeek(el);
          this.emit({ isPlaying: true });
        })
        .catch(() => {});
    }
  }

  togglePlay(activeTrack: string | undefined, startSeconds: number) {
    this.clearScheduled();
    this.clearFade();
    const el = this.ensureAudio();

    if (el.paused) {
      this.muted = false;
      this.unlocked = true;
      this.emit({ isMuted: false });
      const token = ++this.switchToken;
      this.executeLoadAndPlay(
        this.manualOverrideTrack ?? activeTrack,
        true,
        false,
        startSeconds,
        token
      );
    } else {
      this.muted = true;
      this.switching = false;
      if (this.loadedTrackKey && !Number.isNaN(el.currentTime)) {
        this.savedPositions.set(this.loadedTrackKey, el.currentTime);
      }
      el.pause();
      this.emit({ isMuted: true, isPlaying: false });
    }
  }

  /**
   * Silently fetches a lean 128kbps MP3 into a tiny 4-entry in-memory Blob URL cache
   * so switching to the next slide plays from local RAM with 0ms network delay.
   */
  warmTrack(trackSrc: string | undefined) {
    const clean = trackSrc?.trim();
    if (
      !clean ||
      this.muted ||
      !this.unlocked ||
      clean === this.loadedTrackKey ||
      this.blobCache.has(clean) ||
      this.warmingControllers.has(clean)
    ) {
      return;
    }

    const controller = new AbortController();
    this.warmingControllers.set(clean, controller);

    fetch(toSafeAudioUrl(clean), { signal: controller.signal })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        this.warmingControllers.delete(clean);
        if (!blob || controller.signal.aborted) return;
        const blobUrl = URL.createObjectURL(blob);
        this.blobCache.set(clean, blobUrl);

        // Keep mobile memory lean by capping to 4 cached tracks (evicting oldest unused blob)
        if (this.blobCache.size > MAX_CACHED_BLOBS) {
          for (const [oldKey, oldUrl] of this.blobCache.entries()) {
            if (oldKey !== this.loadedTrackKey && oldKey !== clean) {
              URL.revokeObjectURL(oldUrl);
              this.blobCache.delete(oldKey);
              break;
            }
          }
        }
      })
      .catch(() => {
        this.warmingControllers.delete(clean);
      });
  }

  abortWarm(trackSrc: string | undefined) {
    const clean = trackSrc?.trim();
    if (!clean) return;
    const ctrl = this.warmingControllers.get(clean);
    if (ctrl) {
      ctrl.abort();
      this.warmingControllers.delete(clean);
    }
  }
}

export const audioEngine = new SlideAudioEngine();
