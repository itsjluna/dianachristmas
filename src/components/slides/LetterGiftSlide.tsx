import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { LetterGift } from '../../data/wrappedData';

interface LetterGiftSlideProps {
  letter: LetterGift;
  recipientName: string;
  isOpened: boolean;
  onOpen: () => void;
  onCloseEnvelope: () => void;
}

const LETTER_WRAP_TEXTURE = '/media/illustrations/gift-wrap-3.jpg';

export const LetterGiftSlide = memo(function LetterGiftSlide({
  letter,
  recipientName,
  isOpened,
  onOpen,
  onCloseEnvelope,
}: LetterGiftSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Left-aligned clean Replay header directly on warm sand-apricot field */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13.5px] text-white/85">
            <MaskedLine delay={0.04}>
              Christmas Gift {letter.giftNumber} of {letter.totalGifts}
            </MaskedLine>
          </p>
          <h2 className="mt-0.5 font-display text-[36px] sm:text-[40px] leading-[0.98] text-white">
            <MaskedLine delay={0.11}>{letter.envelopeTitle}</MaskedLine>
          </h2>
        </div>

        {isOpened && (
          <button
            type="button"
            data-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onCloseEnvelope();
            }}
            aria-label="Close letter"
            title="Close letter"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Nordic Knit Holiday Letter Card (only the card / opened letter sheet intercepts taps) */}
      <div className="my-3 flex-1 min-h-0 flex items-center">
        <AnimatePresence mode="wait">
          {!isOpened ? (
            <motion.button
              key="closed-letter"
              type="button"
              initial={{ opacity: 0, x: 44, scale: 0.93 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.56, ease: REPLAY_SWEEP_EASE }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpen}
              className="group relative mx-auto w-full aspect-square max-h-[min(324px,41dvh)] max-w-[min(324px,41dvh)] rounded-[22px] text-left shadow-[0_24px_56px_rgba(0,0,0,0.3)] cursor-pointer will-change-transform"
            >
              {/* Razor-smooth rounded clip matching Gift 1 & Gift 2 */}
              <div
                style={{ clipPath: 'inset(0 round 22px)' }}
                className="relative flex h-full w-full flex-col justify-end overflow-hidden rounded-[22px] bg-[#FAF6EF] p-4"
              >
                {/* Full-bleed Nordic Fair-Isle knit letter card texture */}
                <img
                  src={LETTER_WRAP_TEXTURE}
                  alt="Christmas letter card"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03] select-none"
                />

                <ReplayHorizontalSweep delay={0.18} />

                {/* Subtle top sheen & bottom depth so the address label pops cleanly */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/22"
                />

                {/* Crisp Editorial Paper Address Label over the Nordic texture */}
                <div className="relative z-10 flex items-end justify-between gap-3 rounded-[14px] bg-[#FAF6EF]/95 px-4 py-3.5 shadow-[0_12px_28px_rgba(0,0,0,0.22)] ring-1 ring-[#B82032]/15 backdrop-blur-sm">
                  <div className="min-w-0">
                    <p className="font-display text-[26px] leading-[1.04] text-[#1D1612]">
                      For {recipientName}
                    </p>
                    <p className="mt-1 text-[12px] leading-snug text-[#6B5444] line-clamp-2">
                      {letter.envelopeSubtitle}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-[#1D1612] text-white px-4 py-2 font-accent text-[12px] shadow-md transition group-hover:scale-105">
                    Open
                  </span>
                </div>
              </div>

              {/* Crisp outer specular rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/35"
              />
            </motion.button>
          ) : (
            <motion.div
              key="open-letter"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.54, ease: APPLE_EASE }}
              className="flex h-full max-h-[450px] w-full flex-col overflow-hidden rounded-[18px] bg-[#FAF6EF] text-[#1D1612] shadow-[0_24px_55px_rgba(0,0,0,0.28)]"
            >
              {/* Delicate Nordic knit header trim across the opened letter */}
              <div className="relative h-4 w-full shrink-0 overflow-hidden border-b border-[#E5DACB]">
                <img
                  src={LETTER_WRAP_TEXTURE}
                  alt=""
                  className="h-full w-full object-cover object-[50%_28%] select-none"
                />
              </div>

              <div
                data-scroll-area="true"
                onScroll={(e) => {
                  e.currentTarget.dataset.lastScrollAt = String(performance.now());
                }}
                className="apple-scroll flex-1 overflow-y-auto px-6 py-6 space-y-4 touch-pan-y"
              >
                <p className="font-display text-[22px] text-[#1D1612]">
                  {letter.salutation}
                </p>

                {letter.paragraphs.map((paragraph, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.1 + idx * 0.08,
                      duration: 0.5,
                      ease: APPLE_EASE,
                    }}
                    className="font-letter text-[15px] leading-[1.68] text-[#2C221C]"
                  >
                    {paragraph}
                  </motion.p>
                ))}

                <div className="pt-4 border-t border-[#E5DACB]">
                  <p className="text-[14px] text-[#6B5444]">{letter.signOff}</p>
                  <p className="mt-0.5 font-display text-[22px] text-[#1D1612]">
                    {letter.signature}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
