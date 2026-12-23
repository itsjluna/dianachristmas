import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { MonthChapter } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface MonthChapterSlideProps {
  chapter: MonthChapter;
  eyebrowOverride?: string;
  titleOverride?: string;
  subtitleOverride?: string;
  onOpenLightbox: (item: LightboxItem) => void;
}

export function MonthChapterSlide({
  chapter,
  eyebrowOverride,
  titleOverride,
  subtitleOverride,
  onOpenLightbox,
}: MonthChapterSlideProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [photoDir, setPhotoDir] = useState(1);

  const photos = chapter.photos;
  const current = photos[activeIndex] ?? photos[0];

  useEffect(() => {
    setActiveIndex(0);
  }, [chapter.id]);

  const stepPhoto = (delta: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPhotoDir(delta > 0 ? 1 : -1);
    setActiveIndex((prev) => (prev + delta + photos.length) % photos.length);
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
      {/* Pure left-aligned Apple Replay '25 Header directly on vibrant color field (Matches 'Top City / Sydney') */}
      <div>
        <p className="text-[13.5px] text-white/85">
          <MaskedLine delay={0.04}>
            {eyebrowOverride ?? `${chapter.highlightLabel} · ${chapter.monthLabel}`}
          </MaskedLine>
        </p>

        <h2 className="mt-0.5 font-display text-[36px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>
            {titleOverride ?? chapter.headline}
          </MaskedLine>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.6, ease: APPLE_EASE }}
          className="mt-1.5 text-[14px] leading-snug text-white/85"
        >
          {subtitleOverride ?? chapter.subheadline}
        </motion.p>
      </div>

      {/* Crisp Borderless Square Photo Spotlight (No heavy dark box!) */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-auto pt-3 flex flex-col gap-3"
      >
        <div className="relative w-full aspect-square max-h-[min(330px,40dvh)] max-w-[min(330px,40dvh)] mx-auto">
          <AnimatePresence mode="wait" custom={photoDir}>
            <motion.div
              key={current.id}
              custom={photoDir}
              initial={{
                opacity: 0,
                scale: 0.96,
                x: photoDir > 0 ? 28 : -28,
                filter: 'blur(6px)',
              }}
              animate={{
                opacity: 1,
                scale: 1,
                x: 0,
                filter: 'blur(0px)',
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                x: photoDir > 0 ? -28 : 28,
                filter: 'blur(6px)',
              }}
              transition={{ duration: 0.42, ease: APPLE_EASE }}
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
              className="group relative h-full w-full overflow-hidden rounded-[12px] shadow-[0_22px_50px_rgba(0,0,0,0.28)] cursor-pointer"
            >
              <img
                src={current.src}
                alt={current.caption}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] select-none"
              />

              {/* Subtle top-right zoom icon */}
              <span className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-md text-white/95">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Clean side arrows for browsing photos within the month */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => stepPhoto(-1, e)}
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md text-white transition active:scale-90 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => stepPhoto(1, e)}
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md text-white transition active:scale-90 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Clean borderless photo caption & minimal dot pager directly on the color field */}
        <div className="min-h-[62px]">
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
                      setPhotoDir(idx >= activeIndex ? 1 : -1);
                      setActiveIndex(idx);
                    }}
                    aria-label={`Photo ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'w-5 bg-white'
                        : 'w-1.5 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <p className="mt-1 text-[13.5px] leading-snug text-white/90">
            {current.caption}
          </p>
        </div>
      </div>
    </div>
  );
}
