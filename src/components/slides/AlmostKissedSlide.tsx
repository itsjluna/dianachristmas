import { memo } from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, REPLAY_SWEEP_EASE } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';

interface AlmostKissedSlideProps {
  data: WrappedConfig['almostKissed'];
}

export const AlmostKissedSlide = memo(function AlmostKissedSlide({ data }: AlmostKissedSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Left-aligned Replay header */}
      <div>
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{data.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[38px] sm:text-[44px] leading-[1.0] text-white">
          <MaskedLine delay={0.11}>{data.title}</MaskedLine>
        </h2>
        <motion.p
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.55, ease: APPLE_EASE }}
          className="mt-1.5 text-[13.5px] leading-snug text-white/90"
        >
          {data.subtitle}
        </motion.p>
      </div>

      {/* Apple Replay '25 Horizontal-Sweep Numbered Timeline List */}
      <div className="my-auto divide-y divide-white/22">
        {data.entries.map((entry, idx) => (
          <motion.div
            key={entry.rank}
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: 0.16 + idx * 0.08,
              duration: 0.52,
              ease: REPLAY_SWEEP_EASE,
            }}
            className="flex items-start gap-3.5 py-3"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/30 backdrop-blur-sm font-numeral text-[15px] leading-none text-white">
              {entry.rank}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[16px] leading-tight text-white">
                {entry.title}
              </p>
              <p className="mt-1 text-[12.5px] leading-snug text-white/88">
                {entry.detail}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Playful transition teaser leading straight into CHIHIRO */}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.52, duration: 0.55, ease: APPLE_EASE }}
        className="font-accent text-[12.5px] text-white/92"
      >
        {data.footerNote}
      </motion.p>
    </div>
  );
});
