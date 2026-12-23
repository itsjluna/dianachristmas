import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Apple's signature damped expo-out curve */
export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Fast momentum sweep curve for Replay '25 horizontal glides */
export const REPLAY_SWEEP_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MaskedLineProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Kinetic masked baseline typography reveal (Apple Replay '25 optical glide)
 */
export function MaskedLine({ children, delay = 0, className = '' }: MaskedLineProps) {
  return (
    <span className={`block overflow-hidden py-[0.08em] -my-[0.08em] ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '108%', opacity: 0.001 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{
          duration: 0.58,
          delay,
          ease: APPLE_EASE,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

interface RollingNumberProps {
  value: number | string;
  delay?: number;
  className?: string;
}

/**
 * Vertical digit-reel odometer for Replay numbers
 */
export function RollingNumber({ value, delay = 0.1, className = '' }: RollingNumberProps) {
  const chars = String(value).split('');

  return (
    <span className={`inline-flex items-baseline font-numeral ${className}`}>
      {chars.map((char, idx) => {
        const isDigit = char >= '0' && char <= '9';
        if (!isDigit) {
          return (
            <motion.span
              key={`${idx}-${char}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: delay + idx * 0.05, ease: APPLE_EASE }}
              className="inline-block"
            >
              {char}
            </motion.span>
          );
        }

        const digit = Number(char);
        return (
          <span
            key={`${idx}-${char}`}
            className="relative inline-block h-[1.06em] overflow-hidden align-baseline"
          >
            <motion.span
              className="flex flex-col leading-[1.06]"
              initial={{ y: '0%' }}
              animate={{ y: `-${digit * 10}%` }}
              transition={{
                duration: 0.9 + idx * 0.1,
                delay: delay + idx * 0.05,
                ease: REPLAY_SWEEP_EASE,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d} className="block h-[1.06em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export type StreakStyle = 'soft' | 'metallic' | 'vivid';

export interface ReplayColorFieldProps {
  background: string;
  bloomColor?: string;
  bloomPosition?: string;
  secondaryBloomColor?: string;
  secondaryBloomPosition?: string;
  bottomBand?: boolean;
  streakStyle?: StreakStyle;
}

/**
 * Authentic Apple Music Replay '25 luminous fluid color field (GPU-optimized):
 * Smooth multi-stop gradients replace heavy runtime filter:blur passes so
 * transitions stay 60fps while preserving the exact soft refracted ribbon aesthetic.
 */
export function ReplayColorField({
  background,
  bloomColor,
  bloomPosition = '18% 36%',
  secondaryBloomColor,
  secondaryBloomPosition = '84% 72%',
  bottomBand = false,
  streakStyle = 'vivid',
}: ReplayColorFieldProps) {
  const isMetallic = streakStyle === 'metallic';
  const streakAlphaTop = isMetallic ? 0.24 : streakStyle === 'vivid' ? 0.16 : 0.1;
  const streakAlphaMid = isMetallic ? 0.3 : streakStyle === 'vivid' ? 0.2 : 0.12;
  const streakAlphaLow = isMetallic ? 0.2 : streakStyle === 'vivid' ? 0.14 : 0.08;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0.3 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: APPLE_EASE }}
      style={{ background, contain: 'strict' }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Primary drifting chromatic bloom */}
      {bloomColor && (
        <div
          style={{
            background: `radial-gradient(circle at ${bloomPosition}, ${bloomColor} 0%, transparent 58%)`,
          }}
          className="replay-bloom absolute -inset-6"
        />
      )}

      {/* Secondary counter-drifting depth bloom */}
      {secondaryBloomColor && (
        <div
          style={{
            background: `radial-gradient(circle at ${secondaryBloomPosition}, ${secondaryBloomColor} 0%, transparent 56%)`,
          }}
          className="replay-bloom-reverse absolute -inset-6"
        />
      )}

      {/* GPU-friendly soft horizontal light-streak ribbons (zero runtime blur filter) */}
      <div
        style={{
          background: `linear-gradient(180deg, transparent 0%, rgba(255,255,255,${streakAlphaTop * 0.4}) 18%, rgba(255,255,255,${streakAlphaTop}) 34%, rgba(255,255,255,${streakAlphaTop * 0.35}) 54%, transparent 100%)`,
        }}
        className="replay-streak-band absolute inset-x-[-18%] top-[4%] h-[42%]"
      />
      <div
        style={{
          background: `linear-gradient(180deg, transparent 0%, rgba(255,255,255,${streakAlphaMid * 0.45}) 25%, rgba(255,255,255,${streakAlphaMid}) 48%, rgba(255,255,255,${streakAlphaMid * 0.35}) 72%, transparent 100%)`,
        }}
        className="replay-streak-band-alt absolute inset-x-[-20%] top-[34%] h-[34%]"
      />
      <div
        style={{
          background: `linear-gradient(180deg, transparent 0%, rgba(255,255,255,${streakAlphaLow}) 48%, transparent 100%)`,
        }}
        className="replay-streak-band absolute inset-x-[-16%] bottom-[10%] h-[28%]"
      />

      {/* Soft glossy horizontal mist band near the bottom controls */}
      {bottomBand && (
        <div
          style={{
            background:
              'linear-gradient(to top, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 15%, transparent 32%)',
          }}
          className="absolute inset-0"
        />
      )}
    </motion.div>
  );
}

interface ReplayHorizontalSweepProps {
  delay?: number;
  className?: string;
}

/**
 * Clean, dynamic GPU-only specular Shine Swipe gliding diagonally across cards & photos.
 * Zero blur filter so it runs at a locked 60fps on every card enter and photo swap.
 */
export function ReplayHorizontalSweep({
  delay = 0.08,
  className = '',
}: ReplayHorizontalSweepProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ x: '-135%', opacity: 0.9 }}
      animate={{ x: '165%', opacity: 0 }}
      transition={{ duration: 0.82, delay, ease: REPLAY_SWEEP_EASE }}
      style={{
        background:
          'linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.06) 28%, rgba(255,255,255,0.36) 46%, rgba(255,255,255,0.52) 51%, rgba(255,255,255,0.2) 60%, transparent 82%)',
        willChange: 'transform, opacity',
      }}
      className={`pointer-events-none absolute -inset-y-6 left-0 w-[85%] z-20 ${className}`}
    />
  );
}
