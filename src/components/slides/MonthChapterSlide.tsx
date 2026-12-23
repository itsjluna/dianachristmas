import { memo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, VolumeX } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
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

const cardVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 44 : -44,
    scale: 0.93,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.52, ease: REPLAY_SWEEP_EASE },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -36 : 36,
    scale: 0.95,
    transition: { duration: 0.2, ease: APPLE_EASE },
  }),
};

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

  const photos = chapter.photos;
  const safeIndex = activeIndex < photos.length ? activeIndex : 0;
  const current = photos[safeIndex] ?? photos[0];

  const stepPhoto = (delta: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = (safeIndex + delta + photos.length) % photos.length;
    setPhotoDir(delta > 0 ? 1 : -1);
    setActiveIndex(next);
    onActivePhotoChange?.(next);
  };

  const currentIsVideo = isVideoSrc(current.src);

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Pure left-aligned Apple Replay '25 Header directly on vibrant color field */}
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

        <motion.p
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.19, duration: 0.52, ease: APPLE_EASE }}
          className="mt-1.5 text-[14px] leading-snug text-white/88"
        >
          {subtitleOverride ?? chapter.subheadline}
        </motion.p>
      </div>

      {/* Crisp Dynamic Slide & Shine Swipe Square Card (only card/arrows/dots intercept taps) */}
      <div className="my-auto pt-3 flex flex-col gap-3.5">
        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="relative mx-auto w-full aspect-square max-h-[min(324px,39dvh)] max-w-[min(324px,39dvh)]"
        >
          <AnimatePresence mode="wait" custom={photoDir}>
            <motion.div
              key={`${chapter.id}-${current.id}`}
              custom={photoDir}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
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
              className="group relative h-full w-full overflow-hidden rounded-[12px] bg-black/20 ring-1 ring-white/22 shadow-[0_22px_50px_rgba(0,0,0,0.3)] cursor-pointer will-change-transform"
            >
              {currentIsVideo ? (
                <>
                  <video
                    src={current.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover select-none"
                  />
                  <span className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md px-2.5 py-1 font-accent text-[10.5px] text-white/95">
                    <VolumeX className="h-3 w-3" />
                    <span>Tap for sound</span>
                  </span>
                </>
              ) : (
                <img
                  src={current.src}
                  alt={current.caption}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] select-none"
                />
              )}

              {/* Crisp diagonal Shine Swipe gliding across the incoming photo */}
              <ReplayHorizontalSweep delay={0.14} />

              <span className="absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-md text-white">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Clean side arrows for browsing photos within the week */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => stepPhoto(-1, e)}
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/38 hover:bg-black/58 backdrop-blur-md text-white transition active:scale-90 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => stepPhoto(1, e)}
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/38 hover:bg-black/58 backdrop-blur-md text-white transition active:scale-90 cursor-pointer"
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

          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="mt-1 text-[13.5px] leading-snug text-white/92"
            >
              {current.caption}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
});
