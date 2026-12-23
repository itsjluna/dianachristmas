import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, REPLAY_SWEEP_EASE } from '../MotionPrimitives';
import { isVideoSrc } from '../../utils/media';
import type { WrappedConfig } from '../../data/wrappedData';

interface DuoPersonalitySlideProps {
  data: WrappedConfig;
}

const BUBBLE_SLOTS = [
  { right: '-26px', top: '9%', size: 78, floatClass: 'replay-float-a', delay: 0.08 },
  { right: '34px', top: '20%', size: 44, floatClass: 'replay-float-b', delay: 0.16 },
  { right: '-22px', bottom: '12%', size: 64, floatClass: 'replay-float-b', delay: 0.24 },
];

export const DuoPersonalitySlide = memo(function DuoPersonalitySlide({ data }: DuoPersonalitySlideProps) {
  const { duo, recipientName, senderName } = data;

  // Gather real photos for Replay '25 floating circular portrait bubbles
  const bubblePhotos = useMemo(() => {
    const candidates = [
      data.heroCoverPhoto,
      data.favoritePhoto.imageSrc,
      data.scienceNorth.imageSrc,
      ...data.chapters.flatMap((c) => c.photos.map((p) => p.src)),
    ].filter((src) => Boolean(src) && !isVideoSrc(src) && !/\.svg(\?.*)?$/i.test(src));

    const unique = Array.from(new Set(candidates));
    return BUBBLE_SLOTS.map((slot, idx) => ({
      slot,
      src: unique[idx % Math.max(unique.length, 1)],
    })).filter((b) => Boolean(b.src));
  }, [data]);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Authentic Apple Music Replay '25 Floating Circular Portrait Bubbles on Ruby Field */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {bubblePhotos.map(({ slot, src }, idx) => (
          <motion.div
            key={`${src}-${idx}`}
            initial={{ opacity: 0, scale: 0.65, x: 32 }}
            animate={{ opacity: 0.26, scale: 1, x: 0 }}
            transition={{
              delay: slot.delay,
              duration: 0.78,
              ease: REPLAY_SWEEP_EASE,
            }}
            style={{
              right: slot.right,
              top: slot.top,
              bottom: slot.bottom,
              width: slot.size,
              height: slot.size,
            }}
            className="absolute"
          >
            <div
              className={`${slot.floatClass} h-full w-full overflow-hidden rounded-full ring-1 ring-white/35 shadow-[0_14px_34px_rgba(0,0,0,0.3)]`}
            >
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover saturate-[1.1] select-none"
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Left-aligned Apple Replay header */}
      <div className="relative z-10">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{duo.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[34px] sm:text-[40px] leading-[1.02] text-white max-w-[82%]">
          <MaskedLine delay={0.11}>{duo.headline}</MaskedLine>
        </h2>
      </div>

      {/* Clean 2-column Duo Lockup directly on the vibrant crimson field */}
      <div className="relative z-10 my-auto space-y-5">
        <div className="grid grid-cols-2 gap-4 border-y border-white/25 py-4">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.16, duration: 0.58, ease: REPLAY_SWEEP_EASE }}
          >
            <p className="text-[12px] font-medium text-white/80">{recipientName}</p>
            <p className="mt-0.5 font-display text-[24px] sm:text-[26px] leading-tight text-white">
              {duo.herRole}
            </p>
            <p className="mt-1 font-accent text-[12px] uppercase text-white/90">
              {duo.herZodiac} · {duo.herBirthday}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.24, duration: 0.58, ease: REPLAY_SWEEP_EASE }}
            className="border-l border-white/22 pl-4"
          >
            <p className="text-[12px] font-medium text-white/80">{senderName}</p>
            <p className="mt-0.5 font-display text-[24px] sm:text-[26px] leading-tight text-white">
              {duo.hisRole}
            </p>
            <p className="mt-1 font-accent text-[12px] uppercase text-white/90">
              {duo.hisZodiac} · {duo.hisBirthday}
            </p>
          </motion.div>
        </div>

        {/* Canada Rituals List with Replay horizontal sweep rhythm */}
        <div>
          <p className="font-accent text-[11.5px] uppercase text-white/80 mb-2.5">
            {duo.ritualsLabel}
          </p>
          <div className="space-y-2.5">
            {duo.rituals.map((ritual, idx) => (
              <motion.div
                key={ritual}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.26 + idx * 0.075, duration: 0.5, ease: REPLAY_SWEEP_EASE }}
                className="flex items-center gap-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/25 font-numeral text-[12px] text-white">
                  {idx + 1}
                </span>
                <p className="text-[13.5px] sm:text-[14px] font-medium text-white leading-snug">
                  {ritual}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Whisper Line */}
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.48, duration: 0.55, ease: APPLE_EASE }}
        className="relative z-10 text-[13px] leading-snug text-white/88"
      >
        {duo.closingLine}
      </motion.p>
    </div>
  );
});
