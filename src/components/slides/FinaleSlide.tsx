import { memo } from 'react';
import { motion } from 'framer-motion';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';

interface FinaleSlideProps {
  data: WrappedConfig;
  onJumpToSlide: (slideIndex: number) => void;
}

export const FinaleSlide = memo(function FinaleSlide({ data, onJumpToSlide }: FinaleSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
      {/* Full-bleed cover photo underneath with vibrant warm Replay wash */}
      <img
        src={data.heroCoverPhoto}
        alt={data.coupleTitle}
        decoding="async"
        className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_32%] select-none"
      />
      <ReplayHorizontalSweep delay={0.08} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FF6B00]/42 via-black/42 to-black/88"
      />

      {/* Top editorial heading directly on the full-bleed scene */}
      <div className="relative z-20">
        <p className="text-[13.5px] text-white/85">
          <MaskedLine delay={0.04}>Christmas 2026 · {data.anniversaryStartLabel}</MaskedLine>
        </p>
        <h2 className="mt-1 font-display text-[38px] sm:text-[46px] leading-[1.02] text-white">
          <MaskedLine delay={0.12}>Merry Christmas,</MaskedLine>
          <MaskedLine delay={0.2}>{data.recipientName}.</MaskedLine>
        </h2>
      </div>

      {/* Bottom stats & clean Replay navigation (only actual buttons intercept taps) */}
      <div className="relative z-20 space-y-4">
        <motion.p
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.24, duration: 0.6, ease: REPLAY_SWEEP_EASE }}
          className="text-[14.5px] leading-relaxed text-white/92"
        >
          “{data.finaleQuote}”
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32, duration: 0.55, ease: APPLE_EASE }}
          className="grid grid-cols-3 border-y border-white/25 py-3 text-left"
        >
          <div>
            <p className="font-numeral text-[26px] leading-none text-white">
              {data.stats.daysTogether}
            </p>
            <p className="mt-1 font-accent text-[10.5px] uppercase text-white/75">
              Days
            </p>
          </div>
          <div>
            <p className="font-numeral text-[24px] leading-none text-white">
              {data.stats.herRoom}·{data.stats.hisRoom}
            </p>
            <p className="mt-1 font-accent text-[10.5px] uppercase text-white/75">
              Rooms
            </p>
          </div>
          <div>
            <p className="font-numeral text-[24px] leading-none text-white">
              JAN 7
            </p>
            <p className="mt-1 font-accent text-[10.5px] uppercase text-white/75">
              48H Film
            </p>
          </div>
        </motion.div>

        {/* Clean compact jump links */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Week 1', index: 2 },
            { label: 'Week 2', index: 3 },
            { label: 'The Vision', index: 6 },
            { label: 'Chihiro', index: 8 },
            { label: 'Partners', index: 9 },
            { label: 'Week 3', index: 10 },
            { label: 'Jellyfish', index: 11 },
            { label: 'Week 4', index: 12 },
            { label: 'Friends', index: 13 },
            { label: 'Wildwood', index: 14 },
            { label: 'Video', index: 15 },
            { label: 'Xmas Songs', index: 19 },
            { label: 'Gift I', index: 20 },
            { label: 'Gift II', index: 21 },
            { label: 'Letter', index: 22 },
            { label: 'Jan 7', index: 23 },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onJumpToSlide(item.index)}
              className="rounded-full replay-icon-btn px-3 py-1.5 font-accent text-[11px] text-white transition cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onJumpToSlide(25)}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white hover:bg-white/92 text-black px-5 py-3 font-accent text-[14.5px] shadow-xl transition active:scale-[0.97] cursor-pointer"
        >
          <span>One Last Thing →</span>
        </button>
      </div>
    </div>
  );
});
