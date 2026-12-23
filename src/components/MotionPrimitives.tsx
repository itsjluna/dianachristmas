import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Apple's signature damped expo-out curve */
export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
        initial={{ y: '110%', opacity: 0.001 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{
          duration: 0.65,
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
              transition={{ duration: 0.55, delay: delay + idx * 0.05, ease: APPLE_EASE }}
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
                duration: 0.95 + idx * 0.12,
                delay: delay + idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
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

export interface ReplayColorFieldProps {
  background: string;
  bloomColor?: string;
  bloomPosition?: string;
  bottomBand?: boolean;
}

/**
 * Authentic Apple Music Replay '25 vibrant chromatic color field
 * (bright editorial gradients + luminous radial color bloom + optional soft bottom mist)
 */
export function ReplayColorField({
  background,
  bloomColor,
  bloomPosition = '18% 36%',
  bottomBand = false,
}: ReplayColorFieldProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.55, ease: APPLE_EASE }}
      style={{ background }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {bloomColor && (
        <div
          style={{
            background: `radial-gradient(circle at ${bloomPosition}, ${bloomColor} 0%, transparent 56%)`,
          }}
          className="replay-bloom absolute inset-0"
        />
      )}

      {bottomBand && (
        <div
          style={{
            background:
              'linear-gradient(to top, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 14%, transparent 28%)',
          }}
          className="absolute inset-0"
        />
      )}
    </motion.div>
  );
}
