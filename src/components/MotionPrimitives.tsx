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
 * Pure GPU-compositor masked baseline typography reveal (runs off main thread —
 * never stalls during MP3 track switches or heavy image paints).
 */
export function MaskedLine({ children, delay = 0, className = '' }: MaskedLineProps) {
  return (
    <span className={`block overflow-hidden py-[0.08em] -my-[0.08em] ${className}`}>
      <span
        style={delay > 0 ? { animationDelay: `${Math.round(delay * 1000)}ms` } : undefined}
        className="replay-mask-reveal block"
      >
        {children}
      </span>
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
 * Persistent ultra-lightweight Apple Music Replay '25 color field:
 * Keeps the animated light-streak layer completely static in gradient definition
 * (never re-rasterizes its GPU surface between slides!) while smoothly updating
 * the base color + dual blooms on a single flat non-animated layer.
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
  const streakOpacity =
    streakStyle === 'metallic' ? 1 : streakStyle === 'vivid' ? 0.78 : 0.48;

  const layers: string[] = [];
  if (bottomBand) {
    layers.push(
      'linear-gradient(to top, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 15%, transparent 32%)'
    );
  }
  if (bloomColor) {
    layers.push(
      `radial-gradient(circle at ${bloomPosition}, ${bloomColor} 0%, transparent 58%)`
    );
  }
  if (secondaryBloomColor) {
    layers.push(
      `radial-gradient(circle at ${secondaryBloomPosition}, ${secondaryBloomColor} 0%, transparent 56%)`
    );
  }
  layers.push(background);

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: layers.join(', '),
        opacity: visible ? 1 : 0,
        contain: 'strict',
        transition: 'opacity 180ms ease',
      }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Single constant-texture GPU streak layer (only opacity changes — zero texture re-rasterization!) */}
      <div
        style={{
          opacity: streakOpacity,
          backgroundImage:
            'linear-gradient(180deg, transparent 4%, rgba(255,255,255,0.22) 19%, transparent 33%, rgba(255,255,255,0.28) 49%, transparent 65%, rgba(255,255,255,0.18) 77%, transparent 90%)',
        }}
        className="replay-streak-band absolute inset-x-[-18%] inset-y-0"
      />
    </div>
  );
}

interface ReplayHorizontalSweepProps {
  delay?: number;
  className?: string;
}

/**
 * Pure GPU-compositor diagonal specular Shine Swipe (zero main-thread JS frames).
 */
export function ReplayHorizontalSweep({
  delay = 0.08,
  className = '',
}: ReplayHorizontalSweepProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        animationDelay: `${Math.round(delay * 1000)}ms`,
        background:
          'linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.06) 28%, rgba(255,255,255,0.36) 46%, rgba(255,255,255,0.52) 51%, rgba(255,255,255,0.2) 60%, transparent 82%)',
      }}
      className={`replay-shine-swipe pointer-events-none absolute -inset-y-6 left-0 w-[85%] z-20 ${className}`}
    />
  );
}
