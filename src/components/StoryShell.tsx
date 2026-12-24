import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Pencil, RotateCcw, Share, Volume2, VolumeX } from 'lucide-react';
import type { SlideId, WrappedConfig } from '../data/wrappedData';
import { useAudioState } from '../hooks/useSlideAudio';
import { audioEngine } from '../utils/audioEngine';
import { isVideoSrc } from '../utils/media';
import { ReplayColorField, type StreakStyle } from './MotionPrimitives';
import type { LightboxItem } from './LightboxModal';
import { IntroSlide } from './slides/IntroSlide';
import { StatsSlide } from './slides/StatsSlide';
import { MonthChapterSlide } from './slides/MonthChapterSlide';
import { DuoPersonalitySlide } from './slides/DuoPersonalitySlide';
import { PhotoSpotlightSlide } from './slides/PhotoSpotlightSlide';
import { AlmostKissedSlide } from './slides/AlmostKissedSlide';
import { OurSongSlide } from './slides/OurSongSlide';
import { PartnersInCrimeSlide } from './slides/PartnersInCrimeSlide';
import { HeartCareSlide } from './slides/HeartCareSlide';
import { VideoMomentSlide } from './slides/VideoMomentSlide';
import { ChristmasSongsSlide } from './slides/ChristmasSongsSlide';
import { VisionSlide } from './slides/VisionSlide';
import { IllustrationGiftSlide } from './slides/IllustrationGiftSlide';
import { LetterGiftSlide } from './slides/LetterGiftSlide';
import { NextChapterSlide } from './slides/NextChapterSlide';
import { FinaleSlide } from './slides/FinaleSlide';
import { IchigoIchieSlide } from './slides/IchigoIchieSlide';
import { GlobalRecapSlide } from './slides/GlobalRecapSlide';

// On-demand lazy chunks keep initial mobile bundle lean and strip DevTextEditor from production
const LightboxModal = lazy(() =>
  import('./LightboxModal').then((m) => ({ default: m.LightboxModal }))
);
const ShareSlideModal = lazy(() =>
  import('./ShareSlideModal').then((m) => ({ default: m.ShareSlideModal }))
);
const DevTextEditor = import.meta.env.DEV
  ? lazy(() => import('./DevTextEditor').then((m) => ({ default: m.DevTextEditor })))
  : null;

interface StoryShellProps {
  data: WrappedConfig;
  onUpdateData?: (next: WrappedConfig) => void;
  onResetData?: () => void;
  autoStartAudio?: boolean;
  canPreviewCountdown?: boolean;
  onShowCountdown?: () => void;
}

interface SlideMeta {
  id: SlideId;
  label: string;
  fullBleed?: boolean;
  background: string;
  bloomColor?: string;
  bloomPosition?: string;
  secondaryBloomColor?: string;
  secondaryBloomPosition?: string;
  bottomBand?: boolean;
  streakStyle?: StreakStyle;
}

// Authentic Apple Music Replay '25 chromatic color fields (module-scoped to keep callbacks stable)
const SLIDES: SlideMeta[] = [
  {
    id: 'intro',
    label: 'Cover',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'stats',
    label: '73 Days',
    background: 'linear-gradient(162deg, #FF7300 0%, #FFB000 45%, #FF5900 100%)',
    bloomColor: 'rgba(52, 224, 152, 0.9)',
    bloomPosition: '18% 32%',
    secondaryBloomColor: 'rgba(255, 220, 96, 0.5)',
    secondaryBloomPosition: '86% 78%',
    streakStyle: 'vivid',
  },
  {
    id: 'week-1',
    label: 'Week 1',
    background: 'linear-gradient(168deg, #259B8E 0%, #4BBCAE 46%, #14635E 100%)',
    bloomColor: 'rgba(136, 240, 222, 0.45)',
    bloomPosition: '80% 18%',
    secondaryBloomColor: 'rgba(18, 92, 98, 0.5)',
    secondaryBloomPosition: '18% 82%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'week-2',
    label: 'Week 2',
    background: 'linear-gradient(164deg, #DE2448 0%, #FF5E78 46%, #99122E 100%)',
    bloomColor: 'rgba(255, 186, 118, 0.48)',
    bloomPosition: '82% 24%',
    secondaryBloomColor: 'rgba(155, 16, 48, 0.45)',
    secondaryBloomPosition: '16% 80%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'duo',
    label: 'Black Cat & Retriever',
    background: 'linear-gradient(164deg, #B51634 0%, #861029 48%, #54091B 100%)',
    bloomColor: 'rgba(255, 92, 122, 0.56)',
    bloomPosition: '82% 24%',
    secondaryBloomColor: 'rgba(255, 178, 96, 0.34)',
    secondaryBloomPosition: '16% 78%',
    streakStyle: 'vivid',
  },
  {
    id: 'science-north',
    label: 'Science North',
    background: 'linear-gradient(166deg, #1248C4 0%, #2B72EE 48%, #0C2B8A 100%)',
    bloomColor: 'rgba(116, 224, 255, 0.46)',
    bloomPosition: '22% 24%',
    secondaryBloomColor: 'rgba(82, 146, 255, 0.35)',
    secondaryBloomPosition: '84% 78%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'vision',
    label: 'The Vision',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'almost-kissed',
    label: 'Almost Kissed',
    background: 'linear-gradient(164deg, #CC143D 0%, #EB3D68 46%, #880C2B 100%)',
    bloomColor: 'rgba(255, 152, 122, 0.46)',
    bloomPosition: '80% 22%',
    secondaryBloomColor: 'rgba(255, 90, 142, 0.36)',
    secondaryBloomPosition: '18% 76%',
    streakStyle: 'vivid',
  },
  {
    id: 'chihiro',
    label: 'Chihiro',
    fullBleed: true,
    background: '#0D0E12',
  },
  {
    id: 'partners-in-crime',
    label: 'Partners in Crime',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'week-3',
    label: 'Week 3',
    background: 'linear-gradient(164deg, #163AC2 0%, #3A6BF2 48%, #0D2384 100%)',
    bloomColor: 'rgba(255, 128, 176, 0.42)',
    bloomPosition: '18% 24%',
    secondaryBloomColor: 'rgba(98, 184, 255, 0.38)',
    secondaryBloomPosition: '84% 76%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'jellyfish',
    label: 'Jellyfish',
    fullBleed: true,
    background: '#0D0E12',
  },
  {
    id: 'week-4',
    label: 'Week 4',
    background: 'linear-gradient(166deg, #147E6A 0%, #2EA98E 48%, #0B4D44 100%)',
    bloomColor: 'rgba(255, 214, 126, 0.44)',
    bloomPosition: '78% 24%',
    secondaryBloomColor: 'rgba(72, 232, 186, 0.34)',
    secondaryBloomPosition: '20% 78%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'new-friends',
    label: 'New Friends',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'wildwood',
    label: 'Wildwood',
    background: 'linear-gradient(166deg, #1E5442 0%, #448366 48%, #123328 100%)',
    bloomColor: 'rgba(244, 194, 118, 0.48)',
    bloomPosition: '76% 24%',
    secondaryBloomColor: 'rgba(96, 196, 152, 0.3)',
    secondaryBloomPosition: '20% 80%',
    bottomBand: true,
    streakStyle: 'soft',
  },
  {
    id: 'video-moment',
    label: 'Video',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'heart-care',
    label: 'When You Stayed',
    background: 'linear-gradient(164deg, #B83D3B 0%, #DF7466 48%, #7F2429 100%)',
    bloomColor: 'rgba(255, 206, 156, 0.44)',
    bloomPosition: '24% 26%',
    secondaryBloomColor: 'rgba(255, 134, 122, 0.3)',
    secondaryBloomPosition: '82% 76%',
    streakStyle: 'soft',
  },
  {
    id: 'favorite-photo',
    label: 'Favorite Photo',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'december',
    label: 'December',
    background: 'linear-gradient(164deg, #8B4E73 0%, #BB779A 46%, #5B2E4C 100%)',
    bloomColor: 'rgba(255, 206, 178, 0.4)',
    bloomPosition: '76% 24%',
    secondaryBloomColor: 'rgba(232, 156, 196, 0.32)',
    secondaryBloomPosition: '18% 78%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'christmas-songs',
    label: 'Christmas Songs',
    background: 'linear-gradient(164deg, #9E142D 0%, #D1344B 46%, #5A0C1B 100%)',
    bloomColor: 'rgba(255, 204, 118, 0.46)',
    bloomPosition: '78% 24%',
    secondaryBloomColor: 'rgba(255, 118, 128, 0.34)',
    secondaryBloomPosition: '18% 76%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'gift-1',
    label: 'Gift 1',
    background: 'linear-gradient(164deg, #DA324D 0%, #F57B62 46%, #A61F3B 100%)',
    bloomColor: 'rgba(255, 218, 140, 0.44)',
    bloomPosition: '24% 26%',
    secondaryBloomColor: 'rgba(255, 128, 148, 0.34)',
    secondaryBloomPosition: '82% 76%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'gift-2',
    label: 'Gift 2',
    background: 'linear-gradient(164deg, #1E64B5 0%, #4C9BD6 46%, #134182 100%)',
    bloomColor: 'rgba(136, 232, 224, 0.44)',
    bloomPosition: '74% 24%',
    secondaryBloomColor: 'rgba(104, 178, 255, 0.34)',
    secondaryBloomPosition: '18% 76%',
    bottomBand: true,
    streakStyle: 'vivid',
  },
  {
    id: 'gift-3',
    label: 'Letter',
    background: 'linear-gradient(164deg, #BC7344 0%, #E0A676 48%, #8C4E2B 100%)',
    bloomColor: 'rgba(255, 228, 182, 0.42)',
    bloomPosition: '25% 22%',
    secondaryBloomColor: 'rgba(255, 196, 134, 0.28)',
    secondaryBloomPosition: '82% 78%',
    streakStyle: 'soft',
  },
  {
    id: 'next-chapter',
    label: '2026 · 2027',
    background: 'linear-gradient(162deg, #FF6A00 0%, #FFAE00 48%, #FF7700 100%)',
    bloomColor: 'rgba(255, 228, 128, 0.48)',
    bloomPosition: '78% 26%',
    secondaryBloomColor: 'rgba(255, 118, 36, 0.45)',
    secondaryBloomPosition: '16% 80%',
    streakStyle: 'vivid',
  },
  {
    id: 'finale',
    label: 'Summary',
    fullBleed: true,
    background: '#000000',
  },
  {
    id: 'ichigo-ichie',
    label: 'Ichigo Ichie',
    fullBleed: true,
    background: '#0E1226',
  },
  {
    id: 'global-recap',
    label: 'See You Next Year',
    fullBleed: true,
    background: '#000000',
  },
];

function getSlideImageSrcs(id: SlideId, data: WrappedConfig): string[] {
  switch (id) {
    case 'intro':
    case 'finale':
      return [data.heroCoverPhoto];
    case 'week-1':
      return data.chapters[0]?.photos.slice(0, 2).map((p) => p.src) ?? [];
    case 'week-2':
      return data.chapters[1]?.photos.slice(0, 2).map((p) => p.src) ?? [];
    case 'week-3':
      return data.chapters[2]?.photos.slice(0, 2).map((p) => p.src) ?? [];
    case 'week-4':
      return data.chapters[3]?.photos.slice(0, 2).map((p) => p.src) ?? [];
    case 'december':
      return data.chapters[4]?.photos.slice(0, 2).map((p) => p.src) ?? [];
    case 'science-north':
      return [data.scienceNorth.imageSrc];
    case 'vision':
      return [data.vision.imageSrc];
    case 'chihiro':
      return [data.songs.chihiro.coverSrc];
    case 'partners-in-crime':
      return [data.partnersInCrime.beforeImageSrc, data.partnersInCrime.afterImageSrc];
    case 'jellyfish':
      return [data.songs.jellyfish.coverSrc];
    case 'new-friends':
      return [data.newFriends.imageSrc];
    case 'wildwood':
      return [data.wildwood.imageSrc];
    case 'video-moment':
      return data.videoMoment.posterSrc ? [data.videoMoment.posterSrc] : [];
    case 'heart-care':
      return data.heartCare.optionalPhotoSrc ? [data.heartCare.optionalPhotoSrc] : [];
    case 'favorite-photo':
      return [data.favoritePhoto.imageSrc];
    case 'christmas-songs':
      return [
        data.christmasSongs.backgroundImageSrc ?? '',
        data.christmasSongs.herSong.coverSrc,
        data.christmasSongs.hisSong.coverSrc,
      ].filter(Boolean);
    case 'gift-1':
      return ['/media/illustrations/gift-wrap-1.jpg', data.illustrations[0]?.imageSrc ?? ''].filter(Boolean);
    case 'gift-2':
      return ['/media/illustrations/gift-wrap-2.jpg', data.illustrations[1]?.imageSrc ?? ''].filter(Boolean);
    case 'gift-3':
      return ['/media/illustrations/gift-wrap-3.jpg'];
    case 'ichigo-ichie':
      return [data.ichigoIchie.backgroundImageSrc];
    default:
      return [];
  }
}

// Isolated subscribers so audio state changes NEVER re-render StoryShell or any non-audio slide!
const AudioCornerButton = memo(function AudioCornerButton({
  isVideoSlide,
  videoMuted,
  videoAudioPlaying,
  activeTrackSrc,
  activeStartSec,
  onToggleVideoMute,
}: {
  isVideoSlide: boolean;
  videoMuted: boolean;
  videoAudioPlaying: boolean;
  activeTrackSrc: string | undefined;
  activeStartSec: number;
  onToggleVideoMute: () => void;
}) {
  const music = useAudioState(activeTrackSrc, activeStartSec);
  const showWave = isVideoSlide ? videoAudioPlaying && !videoMuted : music.isPlaying;
  const showSpeaker = isVideoSlide ? !videoMuted : music.audioAvailable;

  return (
    <button
      type="button"
      onClick={() => {
        if (isVideoSlide) {
          onToggleVideoMute();
        } else {
          music.togglePlay();
        }
      }}
      aria-label={
        isVideoSlide
          ? videoMuted
            ? 'Unmute video'
            : 'Mute video'
          : music.isPlaying
            ? 'Mute audio'
            : 'Play audio'
      }
      title={
        isVideoSlide
          ? videoMuted
            ? 'Unmute video sound'
            : 'Mute video sound'
          : music.audioAvailable
            ? music.isPlaying
              ? 'Pause music'
              : 'Play music'
            : `Drop MP3 at ${music.currentTrackSrc ?? '/media/audio/intro.mp3'}`
      }
      className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full replay-icon-btn text-white transition active:scale-92 cursor-pointer"
    >
      {showWave ? (
        <span className="flex h-3 items-end gap-[2px]">
          <span className="apple-wave-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0s' }} />
          <span className="apple-wave-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0.2s' }} />
          <span className="apple-wave-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0.35s' }} />
        </span>
      ) : showSpeaker ? (
        <Volume2 className="h-4 w-4" />
      ) : (
        <VolumeX className="h-4 w-4 opacity-80" />
      )}
    </button>
  );
});

export function StoryShell({
  data,
  onUpdateData,
  onResetData,
  autoStartAudio = false,
  canPreviewCountdown = false,
  onShowCountdown,
}: StoryShellProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<LightboxItem | null>(null);
  const [unwrappedGifts, setUnwrappedGifts] = useState<Record<string, boolean>>({});
  const [letterOpened, setLetterOpened] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [activeChapterPhotoIndex, setActiveChapterPhotoIndex] = useState(0);
  const [partnersRevealed, setPartnersRevealed] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoAudioPlaying, setVideoAudioPlaying] = useState(false);
  const [navHintState, setNavHintState] = useState<'visible' | 'fading' | 'hidden'>('visible');
  const navHintDismissedRef = useRef(false);

  const stageTrackRef = useRef<HTMLDivElement | null>(null);
  const swipeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: 'none' | 'x' | 'y';
    lastDx: number;
    moved: boolean;
    scrollArea: HTMLElement | null;
    startScrollTop: number;
    wasMomentumScrolling: boolean;
  } | null>(null);
  const lastPointerNavAtRef = useRef(0);
  const lastSlideChangeAtRef = useRef(0);
  const startedFromUnlockRef = useRef(false);
  const activeVideoElRef = useRef<HTMLVideoElement | null>(null);
  const pendingVideoExitRafRef = useRef<number | null>(null);
  const preloadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const slides = SLIDES;
  const totalSlides = slides.length;
  const activeMeta = slides[currentIndex];
  const isVideoSlide = activeMeta.id === 'video-moment';
  const isFullscreenVideoOpen = Boolean(lightboxItem && isVideoSrc(lightboxItem.src));
  const activeTrackSrc = data.slideAudio[activeMeta.id];
  const activeStartSec = data.slideAudioStart?.[activeMeta.id] ?? 0;
  const nextSlideMeta = slides[currentIndex + 1];
  const nextTrackSrc = nextSlideMeta ? data.slideAudio[nextSlideMeta.id] : undefined;
  const suppressAudio = isVideoSlide || isFullscreenVideoOpen;

  // Imperatively sync slide audio context without subscribing StoryShell to audio re-renders!
  useEffect(() => {
    audioEngine.syncSlideContext(
      activeTrackSrc,
      data.defaultAudioSrc,
      suppressAudio,
      activeStartSec
    );
  }, [activeTrackSrc, data.defaultAudioSrc, suppressAudio, activeStartSec]);

  // Quietly warm the upcoming slide's lean 128kbps MP3 into local RAM Blob cache
  useEffect(() => {
    if (!nextTrackSrc) return;
    const timer = window.setTimeout(() => {
      audioEngine.warmTrack(nextTrackSrc);
    }, 350);
    return () => {
      window.clearTimeout(timer);
      audioEngine.abortWarm(nextTrackSrc);
    };
  }, [nextTrackSrc]);

  useEffect(() => {
    if (autoStartAudio && !startedFromUnlockRef.current) {
      startedFromUnlockRef.current = true;
      audioEngine.startPlayback();
    }
  }, [autoStartAudio]);

  useEffect(() => {
    if (navHintState !== 'fading') return;
    const hideTimer = window.setTimeout(() => {
      setNavHintState('hidden');
    }, 360);
    return () => window.clearTimeout(hideTimer);
  }, [navHintState]);

  const dismissNavHint = useCallback(() => {
    if (navHintDismissedRef.current) return;
    navHintDismissedRef.current = true;
    setNavHintState('fading');
  }, []);

  useEffect(() => {
    return () => {
      if (pendingVideoExitRafRef.current !== null) {
        window.cancelAnimationFrame(pendingVideoExitRafRef.current);
        pendingVideoExitRafRef.current = null;
      }
    };
  }, []);

  const navigateToIndex = useCallback(
    (targetIdx: number, dir: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, targetIdx));
      const nextSlideId = slides[clamped]?.id;
      const nextIsVideo = nextSlideId === 'video-moment';
      const nextAudio = nextSlideId ? data.slideAudio[nextSlideId] : undefined;
      const nextStart = nextSlideId ? (data.slideAudioStart?.[nextSlideId] ?? 0) : 0;

      if (pendingVideoExitRafRef.current !== null) {
        window.cancelAnimationFrame(pendingVideoExitRafRef.current);
        pendingVideoExitRafRef.current = null;
      }

      if (clamped === currentIndex) {
        audioEngine.requestTrack(nextAudio, nextIsVideo, nextStart);
        return;
      }

      const activeVid = isVideoSlide ? activeVideoElRef.current : null;
      const leavingPlayingVideo = Boolean(activeVid && !activeVid.paused);

      const commitSlide = () => {
        lastSlideChangeAtRef.current = performance.now();
        dismissNavHint();
        setHasNavigated(true);
        setDirection(dir);
        setCurrentIndex(clamped);
        setActiveChapterPhotoIndex(0);
        setPartnersRevealed(false);
        if (isVideoSlide) {
          setVideoAudioPlaying(false);
        }
        // When leaving an actively playing <video>, wait 240ms so the 230ms slide-in animation
        // runs at full 60fps before switching OS audio sessions back to <audio>
        audioEngine.requestTrack(
          nextAudio,
          nextIsVideo,
          nextStart,
          false,
          leavingPlayingVideo ? 240 : 0
        );
      };

      if (leavingPlayingVideo && activeVid) {
        // Silence & halt hardware video decoding on this frame without flashing the Play overlay,
        // then commit the next slide on the very next paint frame (~16ms) so video teardown never eats the 230ms slide-in animation!
        activeVid.dataset.exiting = '1';
        activeVid.muted = true;
        activeVid.pause();
        pendingVideoExitRafRef.current = window.requestAnimationFrame(() => {
          pendingVideoExitRafRef.current = null;
          commitSlide();
        });
      } else {
        commitSlide();
      }
    },
    [currentIndex, totalSlides, slides, data.slideAudio, data.slideAudioStart, isVideoSlide, dismissNavHint]
  );

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      navigateToIndex(clamped, clamped >= currentIndex ? 1 : -1);
    },
    [currentIndex, totalSlides, navigateToIndex]
  );

  const goNext = useCallback(() => {
    if (currentIndex < totalSlides - 1) {
      navigateToIndex(currentIndex + 1, 1);
    } else if (!isVideoSlide) {
      audioEngine.startPlayback();
    }
  }, [currentIndex, totalSlides, navigateToIndex, isVideoSlide]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      navigateToIndex(currentIndex - 1, -1);
    } else if (!isVideoSlide) {
      audioEngine.startPlayback();
    }
  }, [currentIndex, navigateToIndex, isVideoSlide]);

  // Gently warm all slide images once in staggered idle ticks after mount
  // (zero image preload work ever competes with slide transitions!)
  useEffect(() => {
    const allUrls = Array.from(
      new Set(
        SLIDES.flatMap((s) => getSlideImageSrcs(s.id, data)).filter(
          (url) => Boolean(url) && !isVideoSrc(url)
        )
      )
    );
    const cache = preloadedImagesRef.current;
    let idx = 0;
    let timerId: number | null = null;

    const warmNext = () => {
      if (idx >= allUrls.length) return;
      const url = allUrls[idx++];
      if (!cache.has(url)) {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        cache.set(url, img);
      }
      timerId = window.setTimeout(warmNext, 110);
    };

    timerId = window.setTimeout(warmNext, 450);
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [data]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxItem || shareOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, lightboxItem, shareOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Clear any stale drag transform if a prior gesture ended outside the stage
    if (swipeRef.current !== null) {
      swipeRef.current = null;
      const track = stageTrackRef.current;
      if (track) {
        track.style.transition = '';
        track.style.transform = '';
      }
    }
    const target = e.target as HTMLElement;
    if (
      target.closest('[data-interactive="true"]') ||
      target.closest('button, a, input, textarea, [data-no-swipe="true"]')
    ) {
      swipeRef.current = null;
      return;
    }
    const scrollArea = target.closest('[data-scroll-area="true"]') as HTMLElement | null;
    const lastScrollAt = scrollArea ? Number(scrollArea.dataset.lastScrollAt || 0) : 0;
    const now = performance.now();
    swipeRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: now,
      lockedAxis: 'none',
      lastDx: 0,
      moved: false,
      scrollArea,
      startScrollTop: scrollArea ? scrollArea.scrollTop : 0,
      wasMomentumScrolling: Boolean(scrollArea && lastScrollAt > 0 && now - lastScrollAt < 220),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    if (!s || e.pointerId !== s.pointerId) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;

    // Inside scrollable reading areas (e.g. opened letter): never hijack drags into horizontal slide swipes,
    // and use a strict 7px threshold so scrolling/dragging is never confused with a navigation tap
    if (s.scrollArea) {
      if (
        Math.abs(dx) > 7 ||
        Math.abs(dy) > 7 ||
        Math.abs(s.scrollArea.scrollTop - s.startScrollTop) > 2
      ) {
        s.moved = true;
      }
      return;
    }

    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
      s.moved = true;
    }

    if (s.lockedAxis === 'none') {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        s.lockedAxis = 'x';
      } else if (Math.abs(dy) > 12) {
        s.lockedAxis = 'y';
        swipeRef.current = null;
        return;
      } else {
        return;
      }
    }

    if (s.lockedAxis === 'x') {
      s.lastDx = dx;
      const atEdge =
        (currentIndex === 0 && dx > 0) ||
        (currentIndex === totalSlides - 1 && dx < 0);
      const offset = atEdge ? dx * 0.25 : dx * 0.72;
      const track = stageTrackRef.current;
      if (track) {
        track.style.transition = 'none';
        track.style.transform = `translate3d(${offset}px, 0, 0)`;
      }
    }
  };

  const finishPointerSwipe = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    if (!s || e.pointerId !== s.pointerId) return;
    swipeRef.current = null;

    const dx = s.lastDx;
    const track = stageTrackRef.current;
    if (track && s.lockedAxis === 'x') {
      track.style.transition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';
      track.style.transform = 'translate3d(0px, 0, 0)';
    }

    if (e.type !== 'pointerup') return;

    const now = performance.now();
    // Prevent ghost double-triggers within the same touch/click burst (e.g. while video tears down)
    if (now - lastPointerNavAtRef.current < 180) return;

    const elapsedMs = Math.max(1, now - s.startTime);

    // Inside a scrollable reading sheet (opened letter): only a crisp, stationary tap navigates
    if (s.scrollArea) {
      const endDx = Math.abs(e.clientX - s.startX);
      const endDy = Math.abs(e.clientY - s.startY);
      const scrollDelta = Math.abs(s.scrollArea.scrollTop - s.startScrollTop);
      if (
        !s.moved &&
        !s.wasMomentumScrolling &&
        endDx <= 7 &&
        endDy <= 7 &&
        scrollDelta <= 2 &&
        elapsedMs < 400
      ) {
        lastPointerNavAtRef.current = now;
        const rect = e.currentTarget.getBoundingClientRect();
        const tapX = e.clientX - rect.left;
        if (tapX < rect.width * 0.5) {
          goPrev();
        } else {
          goNext();
        }
      }
      return;
    }

    // 1. Single source of truth for taps (stage has no separate onClick, so delayed synthetic clicks can NEVER skip a slide!)
    if (!s.moved && s.lockedAxis === 'none' && elapsedMs < 600) {
      lastPointerNavAtRef.current = now;
      const rect = e.currentTarget.getBoundingClientRect();
      const tapX = e.clientX - rect.left;
      if (currentIndex === 0) {
        audioEngine.startPlayback();
        goNext();
      } else if (tapX < rect.width * 0.5) {
        goPrev();
      } else {
        goNext();
      }
      return;
    }

    if (s.lockedAxis !== 'x') return;

    // 2. Horizontal swipe commit
    const velocity = Math.abs(dx) / elapsedMs;
    if (Math.abs(dx) > 34 || (Math.abs(dx) > 16 && velocity > 0.32)) {
      lastPointerNavAtRef.current = now;
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleIntroStart = useCallback(() => {
    audioEngine.startPlayback();
    goNext();
  }, [goNext]);

  const handleToggleVideoMute = useCallback(() => setVideoMuted((prev) => !prev), []);
  const handleUnmuteVideo = useCallback(() => setVideoMuted(false), []);
  const handleOpenLetter = useCallback(() => {
    if (performance.now() - lastSlideChangeAtRef.current < 500) return;
    setLetterOpened(true);
  }, []);
  const handleCloseLetter = useCallback(() => setLetterOpened(false), []);
  const handleUnwrapGift = useCallback((giftId: string) => {
    if (performance.now() - lastSlideChangeAtRef.current < 500) return;
    setUnwrappedGifts((prev) => ({
      ...prev,
      [giftId]: true,
    }));
  }, []);
  const handleRewrapGift = useCallback((giftId: string) => {
    setUnwrappedGifts((prev) => ({
      ...prev,
      [giftId]: false,
    }));
  }, []);
  const handleReplayFromStart = useCallback(() => goToSlide(0), [goToSlide]);
  const handleOpenLightbox = useCallback((item: LightboxItem) => {
    // 500ms cooldown after any slide change prevents a trailing synthetic click or fast tap
    // from accidentally maximizing the incoming slide's photo/video
    if (performance.now() - lastSlideChangeAtRef.current < 500) return;
    setLightboxItem(item);
  }, []);

  const renderSlide = () => {
    switch (activeMeta.id) {
      case 'intro':
        return (
          <IntroSlide
            data={data}
            audioAvailable
            onStart={handleIntroStart}
          />
        );
      case 'stats':
        return <StatsSlide data={data} />;
      case 'week-1':
        return (
          <MonthChapterSlide
            chapter={data.chapters[0]}
            onActivePhotoChange={setActiveChapterPhotoIndex}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'week-2':
        return (
          <MonthChapterSlide
            chapter={data.chapters[1]}
            onActivePhotoChange={setActiveChapterPhotoIndex}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'duo':
        return <DuoPersonalitySlide data={data} />;
      case 'science-north':
        return (
          <PhotoSpotlightSlide
            spotlight={data.scienceNorth}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'almost-kissed':
        return <AlmostKissedSlide data={data.almostKissed} />;
      case 'chihiro':
        return (
          <OurSongSlide
            song={data.songs.chihiro}
            activeTrackSrc={activeTrackSrc}
            activeStartSec={activeStartSec}
          />
        );
      case 'partners-in-crime':
        return (
          <PartnersInCrimeSlide
            data={data.partnersInCrime}
            onRevealedChange={setPartnersRevealed}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'week-3':
        return (
          <MonthChapterSlide
            chapter={data.chapters[2]}
            onActivePhotoChange={setActiveChapterPhotoIndex}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'jellyfish':
        return (
          <OurSongSlide
            song={data.songs.jellyfish}
            activeTrackSrc={activeTrackSrc}
            activeStartSec={activeStartSec}
          />
        );
      case 'week-4':
        return (
          <MonthChapterSlide
            chapter={data.chapters[3]}
            onActivePhotoChange={setActiveChapterPhotoIndex}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'new-friends':
        return <VisionSlide data={data.newFriends} onOpenLightbox={handleOpenLightbox} />;
      case 'wildwood':
        return (
          <PhotoSpotlightSlide
            spotlight={data.wildwood}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'video-moment':
        return (
          <VideoMomentSlide
            moment={data.videoMoment}
            isMuted={videoMuted}
            videoElRef={activeVideoElRef}
            onUnmuteRequest={handleUnmuteVideo}
            onPlayingStateChange={setVideoAudioPlaying}
          />
        );
      case 'heart-care':
        return <HeartCareSlide moment={data.heartCare} />;
      case 'favorite-photo':
        return (
          <PhotoSpotlightSlide
            spotlight={data.favoritePhoto}
            fullBleed
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'december':
        return (
          <MonthChapterSlide
            chapter={data.chapters[4]}
            onActivePhotoChange={setActiveChapterPhotoIndex}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'christmas-songs':
        return (
          <ChristmasSongsSlide
            data={data.christmasSongs}
            activeTrackSrc={activeTrackSrc}
            activeStartSec={activeStartSec}
          />
        );
      case 'gift-1':
        return (
          <IllustrationGiftSlide
            gift={data.illustrations[0]}
            isUnwrapped={Boolean(unwrappedGifts[data.illustrations[0].id])}
            onUnwrap={() => handleUnwrapGift(data.illustrations[0].id)}
            onRewrap={() => handleRewrapGift(data.illustrations[0].id)}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'gift-2':
        return (
          <IllustrationGiftSlide
            gift={data.illustrations[1]}
            isUnwrapped={Boolean(unwrappedGifts[data.illustrations[1].id])}
            onUnwrap={() => handleUnwrapGift(data.illustrations[1].id)}
            onRewrap={() => handleRewrapGift(data.illustrations[1].id)}
            onOpenLightbox={handleOpenLightbox}
          />
        );
      case 'gift-3':
        return (
          <LetterGiftSlide
            letter={data.letter}
            recipientName={data.recipientName}
            isOpened={letterOpened}
            onOpen={handleOpenLetter}
            onCloseEnvelope={handleCloseLetter}
          />
        );
      case 'vision':
        return <VisionSlide data={data.vision} onOpenLightbox={handleOpenLightbox} />;
      case 'next-chapter':
        return <NextChapterSlide data={data} onOpenLightbox={handleOpenLightbox} />;
      case 'finale':
        return <FinaleSlide data={data} onJumpToSlide={goToSlide} />;
      case 'ichigo-ichie':
        return (
          <IchigoIchieSlide
            closing={data.ichigoIchie}
            onNext={goNext}
          />
        );
      case 'global-recap':
      default:
        return (
          <GlobalRecapSlide
            data={data}
            onReplay={handleReplayFromStart}
            onShare={() => setShareOpen(true)}
          />
        );
    }
  };

  const hasOpaqueBgImage =
    (activeMeta.id === 'christmas-songs' && Boolean(data.christmasSongs.backgroundImageSrc)) ||
    (activeMeta.id === 'heart-care' && Boolean(data.heartCare.optionalPhotoSrc));

  const shareContext = useMemo(
    () =>
      shareOpen
        ? {
            slideId: activeMeta.id,
            slideLabel: activeMeta.label,
            background: activeMeta.background,
            bloomColor: activeMeta.bloomColor,
            bloomPosition: activeMeta.bloomPosition,
            data,
            activeChapterPhotoIndex,
            partnersRevealed,
            unwrappedGifts,
            letterOpened,
          }
        : null,
    [
      shareOpen,
      activeMeta.id,
      activeMeta.label,
      activeMeta.background,
      activeMeta.bloomColor,
      activeMeta.bloomPosition,
      data,
      activeChapterPhotoIndex,
      partnersRevealed,
      unwrappedGifts,
      letterOpened,
    ]
  );

  return (
    <div className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-[#111113]">
      {/* Desktop Previous Button */}
      <button
        type="button"
        onClick={goPrev}
        disabled={currentIndex === 0}
        aria-label="Previous slide"
        className="hidden sm:flex mr-6 h-11 w-11 items-center justify-center rounded-full replay-icon-btn text-white transition disabled:opacity-15 disabled:pointer-events-none cursor-pointer z-20"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Authentic Apple Music Replay '25 9:16 Viewport Frame */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerSwipe}
        onPointerCancel={finishPointerSwipe}
        className="relative h-dvh w-full sm:h-[min(856px,93dvh)] sm:w-[412px] sm:rounded-[44px] sm:ring-1 sm:ring-white/15 sm:shadow-[0_40px_110px_rgba(0,0,0,0.75)] overflow-hidden bg-black select-none touch-pan-y"
      >
        {/* Persistent 2-Layer Chromatic Color Field (never unmounts/reallocates GPU surfaces!) */}
        <ReplayColorField
          visible={!activeMeta.fullBleed && !hasOpaqueBgImage}
          background={activeMeta.background}
          bloomColor={activeMeta.bloomColor}
          bloomPosition={activeMeta.bloomPosition}
          secondaryBloomColor={activeMeta.secondaryBloomColor}
          secondaryBloomPosition={activeMeta.secondaryBloomPosition}
          bottomBand={activeMeta.bottomBand}
          streakStyle={activeMeta.streakStyle}
        />

        {/* Exact Apple Music Replay '25 Top Chrome */}
        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 top-0 z-30 px-4 pt-[calc(0.875rem+env(safe-area-inset-top))]"
        >
          {/* GPU-only scaleX story progress bars (zero layout reflow & zero Framer Motion subscriptions) */}
          <div className="flex items-center gap-[3px]">
            {slides.map((slide, idx) => {
              const isFilled = idx <= currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Jump to ${slide.label}`}
                  className="relative h-3 flex-1 flex items-center cursor-pointer"
                >
                  <span className="h-[2.5px] w-full overflow-hidden rounded-full bg-white/35">
                    <span
                      style={{
                        transform: isFilled ? 'scaleX(1)' : 'scaleX(0)',
                      }}
                      className="block h-full w-full origin-left rounded-full bg-white transition-transform duration-200 ease-out"
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Two-line Replay'26 / Diana left header + right label */}
          <div className="mt-2 flex items-start justify-between px-1">
            <div className="leading-tight">
              <p className="font-accent text-[14px] text-white">
                Replay’26
              </p>
              <p className="text-[12.5px] text-white/85">
                {data.recipientName}
              </p>
            </div>

            <div className="flex items-center gap-1.5 pt-0.5">
              {import.meta.env.DEV && onUpdateData && (
                <button
                  type="button"
                  onClick={() => setEditorOpen((prev) => !prev)}
                  title="Edit slide text (Dev only)"
                  aria-label="Edit slide text"
                  className="flex h-7 w-7 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {import.meta.env.DEV && canPreviewCountdown && onShowCountdown && (
                <button
                  type="button"
                  onClick={onShowCountdown}
                  title="Preview Midnight Lock (Dev only)"
                  aria-label="Preview Midnight Lock"
                  className="flex h-7 w-7 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Compact Apple-style Progress Ring + Slide Counter */}
              <div
                aria-label={`Slide ${currentIndex + 1} of ${totalSlides}`}
                className="inline-flex h-7 items-center gap-1.5 rounded-full replay-icon-btn pl-2 pr-2.5 text-white select-none"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 18 18"
                  aria-hidden="true"
                  className="-rotate-90 shrink-0"
                >
                  <circle
                    cx="9"
                    cy="9"
                    r="6.5"
                    fill="none"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="2.1"
                  />
                  <circle
                    cx="9"
                    cy="9"
                    r="6.5"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeDasharray={40.84}
                    strokeDashoffset={40.84 * (1 - (currentIndex + 1) / totalSlides)}
                    className="transition-[stroke-dashoffset] duration-300 ease-out"
                  />
                </svg>
                <span className="font-accent text-[11px] leading-none tabular text-white/95 tracking-wide">
                  {String(currentIndex + 1).padStart(2, '0')}
                  <span className="text-white/55">/{totalSlides}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* First-time pulsating white navigation tutorial pill (stays at top until user navigates, never blocks taps/swipes) */}
        {navHintState !== 'hidden' && (
          <div
            aria-live="polite"
            className={`pointer-events-none absolute inset-x-0 top-[calc(5.65rem+env(safe-area-inset-top))] z-30 flex justify-center px-5 transition-all duration-350 ease-out ${
              navHintState === 'fading'
                ? 'opacity-0 -translate-y-2 scale-95'
                : 'opacity-100 translate-y-0 scale-100'
            }`}
          >
            <div className="replay-pulse-pill inline-flex flex-col items-center gap-0.5 rounded-full bg-white px-5 py-2 text-center text-black ring-2 ring-white/80 shadow-[0_14px_38px_rgba(0,0,0,0.42)]">
              <div className="flex items-center gap-1.5 font-accent text-[11.5px] tracking-wide text-black">
                <ChevronLeft className="h-3.5 w-3.5 text-black/75" />
                <span>Tap or swipe to navigate</span>
                <ChevronRight className="h-3.5 w-3.5 text-black/75" />
              </div>
              <p className="text-[10px] font-medium leading-tight text-black/65">
                Left side: back · Right side: next
              </p>
            </div>
          </div>
        )}

        {/* Pure GPU-Compositor Horizontal Swipe Slide Stage (Zero JS frame stalls, zero mobile backdrop-blur stalls) */}
        <div
          ref={stageTrackRef}
          onClickCapture={(e) => {
            // Swallow any trailing synthetic click from the previous slide's pointerup so incoming
            // gift boxes, buttons, or photo cards can NEVER auto-open or auto-trigger on slide entry
            if (performance.now() - lastSlideChangeAtRef.current < 450) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
          className="replay-stage-blur-guard relative z-20 h-full w-full will-change-transform"
        >
          <div
            key={activeMeta.id}
            className={`absolute inset-0 h-full w-full ${
              hasNavigated
                ? direction > 0
                  ? 'replay-slide-enter-next'
                  : 'replay-slide-enter-prev'
                : ''
            }`}
          >
            {renderSlide()}
          </div>
        </div>

        {/* Authentic Apple Music Replay '25 Symmetric Bottom Corner Pills (Volume left, Share + Replay right) */}
        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-none absolute inset-x-5 bottom-[calc(0.95rem+env(safe-area-inset-bottom))] z-30 flex items-center justify-between"
        >
          <AudioCornerButton
            isVideoSlide={isVideoSlide}
            videoMuted={videoMuted}
            videoAudioPlaying={videoAudioPlaying}
            activeTrackSrc={activeTrackSrc}
            activeStartSec={activeStartSec}
            onToggleVideoMute={handleToggleVideoMute}
          />

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Share slide to Instagram Stories or social media"
              title="Share Story Card"
              className="flex h-9 w-9 items-center justify-center rounded-full replay-icon-btn text-white transition active:scale-92 cursor-pointer"
            >
              <Share className="h-4 w-4" />
            </button>

            {currentIndex > 0 && (
              <button
                type="button"
                onClick={() => goToSlide(0)}
                aria-label="Back to cover"
                title="Back to start"
                className="flex h-9 w-9 items-center justify-center rounded-full replay-icon-btn text-white transition active:scale-92 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Next Button */}
      <button
        type="button"
        onClick={goNext}
        disabled={currentIndex === totalSlides - 1}
        aria-label="Next slide"
        className="hidden sm:flex ml-6 h-11 w-11 items-center justify-center rounded-full replay-icon-btn text-white transition disabled:opacity-15 disabled:pointer-events-none cursor-pointer z-20"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Lazy-Loaded Modals (0 bytes parsed until user opens them) */}
      <Suspense fallback={null}>
        {lightboxItem && (
          <LightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
        )}

        {shareOpen && (
          <ShareSlideModal
            open={shareOpen}
            context={shareContext}
            onClose={() => setShareOpen(false)}
          />
        )}

        {import.meta.env.DEV && DevTextEditor && editorOpen && onUpdateData && onResetData && (
          <DevTextEditor
            open={editorOpen}
            activeSlideId={activeMeta.id}
            activeSlideLabel={activeMeta.label}
            data={data}
            onChange={onUpdateData}
            onReset={onResetData}
            onPreviewAudioStart={(sec) => audioEngine.seekTo(sec)}
            onClose={() => setEditorOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
