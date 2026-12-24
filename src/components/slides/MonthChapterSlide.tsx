import { memo, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, VolumeX } from 'lucide-react';
import { MaskedLine, ReplayHorizontalSweep } from '../MotionPrimitives';
import { isVideoSrc } from '../../utils/media';
import type { MonthChapter } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface MonthChapterSlideProps {
  chapter: MonthChapter;
  eyebrowOverride?: string;
  titleOverride?: string;
  subtitleOverride?: string;
  onActivePhotoChange?: (index: number) => void;
  onOpenLightbox: (item: LightboxItem) => void;
}

export const MonthChapterSlide = memo(function MonthChapterSlide({
  chapter,
  eyebrowOverride,
  titleOverride,
  subtitleOverride,
  onActivePhotoChange,
  onOpenLightbox,
}: MonthChapterSlideProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [photoDir, setPhotoDir] = useState(1);
  const [videoReady, setVideoReady] = useState(false);
  const [videoBuffering, setVideoBuffering] = useState(false);
  const cardVideoRef = useRef<HTMLVideoElement | null>(null);

  const photos = chapter.photos;
  const safeIndex = activeIndex < photos.length ? activeIndex : 0;
  const current = photos[safeIndex] ?? photos[0];
  const currentIsVideo = isVideoSrc(current.src);

  // Reset loading overlay when switching cards (and mark ready immediately if already cached)
  useEffect(() => {
    if (!currentIsVideo) {
      setVideoReady(false);
      setVideoBuffering(false);
      return;
    }
    const el = cardVideoRef.current;
    if (el && el.readyState >= 2) {
      setVideoReady(true);
      setVideoBuffering(false);
    } else {
      setVideoReady(false);
      setVideoBuffering(false);
    }
  }, [current.src, currentIsVideo]);

  // Quietly warm the remaining photos of this week after entrance settles
  useEffect(() => {
    if (photos.length <= 1) return;
    const timer = window.setTimeout(() => {
      for (let i = 1; i < photos.length; i++) {
        const src = photos[i]?.src;
        if (!src || isVideoSrc(src)) continue;
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [photos]);

  const stepPhoto = (delta: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = (safeIndex + delta + photos.length) % photos.length;
    setPhotoDir(delta > 0 ? 1 : -1);
    setActiveIndex(next);
    onActivePhotoChange?.(next);
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Pure left-aligned Apple Replay '25 Header (100% GPU CSS animations) */}
      <div>
        <p className="text-[13.5px] text-white/85">
          <MaskedLine delay={0.04}>
            {eyebrowOverride ?? chapter.eyebrow}
          </MaskedLine>
        </p>

        <h2 className="mt-0.5 font-display text-[36px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>
            {titleOverride ?? chapter.headline}
          </MaskedLine>
        </h2>

        <p
          style={{ animationDelay: '160ms' }}
          className="replay-slide-text-in mt-1.5 text-[14px] leading-snug text-white/88"
        >
          {subtitleOverride ?? chapter.subheadline}
        </p>
      </div>

      {/* Crisp Pure-GPU Slide & Shine Swipe Square Card (zero JS Framer Motion frame contention!) */}
      <div className="my-auto pt-3 flex flex-col gap-3.5">
        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="relative mx-auto w-full aspect-square max-h-[min(324px,39dvh)] max-w-[min(324px,39dvh)]"
        >
          <div
            key={`${chapter.id}-${current.id}`}
            onClick={() =>
              onOpenLightbox({
                src: current.src,
                title: current.date,
                subtitle: current.location
                  ? `${chapter.monthLabel} · ${current.location}`
                  : chapter.monthLabel,
                caption: current.caption,
              })
            }
            className={`group relative h-full w-full overflow-hidden rounded-[12px] bg-black/20 ring-1 ring-white/22 shadow-[0_20px_44px_rgba(0,0,0,0.28)] cursor-pointer ${
              photoDir >= 0 ? 'replay-card-enter-next' : 'replay-card-enter-prev'
            }`}
          >
            {currentIsVideo ? (
              <>
                <video
                  ref={cardVideoRef}
                  src={current.src}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onLoadedData={() => setVideoReady(true)}
                  onCanPlay={() => setVideoReady(true)}
                  onPlaying={() => {
                    setVideoReady(true);
                    setVideoBuffering(false);
                  }}
                  onWaiting={() => setVideoBuffering(true)}
                  className={`h-full w-full object-cover select-none transition-opacity duration-350 ${
                    videoReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Smooth loading shimmer & spinner until the weekly clip is ready to autoplay */}
                {(!videoReady || videoBuffering) && (
                  <div
                    aria-label="Loading video"
                    className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-300 ${
                      !videoReady ? 'bg-black/38' : 'bg-black/22'
                    }`}
                  >
                    {!videoReady && (
                      <div
                        aria-hidden="true"
                        className="replay-video-shimmer absolute inset-y-0 -left-1/3 w-2/3"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)',
                        }}
                      />
                    )}
                    <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-black/45 ring-1 ring-white/20">
                      <span className="replay-video-spinner h-5 w-5 rounded-full border-2 border-white/25 border-t-white" />
                    </span>
                    {!videoReady && (
                      <span className="mt-2.5 rounded-full bg-black/45 px-2.5 py-0.5 font-accent text-[10.5px] tracking-wide text-white/90">
                        Loading clip…
                      </span>
                    )}
                  </div>
                )}

                <span className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-1 font-accent text-[10.5px] text-white/95">
                  <VolumeX className="h-3 w-3" />
                  <span>Tap for sound</span>
                </span>
              </>
            ) : (
              <img
                src={current.src}
                alt={current.caption}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] select-none"
              />
            )}

            {/* Crisp GPU diagonal Shine Swipe gliding across the incoming photo */}
            <ReplayHorizontalSweep delay={0.14} />

            <span className="absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/42 backdrop-blur-md text-white">
              <Expand className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Clean side arrows for browsing photos within the week */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => stepPhoto(-1, e)}
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/44 hover:bg-black/62 backdrop-blur-md text-white transition-transform active:scale-90 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => stepPhoto(1, e)}
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/44 hover:bg-black/62 backdrop-blur-md text-white transition-transform active:scale-90 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Clean borderless photo caption & minimal dot pager directly on the color field */}
        <div className="min-h-[60px]">
          <div className="flex items-center justify-between gap-2">
            <p className="font-accent text-[12px] text-white/90">
              {current.date}
              {current.location ? ` · ${current.location}` : ''}
            </p>

            {photos.length > 1 && (
              <div className="flex items-center gap-1.5">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      setPhotoDir(idx >= safeIndex ? 1 : -1);
                      setActiveIndex(idx);
                      onActivePhotoChange?.(idx);
                    }}
                    aria-label={`Photo ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === safeIndex
                        ? 'w-5 bg-white'
                        : 'w-1.5 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <p
            key={current.id}
            className="replay-caption-fade mt-1 text-[13.5px] leading-snug text-white/92"
          >
            {current.caption}
          </p>
        </div>
      </div>
    </div>
  );
});
