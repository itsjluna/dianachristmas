import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { SongFeature } from '../../data/wrappedData';
import type { MusicController } from '../../hooks/useSlideAudio';

interface OurSongSlideProps {
  song: SongFeature;
  music: MusicController;
}

export function OurSongSlide({ song, music }: OurSongSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-black pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Full-size blurred album cover background (Apple Music atmospheric glass backdrop) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={song.coverSrc}
          alt=""
          decoding="async"
          className="h-full w-full object-cover scale-125 blur-[36px] saturate-[1.35] brightness-[0.65] transform-gpu select-none"
        />
        {/* Subtle horizontal light-streak reflection over blurred cover */}
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.08) 42%, rgba(0,0,0,0.22) 64%, rgba(0,0,0,0.68) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Left-aligned clean typography directly on full-bleed blurred cover */}
      <div className="relative z-10 px-5 sm:px-6">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{song.eyebrow}</MaskedLine>
        </p>

        <h2 className="mt-0.5 font-display text-[36px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.12}>{song.title}</MaskedLine>
        </h2>

        <motion.p
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.58, ease: APPLE_EASE }}
          className="mt-1.5 text-[13.5px] leading-snug text-white/88"
        >
          {song.subtitle}
        </motion.p>
      </div>

      {/* Authentic Apple Music Replay '25 Top Song Horizontal Filmstrip (No drop shadow on covers) */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 my-auto flex w-full flex-col gap-3.5"
      >
        <div className="relative flex w-full items-center justify-center overflow-hidden py-3">
          {/* Flanking left peeking filmstrip cover */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, x: 96, scale: 0.88 }}
            animate={{ opacity: 0.4, x: 0, scale: 0.88 }}
            transition={{ delay: 0.1, duration: 0.72, ease: REPLAY_SWEEP_EASE }}
            className="pointer-events-none absolute right-[calc(50%+min(148px,39vw)+14px)] aspect-square w-[min(276px,72vw)] max-h-[min(276px,35dvh)] max-w-[min(276px,35dvh)] overflow-hidden rounded-[12px]"
            style={{ filter: 'blur(2.5px) brightness(0.84)' }}
          >
            <img
              src={song.coverSrc}
              alt=""
              className="h-full w-full object-cover select-none"
            />
          </motion.div>

          {/* Center Hero Square Artwork — clean borderless, zero bottom shadow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, x: 56 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ delay: 0.14, duration: 0.64, ease: REPLAY_SWEEP_EASE }}
            className="relative z-10 aspect-square w-[min(296px,76vw)] max-h-[min(296px,37dvh)] max-w-[min(296px,37dvh)] overflow-hidden rounded-[12px] ring-1 ring-white/18"
          >
            <img
              src={song.coverSrc}
              alt={song.title}
              className="h-full w-full object-cover select-none"
            />

            <ReplayHorizontalSweep delay={0.32} />

            {/* Minimal Play/Pause button when this slide's audio track is present */}
            {music.audioAvailable && (
              <button
                type="button"
                onClick={music.togglePlay}
                className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 font-accent text-[12.5px] transition active:scale-95 cursor-pointer"
              >
                {music.isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>
            )}
          </motion.div>

          {/* Flanking right peeking filmstrip cover */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, x: 112, scale: 0.88 }}
            animate={{ opacity: 0.4, x: 0, scale: 0.88 }}
            transition={{ delay: 0.18, duration: 0.72, ease: REPLAY_SWEEP_EASE }}
            className="pointer-events-none absolute left-[calc(50%+min(148px,39vw)+14px)] aspect-square w-[min(276px,72vw)] max-h-[min(276px,35dvh)] max-w-[min(276px,35dvh)] overflow-hidden rounded-[12px]"
            style={{ filter: 'blur(2.5px) brightness(0.84)' }}
          >
            <img
              src={song.coverSrc}
              alt=""
              className="h-full w-full object-cover select-none"
            />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.55, ease: APPLE_EASE }}
          className="min-h-[56px] px-5 sm:px-6"
        >
          <p className="text-[13.5px] leading-snug text-white/92">
            “{song.lyricQuote}”
          </p>
          {!music.audioAvailable && (
            <p className="mt-1 text-[11.5px] text-white/75">
              {song.whyThisSong}
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
