import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { WrappedConfig } from '../data/wrappedData';
import type { MusicController } from '../hooks/useBackgroundMusic';
import { APPLE_EASE, ReplayColorField } from './MotionPrimitives';
import { LightboxModal, type LightboxItem } from './LightboxModal';
import { IntroSlide } from './slides/IntroSlide';
import { StatsSlide } from './slides/StatsSlide';
import { MonthChapterSlide } from './slides/MonthChapterSlide';
import { TopMomentsSlide } from './slides/TopMomentsSlide';
import { OurSongSlide } from './slides/OurSongSlide';
import { IllustrationGiftSlide } from './slides/IllustrationGiftSlide';
import { LetterGiftSlide } from './slides/LetterGiftSlide';
import { NextChapterSlide } from './slides/NextChapterSlide';
import { FinaleSlide } from './slides/FinaleSlide';

interface StoryShellProps {
  data: WrappedConfig;
  music: MusicController;
  canPreviewCountdown?: boolean;
  onShowCountdown?: () => void;
}

interface SlideMeta {
  id: string;
  label: string;
  fullBleed?: boolean;
  background: string;
  bloomColor?: string;
  bloomPosition?: string;
  bottomBand?: boolean;
}

const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    scale: direction > 0 ? 1.04 : 0.96,
    filter: 'blur(8px)',
  }),
  center: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
  },
  exit: (direction: number) => ({
    opacity: 0,
    scale: direction > 0 ? 0.96 : 1.04,
    filter: 'blur(8px)',
  }),
};

export function StoryShell({
  data,
  music,
  canPreviewCountdown = false,
  onShowCountdown,
}: StoryShellProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [lightboxItem, setLightboxItem] = useState<LightboxItem | null>(null);
  const [unwrappedGifts, setUnwrappedGifts] = useState<Record<string, boolean>>({});
  const [letterOpened, setLetterOpened] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Authentic Apple Music Replay '25 sun-drenched chromatic color fields
  const slides: SlideMeta[] = [
    {
      id: 'intro',
      label: 'Cover',
      fullBleed: true,
      background: '#000000',
    },
    {
      id: 'stats',
      label: '73 Days',
      background: 'linear-gradient(165deg, #FF9900 0%, #FFB703 44%, #FF6B00 100%)',
      bloomColor: 'rgba(66, 226, 155, 0.88)',
      bloomPosition: '20% 34%',
    },
    {
      id: 'sudbury',
      label: 'Sudbury',
      background: 'linear-gradient(170deg, #74B3AA 0%, #3E7B77 52%, #599993 100%)',
      bloomColor: 'rgba(155, 224, 212, 0.4)',
      bloomPosition: '78% 18%',
      bottomBand: true,
    },
    {
      id: 'chihiro',
      label: 'Chihiro',
      background: 'linear-gradient(170deg, #A3A9AE 0%, #C3C7CC 46%, #858B91 100%)',
      bloomColor: 'rgba(255, 255, 255, 0.35)',
      bloomPosition: '22% 24%',
      bottomBand: true,
    },
    {
      id: 'november',
      label: 'November',
      background: 'linear-gradient(165deg, #E84A5F 0%, #FF7D74 48%, #C4344E 100%)',
      bloomColor: 'rgba(255, 198, 122, 0.45)',
      bloomPosition: '80% 26%',
      bottomBand: true,
    },
    {
      id: 'top-moments',
      label: 'Highlights',
      background: 'linear-gradient(165deg, #4E73C7 0%, #7396DF 48%, #36529A 100%)',
      bloomColor: 'rgba(255, 148, 178, 0.38)',
      bloomPosition: '18% 24%',
    },
    {
      id: 'december',
      label: 'December',
      background: 'linear-gradient(165deg, #9C6782 0%, #BF889F 48%, #734862 100%)',
      bloomColor: 'rgba(255, 212, 186, 0.34)',
      bloomPosition: '76% 24%',
      bottomBand: true,
    },
    {
      id: 'gift-1',
      label: 'Gift 1',
      background: 'linear-gradient(165deg, #DC4B5A 0%, #F2886B 48%, #B8374B 100%)',
      bloomColor: 'rgba(255, 224, 150, 0.38)',
      bloomPosition: '24% 28%',
      bottomBand: true,
    },
    {
      id: 'gift-2',
      label: 'Gift 2',
      background: 'linear-gradient(165deg, #4281B5 0%, #75AFD0 48%, #2E5F8C 100%)',
      bloomColor: 'rgba(155, 232, 220, 0.36)',
      bloomPosition: '74% 24%',
      bottomBand: true,
    },
    {
      id: 'gift-3',
      label: 'Letter',
      background: 'linear-gradient(165deg, #C78758 0%, #DFB086 48%, #A2653E 100%)',
      bloomColor: 'rgba(255, 232, 192, 0.32)',
      bloomPosition: '25% 22%',
    },
    {
      id: 'next-chapter',
      label: '2026 · 2027',
      background: 'linear-gradient(165deg, #FF7300 0%, #FFAE00 50%, #FF8200 100%)',
      bloomColor: 'rgba(255, 228, 128, 0.42)',
      bloomPosition: '78% 28%',
    },
    {
      id: 'finale',
      label: 'Summary',
      fullBleed: true,
      background: '#000000',
    },
  ];

  const totalSlides = slides.length;
  const activeMeta = slides[currentIndex];

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      if (clamped === currentIndex) return;
      setDirection(clamped > currentIndex ? 1 : -1);
      setCurrentIndex(clamped);
    },
    [currentIndex, totalSlides]
  );

  const goNext = useCallback(() => {
    if (currentIndex < totalSlides - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, totalSlides]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxItem) return;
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
  }, [goNext, goPrev, lightboxItem]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-interactive="true"]') || target.closest('button, a')) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width * 0.28) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const renderSlide = () => {
    switch (currentIndex) {
      case 0:
        return (
          <IntroSlide
            data={data}
            audioAvailable={music.audioAvailable}
            onStart={() => {
              music.startPlayback();
              goNext();
            }}
          />
        );
      case 1:
        return <StatsSlide data={data} onOpenLightbox={setLightboxItem} />;
      case 2:
        return (
          <MonthChapterSlide
            chapter={data.months[0]}
            eyebrowOverride="Where It Started · October"
            titleOverride="Sudbury"
            subtitleOverride="Oct 13 · Cambrian College · Wonderland Snoopy & Halloween"
            onOpenLightbox={setLightboxItem}
          />
        );
      case 3:
        return <OurSongSlide data={data} music={music} />;
      case 4:
        return (
          <MonthChapterSlide
            chapter={data.months[1]}
            eyebrowOverride="Chapter 02 · November"
            titleOverride="Stargaze"
            subtitleOverride="Rooms 201 & 244 · Sushi runs · Wildwood at the cinema"
            onOpenLightbox={setLightboxItem}
          />
        );
      case 5:
        return (
          <TopMomentsSlide data={data} onOpenLightbox={setLightboxItem} />
        );
      case 6:
        return (
          <MonthChapterSlide
            chapter={data.months[2]}
            eyebrowOverride="Chapter 03 · December"
            titleOverride="Apart, never far"
            subtitleOverride="Proud of you recovering from surgery — missing you every day"
            onOpenLightbox={setLightboxItem}
          />
        );
      case 7:
        return (
          <IllustrationGiftSlide
            gift={data.illustrations[0]}
            isUnwrapped={Boolean(unwrappedGifts[data.illustrations[0].id])}
            onUnwrap={() =>
              setUnwrappedGifts((prev) => ({
                ...prev,
                [data.illustrations[0].id]: true,
              }))
            }
            onRewrap={() =>
              setUnwrappedGifts((prev) => ({
                ...prev,
                [data.illustrations[0].id]: false,
              }))
            }
            onOpenLightbox={setLightboxItem}
          />
        );
      case 8:
        return (
          <IllustrationGiftSlide
            gift={data.illustrations[1]}
            isUnwrapped={Boolean(unwrappedGifts[data.illustrations[1].id])}
            onUnwrap={() =>
              setUnwrappedGifts((prev) => ({
                ...prev,
                [data.illustrations[1].id]: true,
              }))
            }
            onRewrap={() =>
              setUnwrappedGifts((prev) => ({
                ...prev,
                [data.illustrations[1].id]: false,
              }))
            }
            onOpenLightbox={setLightboxItem}
          />
        );
      case 9:
        return (
          <LetterGiftSlide
            letter={data.letter}
            recipientName={data.recipientName}
            isOpened={letterOpened}
            onOpen={() => setLetterOpened(true)}
            onCloseEnvelope={() => setLetterOpened(false)}
          />
        );
      case 10:
        return <NextChapterSlide data={data} />;
      case 11:
      default:
        return (
          <FinaleSlide
            data={data}
            onJumpToSlide={goToSlide}
            onReplay={() => goToSlide(0)}
          />
        );
    }
  };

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
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-dvh w-full sm:h-[min(856px,93dvh)] sm:w-[412px] sm:rounded-[44px] sm:ring-1 sm:ring-white/15 sm:shadow-[0_40px_110px_rgba(0,0,0,0.75)] overflow-hidden bg-black select-none"
      >
        {/* Vibrant Chromatic Replay Color Field */}
        {!activeMeta.fullBleed && (
          <ReplayColorField
            key={`bg-${activeMeta.id}`}
            background={activeMeta.background}
            bloomColor={activeMeta.bloomColor}
            bloomPosition={activeMeta.bloomPosition}
            bottomBand={activeMeta.bottomBand}
          />
        )}

        {/* Exact Apple Music Replay '25 Top Chrome */}
        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 top-0 z-30 px-4 pt-[calc(0.875rem+env(safe-area-inset-top))]"
        >
          {/* Thin white story progress bars */}
          <div className="flex items-center gap-[4px]">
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
                    <motion.span
                      initial={false}
                      animate={{ width: isFilled ? '100%' : '0%' }}
                      transition={{ duration: 0.35, ease: APPLE_EASE }}
                      className="block h-full rounded-full bg-white"
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Two-line Replay'26 / Diana left header + right label (exact screenshot layout) */}
          <div className="mt-2 flex items-start justify-between px-1">
            <div className="leading-tight">
              <p className="font-accent text-[14px] text-white">
                Replay’26
              </p>
              <p className="text-[12.5px] text-white/85">
                {data.recipientName}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <span className="font-accent text-[12.5px] text-white/90">
                3 Months
              </span>
              {canPreviewCountdown && onShowCountdown && (
                <button
                  type="button"
                  onClick={onShowCountdown}
                  title="Preview Midnight Lock"
                  aria-label="Preview Midnight Lock"
                  className="flex h-7 w-7 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Slide Content */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={activeMeta.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.48, ease: APPLE_EASE }}
            className="relative z-20 h-full w-full"
          >
            {renderSlide()}
          </motion.div>
        </AnimatePresence>

        {/* Exact Apple Music Replay '25 Bottom-Right Subtle Translucent Controls */}
        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] right-5 z-30 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={music.togglePlay}
            aria-label={music.isPlaying ? 'Mute audio' : 'Play audio'}
            title={
              music.audioAvailable
                ? music.isPlaying
                  ? 'Pause Chihiro'
                  : 'Play Chihiro'
                : 'Add public/media/audio/our-song.mp3'
            }
            className="flex h-8 w-8 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
          >
            {music.isPlaying ? (
              <span className="flex h-3 items-end gap-[2px]">
                <span className="apple-wave-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0s' }} />
                <span className="apple-wave-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0.2s' }} />
                <span className="apple-wave-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0.35s' }} />
              </span>
            ) : music.audioAvailable ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-80" />
            )}
          </button>

          {currentIndex > 0 && (
            <button
              type="button"
              onClick={() => goToSlide(0)}
              aria-label="Back to cover"
              title="Back to start"
              className="flex h-8 w-8 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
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

      {/* Lightbox Modal */}
      <LightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </div>
  );
}
