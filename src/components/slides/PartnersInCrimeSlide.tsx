import { memo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Expand, Repeat2 } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { PartnersInCrime } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface PartnersInCrimeSlideProps {
  data: PartnersInCrime;
  onRevealedChange?: (revealed: boolean) => void;
  onOpenLightbox: (item: LightboxItem) => void;
}

export const PartnersInCrimeSlide = memo(function PartnersInCrimeSlide({
  data,
  onRevealedChange,
  onOpenLightbox,
}: PartnersInCrimeSlideProps) {
  const [revealed, setRevealed] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const activeSrc = revealed ? data.afterImageSrc : data.beforeImageSrc;
  const activeSubtitle = revealed ? data.afterSubtitle : data.beforeSubtitle;
  const activeCaption = revealed ? data.afterCaption : data.beforeCaption;
  const activeLabel = revealed ? data.afterLabel : data.beforeLabel;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !revealed;
    setHasInteracted(true);
    setRevealed(next);
    onRevealedChange?.(next);
  };

  return (
    <LayoutGroup id="partners-in-crime">
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-black">
        {/* Fullscreen Before / After Background Image (tapping anywhere else navigates slides) */}
        <AnimatePresence mode="wait">
          <motion.img
            key={revealed ? `after-${activeSrc}` : `before-${activeSrc}`}
            src={activeSrc}
            alt={`${data.title} — ${activeLabel}`}
            decoding="async"
            initial={{ opacity: 0, scale: 1.08, x: revealed ? 36 : -36 }}
            animate={{ opacity: 1, scale: 1.02, x: 0 }}
            exit={{ opacity: 0, scale: 0.98, x: revealed ? -28 : 28 }}
            transition={{ duration: 0.4, ease: REPLAY_SWEEP_EASE }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform select-none"
          />
        </AnimatePresence>

        <ReplayHorizontalSweep key={revealed ? 'sweep-after' : 'sweep-before'} delay={0.04} />

        {/* Atmospheric top & bottom scrim for crystal readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/86"
        />

        {/* Top row: BEFORE/AFTER status badge + fullscreen zoom */}
        <div className="relative z-20 flex items-center justify-between px-5 pt-[calc(5.25rem+env(safe-area-inset-top))]">
          <span
            className={`rounded-full px-3.5 py-1 font-accent text-[11px] uppercase tracking-wider shadow-md transition-colors duration-300 ${
              revealed
                ? 'bg-white text-black'
                : 'bg-black/45 backdrop-blur-md text-white ring-1 ring-white/25'
            }`}
          >
            {activeLabel}
          </span>

          <button
            type="button"
            data-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox({
                src: activeSrc,
                title: `${data.title} · ${activeLabel}`,
                subtitle: activeSubtitle,
                caption: activeCaption,
              });
            }}
            aria-label="View full screen"
            className="flex h-8 w-8 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
          >
            <Expand className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Initial centered CTA button (glides smoothly down to the bottom editorial block on first press) */}
        {!hasInteracted && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6">
            <motion.button
              type="button"
              layoutId="partners-toggle-pill"
              data-interactive="true"
              onClick={handleToggle}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              transition={{
                opacity: { duration: 0.35, ease: APPLE_EASE },
                scale: { duration: 0.35, ease: APPLE_EASE },
                layout: { duration: 0.48, ease: APPLE_EASE },
              }}
              className="replay-pulse-pill pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-white/92 text-black px-4 py-2.5 font-accent text-[12.5px] ring-2 ring-white/80 shadow-[0_16px_44px_rgba(0,0,0,0.48)] cursor-pointer"
            >
              <Repeat2 className="h-3.5 w-3.5 shrink-0" />
              <span>{data.tapPrompt}</span>
            </motion.button>
          </div>
        )}

        {/* Bottom editorial text + resting Before/After button slot */}
        <div className="relative z-20 px-6 pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
          <p className="text-[13px] font-medium text-white/85">
            <MaskedLine delay={0.04}>{data.eyebrow}</MaskedLine>
          </p>

          <h2 className="mt-0.5 font-display text-[40px] sm:text-[46px] leading-[1.02] text-white">
            <MaskedLine delay={0.11}>{data.title}</MaskedLine>
          </h2>

          <AnimatePresence mode="wait">
            <motion.div
              key={revealed ? 'after-text' : 'before-text'}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.3, ease: APPLE_EASE }}
              className="mt-2 space-y-1"
            >
              <p className="text-[14px] font-medium leading-snug text-white/95">
                {activeSubtitle}
              </p>
              {activeCaption && (
                <p className="text-[13px] leading-snug text-white/82">
                  {activeCaption}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          {hasInteracted && (
            <div className="mt-4">
              <motion.button
                type="button"
                layoutId="partners-toggle-pill"
                data-interactive="true"
                onClick={handleToggle}
                whileTap={{ scale: 0.95 }}
                transition={{
                  layout: { duration: 0.48, ease: APPLE_EASE },
                }}
                className="replay-pulse-pill inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-white/92 text-black px-4 py-2.5 font-accent text-[12.5px] ring-2 ring-white/75 shadow-xl cursor-pointer"
              >
                <Repeat2 className="h-3.5 w-3.5 shrink-0" />
                <span>{revealed ? 'Tap to see before' : data.tapPrompt}</span>
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
});
