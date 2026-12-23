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
          duration: 0.52,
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
              transition={{ duration: 0.48, delay: delay + idx * 0.05, ease: APPLE_EASE }}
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
                duration: 0.85 + idx * 0.1,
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
  visible?: boolean;
  background: string;
  bloomColor?: string;
  bloomPosition?: string;
  secondaryBloomColor?: string;
  secondaryBloomPosition?: string;
  bottomBand?: boolean;
  streakStyle?: StreakStyle;
}

/**
 * Persistent 2-layer Apple Music Replay '25 fluid color field:
 * Stays mounted across slides so GPU texture surfaces are never torn down
 * and re-uploaded mid-swipe, preserving identical luminous aesthetics at 60fps.
 */
export function ReplayColorField({
  visible = true,
  background,
  bloomColor,
  bloomPosition = '18% 36%',
  secondaryBloomColor,
  secondaryBloomPosition = '84% 72%',
  bottomBand = false,
  streakStyle = 'vivid',
}: ReplayColorFieldProps) {
  const isMetallic = streakStyle === 'metallic';
  const aTop = isMetallic ? 0.22 : streakStyle === 'vivid' ? 0.15 : 0.09;
  const aMid = isMetallic ? 0.28 : streakStyle === 'vivid' ? 0.19 : 0.12;
  const aLow = isMetallic ? 0.18 : streakStyle === 'vivid' ? 0.13 : 0.08;

  const bloomLayers: string[] = [];
  if (bloomColor) {
    bloomLayers.push(
      `radial-gradient(circle at ${bloomPosition}, ${bloomColor} 0%, transparent 58%)`
    );
  }
  if (secondaryBloomColor) {
    bloomLayers.push(
      `radial-gradient(circle at ${secondaryBloomPosition}, ${secondaryBloomColor} 0%, transparent 56%)`
    );
  }

  const streakGradient = `linear-gradient(180deg,
    transparent 4%,
    rgba(255,255,255,${aTop}) 19%,
    transparent 33%,
    rgba(255,255,255,${aMid}) 49%,
    transparent 65%,
    rgba(255,255,255,${aLow}) 77%,
    transparent 90%
  )`;

  return (
    <div
      aria-hidden="true"
      style={{
        background,
        opacity: visible ? 1 : 0,
        contain: 'strict',
        transition: 'opacity 220ms ease',
      }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Single persistent dual-bloom GPU layer */}
      {bloomLayers.length > 0 && (
        <div
          style={{ backgroundImage: bloomLayers.join(', ') }}
          className="replay-bloom absolute -inset-6"
        />
      )}

      {/* Single persistent multi-band horizontal light-streak GPU layer */}
      <div
        style={{ backgroundImage: streakGradient }}
        className="replay-streak-band absolute inset-x-[-18%] inset-y-0"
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
    </div>
  );
}

interface ReplayHorizontalSweepProps {
  delay?: number;
  className?: string;
}

/**
 * Clean, dynamic GPU-only specular Shine Swipe gliding diagonally across cards & photos.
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
