import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, ReplayHorizontalSweep } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';

interface IntroSlideProps {
  data: WrappedConfig;
  audioAvailable: boolean;
  onStart: () => void;
}

export function IntroSlide({ data, onStart }: IntroSlideProps) {
  return (
    <div
      data-interactive="true"
      onClick={(e) => {
        e.stopPropagation();
        onStart();
      }}
      className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-black cursor-pointer"
    >
      {/* Full-bleed edge-to-edge cover photo with Replay '25 horizontal optical entry */}
      <motion.img
        src={data.heroCoverPhoto}
        alt={data.coupleTitle}
        decoding="async"
        initial={{ scale: 1.12, x: 18, opacity: 0.72 }}
        animate={{ scale: 1.03, x: 0, opacity: 1 }}
        transition={{ duration: 0.95, ease: APPLE_EASE }}
        className="replay-ken-burns absolute inset-0 h-full w-full object-cover object-[50%_32%] select-none"
      />

      {/* Signature Apple Music Replay '25 optical light-streak sweep across the photo */}
      <ReplayHorizontalSweep delay={0.08} />

      {/* Subtle atmospheric top & bottom legibility wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/32 via-transparent to-black/68"
      />

      {/* Monumental bottom-anchored Replay'26 lockup (clean typography, no glow box) */}
      <div className="relative z-20 px-6 pb-[calc(4.75rem+env(safe-area-inset-bottom))] text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.65, ease: APPLE_EASE }}
          className="mb-2 text-[14px] text-white/90 drop-shadow"
        >
          <span>{data.coupleTitle}</span>
          <span className="text-white/65"> · {data.anniversaryStartLabel}</span>
        </motion.p>

        <h1 className="font-display text-[64px] sm:text-[70px] leading-[1.04] text-white">
          <MaskedLine delay={0.12}>Replay’26</MaskedLine>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48, duration: 0.65, ease: APPLE_EASE }}
          className="mt-4 font-accent text-[12px] uppercase tracking-wider text-white/78"
        >
          {data.coverTapHint}
        </motion.p>
      </div>
    </div>
  );
}
