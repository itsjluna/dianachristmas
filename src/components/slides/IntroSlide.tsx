import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';

interface IntroSlideProps {
  data: WrappedConfig;
  audioAvailable: boolean;
  onStart: () => void;
}

export function IntroSlide({ data, onStart }: IntroSlideProps) {
  return (
    <div
      onClick={onStart}
      className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-black cursor-pointer"
    >
      {/* Full-bleed edge-to-edge cover photo (Center Apple Replay '25 screen) */}
      <motion.img
        src={data.heroCoverPhoto}
        alt={data.coupleTitle}
        initial={{ scale: 1.12, filter: 'blur(10px)' }}
        animate={{ scale: 1.03, filter: 'blur(0px)' }}
        transition={{ duration: 1.2, ease: APPLE_EASE }}
        className="replay-ken-burns absolute inset-0 h-full w-full object-cover object-[50%_32%] select-none"
      />

      {/* Subtle atmospheric top & bottom legibility wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60"
      />

      {/* Monumental bottom-anchored Replay'26 lockup (exact Replay '25 placement) */}
      <div className="relative z-20 px-6 pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7, ease: APPLE_EASE }}
          className="mb-2 text-[14px] text-white/90 drop-shadow"
        >
          {data.coupleTitle} · {data.anniversaryStartLabel}
        </motion.p>

        <h1 className="font-display text-[64px] sm:text-[70px] leading-[1.04] text-white">
          <MaskedLine delay={0.12}>Replay’26</MaskedLine>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mt-4 font-accent text-[12px] uppercase text-white/75"
        >
          Tap anywhere to begin
        </motion.p>
      </div>
    </div>
  );
}
