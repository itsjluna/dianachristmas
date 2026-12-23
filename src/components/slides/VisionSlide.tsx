import { memo } from 'react';
import { motion } from 'framer-motion';
import { Expand } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { VisionFeature } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface VisionSlideProps {
  data: VisionFeature;
  onOpenLightbox: (item: LightboxItem) => void;
}

export const VisionSlide = memo(function VisionSlide({ data, onOpenLightbox }: VisionSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-black">
      {/* Fullscreen edge-to-edge picture space with Replay horizontal settle */}
      <motion.img
        src={data.imageSrc}
        alt={data.title}
        decoding="async"
        initial={{ scale: 1.09, x: 24, opacity: 0.68 }}
        animate={{ scale: 1.02, x: 0, opacity: 1 }}
        transition={{ duration: 0.85, ease: REPLAY_SWEEP_EASE }}
        className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
      />

      <ReplayHorizontalSweep delay={0.08} />

      {/* Subtle atmospheric top & bottom legibility scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/38 via-transparent to-black/84"
      />

      {/* Subtle zoom button */}
      <button
        type="button"
        data-interactive="true"
        onClick={(e) => {
          e.stopPropagation();
          onOpenLightbox({
            src: data.imageSrc,
            title: data.title,
            subtitle: data.subtitle,
            caption: data.caption,
          });
        }}
        aria-label="View full picture"
        className="absolute right-5 top-[calc(5.25rem+env(safe-area-inset-top))] z-20 flex h-8 w-8 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
      >
        <Expand className="h-3.5 w-3.5" />
      </button>

      {/* Bottom editorial lockup directly over fullscreen photo */}
      <div className="relative z-20 px-6 pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
        {data.eyebrow && (
          <p className="text-[13px] font-medium text-white/85">
            <MaskedLine delay={0.05}>{data.eyebrow}</MaskedLine>
          </p>
        )}

        <h2 className="mt-1 font-display text-[44px] sm:text-[50px] leading-[1.02] text-white">
          <MaskedLine delay={0.14}>{data.title}</MaskedLine>
        </h2>

        <motion.p
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.26, duration: 0.58, ease: APPLE_EASE }}
          className="mt-2 font-accent text-[16px] sm:text-[18px] leading-snug text-white/92"
        >
          {data.subtitle}
        </motion.p>

        {data.caption && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, duration: 0.58, ease: APPLE_EASE }}
            className="mt-2 max-w-[310px] text-[13.5px] leading-snug text-white/82"
          >
            {data.caption}
          </motion.p>
        )}
      </div>
    </div>
  );
});
