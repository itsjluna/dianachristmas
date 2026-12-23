import { memo } from 'react';
import { motion } from 'framer-motion';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { HeartCareMoment } from '../../data/wrappedData';

interface HeartCareSlideProps {
  moment: HeartCareMoment;
}

export const HeartCareSlide = memo(function HeartCareSlide({ moment }: HeartCareSlideProps) {
  const hasBgPhoto = Boolean(moment.optionalPhotoSrc);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Optional full-size background image */}
      {hasBgPhoto && (
        <>
          <img
            src={moment.optionalPhotoSrc}
            alt={moment.title}
            className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_35%] brightness-[0.6] saturate-[1.08] select-none"
          />
          <ReplayHorizontalSweep delay={0.1} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3A161A]/70 via-black/45 to-black/84"
          />
        </>
      )}

      {/* Left-aligned sincere header */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{moment.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[38px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>{moment.title}</MaskedLine>
        </h2>
        <motion.p
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.55, ease: APPLE_EASE }}
          className="mt-1.5 text-[14px] leading-snug text-white/88"
        >
          {moment.subtitle}
        </motion.p>
      </div>

      {/* Clean Editorial Tribute directly on background */}
      <div className="relative z-20 my-auto space-y-4 border-y border-white/28 py-5">
        {moment.paragraphs.map((paragraph, idx) => (
          <motion.p
            key={idx}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: 0.2 + idx * 0.11,
              duration: 0.58,
              ease: REPLAY_SWEEP_EASE,
            }}
            className="text-[14.5px] sm:text-[15px] leading-[1.6] text-white/95"
          >
            {paragraph}
          </motion.p>
        ))}
      </div>

      {/* Tender sign-off */}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.54, duration: 0.58, ease: APPLE_EASE }}
        className="relative z-20 font-display text-[19px] leading-snug text-white"
      >
        {moment.closingNote}
      </motion.p>
    </div>
  );
});
