import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { LetterGift } from '../../data/wrappedData';

interface LetterGiftSlideProps {
  letter: LetterGift;
  recipientName: string;
  isOpened: boolean;
  onOpen: () => void;
  onCloseEnvelope: () => void;
}

export function LetterGiftSlide({
  letter,
  recipientName,
  isOpened,
  onOpen,
  onCloseEnvelope,
}: LetterGiftSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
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

      {/* Minimal Editorial Letter Cover -> Crisp Clean Reading Sheet */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-3 flex-1 min-h-0 flex items-center"
      >
        <AnimatePresence mode="wait">
          {!isOpened ? (
            <motion.button
              key="closed-letter"
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
              transition={{ duration: 0.55, ease: APPLE_EASE }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpen}
              className="group relative flex w-full aspect-square max-h-[min(340px,44dvh)] max-w-[min(340px,44dvh)] mx-auto flex-col justify-between rounded-[14px] bg-[#FAF6EF] text-[#1D1612] p-6 sm:p-7 text-left shadow-[0_24px_55px_rgba(0,0,0,0.24)] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-accent text-[11.5px] uppercase text-[#8A6D57]">
                  Personal Note
                </span>
                <span className="font-accent text-[11.5px] text-[#8A6D57]">
                  {letter.dateLabel}
                </span>
              </div>

              <div>
                <p className="font-display text-[36px] leading-[1.02] text-[#1D1612]">
                  For {recipientName}
                </p>
                <p className="mt-2 text-[14px] text-[#6B5444]">
                  {letter.envelopeSubtitle}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5DACB] pt-4">
                <span className="text-[13.5px] text-[#574336]">
                  Read your Christmas letter
                </span>
                <span className="rounded-full bg-[#1D1612] text-white px-4 py-1.5 font-accent text-[12px] transition group-hover:scale-105">
                  Open
                </span>
              </div>
            </motion.button>
          ) : (
            <motion.div
              key="open-letter"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.6, ease: APPLE_EASE }}
              className="flex h-full max-h-[460px] w-full flex-col overflow-hidden rounded-[14px] bg-[#FAF6EF] text-[#1D1612] shadow-[0_24px_55px_rgba(0,0,0,0.26)]"
            >
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="apple-scroll flex-1 overflow-y-auto px-6 py-6 space-y-4"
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
}
