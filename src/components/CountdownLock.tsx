import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock } from 'lucide-react';
import { APPLE_EASE, MaskedLine, ReplayHorizontalSweep } from './MotionPrimitives';
import type { WrappedConfig } from '../data/wrappedData';
import { parseLocalUnlockDate } from '../utils/unlockTime';

interface CountdownLockProps {
  data: WrappedConfig;
  onUnlock: () => void;
  canPreviewUnlock?: boolean;
}

interface TimeRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeRemaining(targetDate: Date): TimeRemaining {
  const diff = Math.max(0, targetDate.getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { totalMs: diff, days, hours, minutes, seconds };
}

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function CountdownLock({
  data,
  onUnlock,
  canPreviewUnlock = import.meta.env.DEV,
}: CountdownLockProps) {
  const targetDate = useMemo(
    () => parseLocalUnlockDate(data.unlockDateLocal),
    [data.unlockDateLocal]
  );
  const [remaining, setRemaining] = useState<TimeRemaining>(() => getTimeRemaining(targetDate));

  const isMidnightReached = remaining.totalMs <= 0;

  useEffect(() => {
    const sync = () => setRemaining(getTimeRemaining(targetDate));
    sync();
    const id = window.setInterval(sync, 500);
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [targetDate]);

  const timeUnits = [
    { label: 'Days', value: pad2(remaining.days) },
    { label: 'Hours', value: pad2(remaining.hours) },
    { label: 'Min', value: pad2(remaining.minutes) },
    { label: 'Sec', value: pad2(remaining.seconds) },
  ];

  return (
    <div className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-[#111113]">
      {/* Responsive Replay Phone Stage on Desktop, Full-bleed on Mobile */}
      <div className="relative h-dvh w-full sm:h-[min(856px,93dvh)] sm:w-[412px] sm:rounded-[44px] sm:ring-1 sm:ring-white/15 sm:shadow-[0_40px_110px_rgba(0,0,0,0.7)] overflow-hidden bg-black">
        {/* Full-bleed atmospheric cover photo framed cleanly on faces */}
        <img
          src={data.heroCoverPhoto}
          alt={data.coupleTitle}
          className="replay-ken-burns absolute inset-0 h-full w-full object-cover object-[50%_32%] brightness-[0.82] saturate-[1.1]"
        />
        <ReplayHorizontalSweep delay={0.12} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/82" />

        {/* Replay '25 authentic top header with safe-area padding */}
        <div className="relative z-20 flex items-start justify-between px-5 pt-[calc(1.25rem+env(safe-area-inset-top))]">
          <div className="text-left">
            <p className="font-accent text-[15px] leading-tight text-white">
              Replay’26
            </p>
            <p className="text-[13px] leading-tight text-white/85">
              {data.recipientName}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-accent text-[13px] text-white/90">
              Christmas
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full replay-icon-btn text-white">
              <Lock className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>

        {/* Bottom-anchored editorial Replay lockup & countdown */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-6 pb-[calc(2rem+env(safe-area-inset-bottom))]">
          <p className="font-accent text-[12.5px] text-white/85">
            {isMidnightReached ? 'December 25 · 00:00' : 'Unlocks December 25 at 00:00'}
          </p>

          <h1 className="mt-1 font-display text-[48px] sm:text-[52px] leading-[1.04] text-white">
            <MaskedLine delay={0.1}>Replay’26</MaskedLine>
          </h1>

          <p className="mt-2 text-[14px] leading-snug text-white/88 max-w-[300px]">
            {isMidnightReached
              ? 'Your Sudbury memories, two illustrations, and letter are ready.'
              : data.countdownTeaser}
          </p>

          {!isMidnightReached ? (
            <div className="mt-5">
              <div className="grid grid-cols-4 gap-2 border-y border-white/25 py-3.5">
                {timeUnits.map((unit) => (
                  <div key={unit.label} className="text-left">
                    <span className="font-numeral block text-[28px] sm:text-[30px] leading-none text-white">
                      {unit.value}
                    </span>
                    <span className="mt-1 font-accent block text-[10.5px] uppercase text-white/75">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>

              {canPreviewUnlock && (
                <button
                  type="button"
                  onClick={onUnlock}
                  className="mt-4 inline-flex items-center gap-2 rounded-full replay-icon-btn px-4 py-2 font-accent text-[12.5px] text-white transition cursor-pointer"
                >
                  <span>Preview Replay</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ) : (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6, ease: APPLE_EASE }}
              whileTap={{ scale: 0.97 }}
              onClick={onUnlock}
              className="replay-pulse-pill mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white text-black px-6 py-3.5 font-accent text-[15px] ring-2 ring-white/80 shadow-xl transition hover:bg-white/92 cursor-pointer"
            >
              <span>Open Replay’26</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
