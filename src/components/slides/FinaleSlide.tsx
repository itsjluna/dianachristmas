import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';

interface FinaleSlideProps {
  data: WrappedConfig;
  onJumpToSlide: (slideIndex: number) => void;
  onReplay: () => void;
}

export function FinaleSlide({ data, onJumpToSlide, onReplay }: FinaleSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
      {/* Full-bleed cover photo underneath with vibrant warm Replay wash */}
      <img
        src={data.heroCoverPhoto}
        alt={data.coupleTitle}
        className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_32%] brightness-[0.68] saturate-[1.15]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FF6B00]/35 via-black/25 to-black/80"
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

      {/* Bottom stats & clean Replay navigation */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 space-y-5"
      >
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.65, ease: APPLE_EASE }}
          className="text-[15px] leading-relaxed text-white/92"
        >
          “{data.finaleQuote}”
        </motion.p>

        <div className="grid grid-cols-3 border-y border-white/25 py-3.5 text-left">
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
              Our Film
            </p>
          </div>
        </div>

        {/* Clean compact jump links */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Sudbury', index: 2 },
            { label: 'Chihiro', index: 3 },
            { label: 'Gift I', index: 7 },
            { label: 'Gift II', index: 8 },
            { label: 'Letter', index: 9 },
            { label: 'Jan 7', index: 10 },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onJumpToSlide(item.index)}
              className="rounded-full replay-icon-btn px-3.5 py-1.5 font-accent text-[12px] text-white transition cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onReplay}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white hover:bg-white/92 text-black px-5 py-3.5 font-accent text-[14.5px] shadow-xl transition active:scale-[0.97] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Watch Replay Again</span>
        </button>
      </div>
    </div>
  );
}
