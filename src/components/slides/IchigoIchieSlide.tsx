import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { IchigoIchieClosing } from '../../data/wrappedData';

interface IchigoIchieSlideProps {
  closing: IchigoIchieClosing;
  onReplay: () => void;
}

export function IchigoIchieSlide({ closing, onReplay }: IchigoIchieSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
      {/* Full-size background image */}
      {closing.backgroundImageSrc && (
        <img
          src={closing.backgroundImageSrc}
          alt={closing.headline}
          className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_35%] brightness-[0.65] saturate-[1.08] select-none"
        />
      )}

      <ReplayHorizontalSweep delay={0.12} />

      {/* Rich twilight gradient veil for effortless readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#131836]/65 via-black/40 to-black/86"
      />

      {/* Subtle top eyebrow */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/80">
          <MaskedLine delay={0.05}>{closing.eyebrow}</MaskedLine>
        </p>
      </div>

      {/* Centered-left timeless Japanese + English typographic finale */}
      <div className="relative z-20 my-auto flex flex-col gap-5">
        {/* Kanji + Hiragana + Romaji lockup */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.14, duration: 0.82, ease: REPLAY_SWEEP_EASE }}
          className="space-y-1.5"
        >
          <p className="font-jp text-[52px] sm:text-[60px] font-medium tracking-[0.12em] leading-none text-white">
            {closing.kanji}
          </p>
          <p className="font-jp text-[16px] sm:text-[18px] tracking-[0.22em] text-white/85">
            {closing.hiragana}
          </p>
          <p className="font-accent text-[14px] tracking-[0.2em] uppercase text-white/75 pt-0.5">
            {closing.romaji}
          </p>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.25, duration: 0.6, ease: APPLE_EASE }}
          style={{ transformOrigin: 'left' }}
          className="h-[1px] w-14 bg-white/45"
        />

        {/* Main English Headline */}
        <h2 className="font-display text-[36px] sm:text-[42px] leading-[1.06] text-white">
          <MaskedLine delay={0.28}>{closing.headline}</MaskedLine>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.7, ease: APPLE_EASE }}
          className="text-[14px] leading-relaxed text-white/88 max-w-[310px]"
        >
          {closing.meaning}
        </motion.p>
      </div>

      {/* Quiet sign-off & Replay Again button (Matches end of Replay '25 Highlight Reel) */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 space-y-3"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.58, duration: 0.7 }}
          className="font-display text-[18px] text-white/95"
        >
          {closing.signOff}
        </motion.p>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-full replay-icon-btn px-5 py-2.5 font-accent text-[13px] text-white transition active:scale-95 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Watch Replay Again</span>
        </button>
      </div>
    </div>
  );
}
