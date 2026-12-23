import { AnimatePresence, motion } from 'framer-motion';
import { Download, Expand, RotateCcw } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { IllustrationGift } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface IllustrationGiftSlideProps {
  gift: IllustrationGift;
  isUnwrapped: boolean;
  onUnwrap: () => void;
  onRewrap: () => void;
  onOpenLightbox: (item: LightboxItem) => void;
}

export function IllustrationGiftSlide({
  gift,
  isUnwrapped,
  onUnwrap,
  onRewrap,
  onOpenLightbox,
}: IllustrationGiftSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
      {/* Left-aligned clean Replay header directly on vibrant field */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13.5px] text-white/85">
            <MaskedLine delay={0.04}>
              Christmas Gift {gift.giftNumber} of {gift.totalGifts}
            </MaskedLine>
          </p>
          <h2 className="mt-0.5 font-display text-[36px] sm:text-[40px] leading-[0.98] text-white">
            <MaskedLine delay={0.11}>
              {isUnwrapped ? gift.title : gift.subtitle}
            </MaskedLine>
          </h2>
        </div>

        {isUnwrapped && (
          <button
            type="button"
            data-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onRewrap();
            }}
            aria-label="Hide artwork again"
            title="Hide again"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Crisp Borderless Square Artwork with Replay Optical Blur Reveal */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-auto pt-3 flex flex-col gap-3"
      >
        <div
          onClick={() => {
            if (!isUnwrapped) {
              onUnwrap();
              return;
            }
            onOpenLightbox({
              src: gift.imageSrc,
              title: gift.title,
              subtitle: `Christmas Gift ${gift.giftNumber} of ${gift.totalGifts}`,
              caption: gift.artistNote,
              downloadFileName: gift.downloadFileName,
            });
          }}
          className="group relative mx-auto w-full aspect-square max-h-[min(320px,38dvh)] max-w-[min(320px,38dvh)] overflow-hidden rounded-[12px] shadow-[0_24px_55px_rgba(0,0,0,0.28)] cursor-pointer"
        >
          <motion.img
            src={gift.imageSrc}
            alt={gift.title}
            animate={{
              scale: isUnwrapped ? 1 : 1.12,
              filter: isUnwrapped
                ? 'blur(0px) brightness(1)'
                : 'blur(28px) brightness(0.85)',
            }}
            transition={{ duration: 0.9, ease: APPLE_EASE }}
            className="h-full w-full object-cover select-none"
          />

          <AnimatePresence>
            {!isUnwrapped && (
              <motion.div
                key="veil"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.65, ease: APPLE_EASE }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-white/15 backdrop-blur-2xl px-6 text-center"
              >
                <p className="font-display text-[24px] text-white">
                  Made for you
                </p>
                <span className="mt-4 inline-flex items-center rounded-full bg-white text-black px-5 py-2 font-accent text-[13px] shadow-lg transition group-hover:scale-105">
                  Tap to Reveal
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {isUnwrapped && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-md text-white"
            >
              <Expand className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </div>

        {/* Clean note & inline actions directly on the color field */}
        <div className="min-h-[84px] flex flex-col justify-between gap-2.5">
          {isUnwrapped ? (
            <>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: APPLE_EASE }}
                className="text-[13.5px] leading-snug text-white/92"
              >
                {gift.artistNote}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.45, ease: APPLE_EASE }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      src: gift.imageSrc,
                      title: gift.title,
                      subtitle: `Christmas Gift ${gift.giftNumber} of ${gift.totalGifts}`,
                      caption: gift.artistNote,
                      downloadFileName: gift.downloadFileName,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full replay-icon-btn px-4 py-2 font-accent text-[12px] text-white transition cursor-pointer"
                >
                  <Expand className="h-3.5 w-3.5" />
                  <span>Full Screen</span>
                </button>
                <a
                  href={gift.imageSrc}
                  download={gift.downloadFileName}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white text-black hover:bg-white/90 px-4 py-2 font-accent text-[12px] transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save Artwork</span>
                </a>
              </motion.div>
            </>
          ) : (
            <p className="text-[13.5px] text-white/85">
              Tap the square to unveil your digital illustration.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
