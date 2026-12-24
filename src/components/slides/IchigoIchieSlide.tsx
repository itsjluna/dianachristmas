import { memo, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { IchigoIchieClosing } from '../../data/wrappedData';

interface IchigoIchieSlideProps {
  closing: IchigoIchieClosing;
  onNext: () => void;
}

interface SayingVariant {
  code: string;
  language: string;
  primary: string;
  hiragana?: string;
  sublabel: string;
  isJapanese?: boolean;
}

export const IchigoIchieSlide = memo(function IchigoIchieSlide({ closing, onNext }: IchigoIchieSlideProps) {
  const [sayingIndex, setSayingIndex] = useState(0);

  const sayings = useMemo<SayingVariant[]>(
    () => [
      {
        code: 'jp',
        language: 'Japanese',
        primary: closing.kanji,
        hiragana: closing.hiragana,
        sublabel: closing.romaji,
        isJapanese: true,
      },
      {
        code: 'en',
        language: 'English',
        primary: 'Once in a lifetime',
        sublabel: 'English',
      },
      {
        code: 'fr',
        language: 'Français',
        primary: "La rencontre d'une vie",
        sublabel: 'Français',
      },
      {
        code: 'es',
        language: 'Español',
        primary: 'Una vez en la vida',
        sublabel: 'Español',
      },
    ],
    [closing.kanji, closing.hiragana, closing.romaji]
  );

  const activeSaying = sayings[sayingIndex] ?? sayings[0];

  const handleNextSaying = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSayingIndex((prev) => (prev + 1) % sayings.length);
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
      {/* Full-size background image */}
      {closing.backgroundImageSrc && (
        <img
          src={closing.backgroundImageSrc}
          alt={closing.headline}
          decoding="async"
          className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_35%] select-none"
        />
      )}

      <ReplayHorizontalSweep delay={0.12} />

      {/* Rich twilight gradient veil for effortless readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#131836]/75 via-black/55 to-black/88"
      />

      {/* Subtle top eyebrow */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/80">
          <MaskedLine delay={0.05}>{closing.eyebrow}</MaskedLine>
        </p>
      </div>

      {/* Centered-left timeless multilingual saying + headline finale */}
      <div className="relative z-20 my-auto flex flex-col gap-5">
        {/* Multilingual Saying Lockup + Pulsating Responsive Next-Language Arrow */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.14, duration: 0.82, ease: REPLAY_SWEEP_EASE }}
          className="flex items-center justify-between gap-3"
        >
          <div className="min-w-0 flex-1 min-h-[88px] sm:min-h-[96px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSaying.code}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="space-y-1.5"
              >
                <p
                  className={
                    activeSaying.isJapanese
                      ? 'font-jp text-[46px] sm:text-[58px] font-medium tracking-[0.1em] leading-none text-white'
                      : 'font-display text-[32px] sm:text-[38px] leading-[1.06] text-white'
                  }
                >
                  {activeSaying.primary}
                </p>
                {activeSaying.hiragana && (
                  <p className="font-jp text-[16px] sm:text-[18px] tracking-[0.22em] text-white/85">
                    {activeSaying.hiragana}
                  </p>
                )}
                <p className="font-accent text-[13px] sm:text-[14px] tracking-[0.18em] uppercase text-white/75 pt-0.5">
                  {activeSaying.sublabel}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <button
              type="button"
              data-interactive="true"
              onClick={handleNextSaying}
              aria-label={`Change saying language (${sayingIndex + 1} of ${sayings.length}, currently ${activeSaying.language})`}
              title="Switch language"
              className="replay-pulse-circle group relative flex h-[52px] w-[52px] sm:h-[56px] sm:w-[56px] items-center justify-center rounded-full transition active:scale-92 cursor-pointer"
            >
              {/* Circular progression border wrapping the white arrow button */}
              <svg
                viewBox="0 0 56 56"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              >
                <circle
                  cx="28"
                  cy="28"
                  r="25.5"
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="2.6"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="25.5"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeDasharray={160.22}
                  strokeDashoffset={160.22 * (1 - (sayingIndex + 1) / sayings.length)}
                  className="transition-[stroke-dashoffset] duration-350 ease-out"
                />
              </svg>

              <span className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white group-hover:bg-white/92 text-black shadow-[0_8px_24px_rgba(0,0,0,0.42)] transition">
                <ArrowRight className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              </span>
            </button>

            <span
              aria-hidden="true"
              className="font-accent text-[11px] leading-none tabular tracking-wider text-white/92 select-none"
            >
              {sayingIndex + 1}
              <span className="text-white/55">/{sayings.length}</span>
            </span>
          </div>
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

      {/* Quiet sign-off & Replay Again button (only button intercepts taps) */}
      <div className="relative z-20 space-y-3">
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
          data-interactive="true"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="inline-flex items-center gap-2 rounded-full replay-icon-btn px-5 py-2.5 font-accent text-[13px] text-white transition active:scale-95 cursor-pointer"
        >
          <span>See Our 2026 Recap</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
});
