import { AnimatePresence, motion } from 'framer-motion';
import { Download, Expand, RotateCcw } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { IllustrationGift } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface IllustrationGiftSlideProps {
  gift: IllustrationGift;
  isUnwrapped: boolean;
  onUnwrap: () => void;
  onRewrap: () => void;
  onOpenLightbox: (item: LightboxItem) => void;
}

const GIFT_WRAP_TEXTURES: Record<number, string> = {
  1: '/media/illustrations/gift-wrap-1.jpg',
  2: '/media/illustrations/gift-wrap-2.jpg',
};

export function IllustrationGiftSlide({
  gift,
  isUnwrapped,
  onUnwrap,
  onRewrap,
  onOpenLightbox,
}: IllustrationGiftSlideProps) {
  const wrapTextureSrc = GIFT_WRAP_TEXTURES[gift.giftNumber] ?? GIFT_WRAP_TEXTURES[1];

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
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
            aria-label="Wrap gift again"
            title="Wrap again"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Pure Holiday Wrapping Paper Gift Card -> Crisp Rounded Artwork Reveal */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-auto pt-3 flex flex-col gap-3.5"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, x: 44 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.56, ease: REPLAY_SWEEP_EASE }}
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
          className="group relative mx-auto w-full aspect-square max-h-[min(320px,38dvh)] max-w-[min(320px,38dvh)] rounded-[22px] shadow-[0_24px_56px_rgba(0,0,0,0.34)] cursor-pointer will-change-transform"
        >
          {/* Explicit clip-path guarantees razor-smooth rounded corners across all browsers */}
          <div
            style={{ clipPath: 'inset(0 round 22px)' }}
            className="relative h-full w-full overflow-hidden rounded-[22px] bg-black/20"
          >
            {/* Underlying artwork (hidden behind opaque wrapping paper until unwrapped) */}
            <motion.img
              src={gift.imageSrc}
              alt={gift.title}
              decoding="async"
              animate={{
                scale: isUnwrapped ? 1 : 1.08,
                opacity: isUnwrapped ? 1 : 0,
              }}
              transition={{ duration: 0.72, ease: APPLE_EASE }}
              className="h-full w-full object-cover select-none"
            />

            <ReplayHorizontalSweep
              key={isUnwrapped ? 'shine-open' : 'shine-sealed'}
              delay={0.14}
            />

            {/* Pure Textured Holiday Wrapping Paper Overlay (No cross-ribbon) */}
            <AnimatePresence>
              {!isUnwrapped && (
                <motion.div
                  key="gift-box-wrap"
                  initial={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.07 }}
                  transition={{ duration: 0.52, ease: APPLE_EASE }}
                  className="absolute inset-0 flex flex-col items-center justify-end rounded-[22px] overflow-hidden"
                >
                  <img
                    src={wrapTextureSrc}
                    alt="Wrapped Christmas gift"
                    decoding="async"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03] select-none"
                  />

                  {/* Subtle 3D paper-box lighting & soft bottom legibility vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/12 via-transparent to-black/44"
                  />

                  {/* Subtle inner gift-box fold highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[10px] rounded-[15px] border border-white/25"
                  />

                  <div className="relative z-10 pb-5">
                    <span className="inline-flex items-center rounded-full bg-white text-black px-5 py-2.5 font-accent text-[12.5px] shadow-[0_12px_28px_rgba(0,0,0,0.35)] transition group-hover:scale-105">
                      Tap to Unwrap
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isUnwrapped && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-md text-white"
              >
                <Expand className="h-3.5 w-3.5" />
              </motion.span>
            )}
          </div>

          {/* Crisp rounded specular rim drawn OUTSIDE the clip so borders never get cut off */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/30"
          />
        </motion.div>

        {/* Clean note & inline actions (only visible once unwrapped so the gift stays a surprise) */}
        <div className="min-h-[82px] flex flex-col justify-between gap-2.5">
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
          ) : null}
        </div>
      </div>
    </div>
  );
}
