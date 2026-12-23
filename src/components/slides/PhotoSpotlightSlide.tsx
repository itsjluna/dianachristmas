import { memo } from 'react';
import { motion } from 'framer-motion';
import { Expand } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { PhotoSpotlight } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface PhotoSpotlightSlideProps {
  spotlight: PhotoSpotlight;
  fullBleed?: boolean;
  onOpenLightbox: (item: LightboxItem) => void;
}

export const PhotoSpotlightSlide = memo(function PhotoSpotlightSlide({
  spotlight,
  fullBleed = false,
  onOpenLightbox,
}: PhotoSpotlightSlideProps) {
  const openFull = () =>
    onOpenLightbox({
      src: spotlight.imageSrc,
      title: spotlight.title,
      subtitle: `${spotlight.dateLabel} · ${spotlight.locationLabel}`,
      caption: spotlight.caption,
    });

  // Full-size edge-to-edge photo showcase (used for My Favorite Picture)
  if (fullBleed) {
    return (
      <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-black">
        <motion.img
          src={spotlight.imageSrc}
          alt={spotlight.title}
          initial={{ scale: 1.09, x: 24, opacity: 0.75 }}
          animate={{ scale: 1.02, x: 0, opacity: 1 }}
          transition={{ duration: 0.82, ease: REPLAY_SWEEP_EASE }}
          className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
        />

        <ReplayHorizontalSweep delay={0.1} />

        {/* Atmospheric top & bottom scrim for crisp white typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/38 via-transparent to-black/86"
        />

        {/* Subtle zoom button */}
        <button
          type="button"
          data-interactive="true"
          onClick={(e) => {
            e.stopPropagation();
            openFull();
          }}
          aria-label="View full picture"
          className="absolute right-5 top-[calc(5.25rem+env(safe-area-inset-top))] z-20 flex h-8 w-8 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
        >
          <Expand className="h-3.5 w-3.5" />
        </button>

        {/* Bottom editorial lockup */}
        <div className="relative z-20 px-6 pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
          <p className="text-[13px] font-medium text-white/85">
            <MaskedLine delay={0.04}>{spotlight.eyebrow}</MaskedLine>
          </p>

          <h2 className="mt-1 font-display text-[38px] sm:text-[46px] leading-[1.02] text-white">
            <MaskedLine delay={0.12}>{spotlight.title}</MaskedLine>
          </h2>

          {spotlight.subtitle && (
            <motion.p
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.22, duration: 0.55, ease: APPLE_EASE }}
              className="mt-1.5 font-accent text-[15px] leading-snug text-white/92"
            >
              {spotlight.subtitle}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.55, ease: APPLE_EASE }}
            className="mt-3 border-t border-white/22 pt-2.5"
          >
            <p className="font-accent text-[11px] uppercase tracking-wider text-white/75">
              {spotlight.locationLabel} · {spotlight.dateLabel}
            </p>
            <p className="mt-1 text-[13.5px] leading-snug text-white/90">
              {spotlight.caption}
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Pure left-aligned Replay header */}
      <div>
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{spotlight.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[34px] sm:text-[42px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>{spotlight.title}</MaskedLine>
        </h2>
        <motion.p
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.19, duration: 0.55, ease: APPLE_EASE }}
          className="mt-1.5 text-[13.5px] leading-snug text-white/88"
        >
          {spotlight.subtitle}
        </motion.p>
      </div>

      {/* Crisp Borderless Square Portrait (only the portrait itself intercepts taps) */}
      <div className="my-auto pt-3 flex flex-col gap-3.5">
        <motion.div
          data-interactive="true"
          initial={{ opacity: 0, scale: 0.93, x: 44 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.56, ease: REPLAY_SWEEP_EASE }}
          onClick={(e) => {
            e.stopPropagation();
            openFull();
          }}
          className="group relative mx-auto w-full aspect-square max-h-[min(324px,39dvh)] max-w-[min(324px,39dvh)] overflow-hidden rounded-[12px] ring-1 ring-white/22 shadow-[0_22px_50px_rgba(0,0,0,0.3)] cursor-pointer will-change-transform"
        >
          <img
            src={spotlight.imageSrc}
            alt={spotlight.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] select-none"
          />
          <ReplayHorizontalSweep delay={0.18} />
          <span className="absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-md text-white">
            <Expand className="h-3.5 w-3.5" />
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.5, ease: APPLE_EASE }}
          className="min-h-[58px]"
        >
          <p className="font-accent text-[11.5px] uppercase text-white/85">
            {spotlight.locationLabel} · {spotlight.dateLabel}
          </p>
          <p className="mt-1 text-[13.5px] leading-snug text-white/92">
            {spotlight.caption}
          </p>
        </motion.div>
      </div>
    </div>
  );
});
