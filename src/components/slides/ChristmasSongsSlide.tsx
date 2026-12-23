import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import {
  APPLE_EASE,
  MaskedLine,
  REPLAY_SWEEP_EASE,
  ReplayHorizontalSweep,
} from '../MotionPrimitives';
import type { ChristmasSongEntry, ChristmasSongsFeature } from '../../data/wrappedData';
import type { MusicController } from '../../hooks/useSlideAudio';

interface ChristmasSongsSlideProps {
  data: ChristmasSongsFeature;
  music: MusicController;
}

export function ChristmasSongsSlide({ data, music }: ChristmasSongsSlideProps) {
  const tracks: ChristmasSongEntry[] = [data.herSong, data.hisSong];

  const handleToggleTrack = (track: ChristmasSongEntry, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!track.audioSrc) return;

    const isThisPlaying =
      music.isPlaying && music.currentTrackSrc === track.audioSrc;

    if (isThisPlaying) {
      music.togglePlay();
    } else {
      music.playTrackImmediately(track.audioSrc, false, track.startSeconds ?? 0);
    }
  };

  const hasBgImage = Boolean(data.backgroundImageSrc);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Optional cozy full-size background image (GPU-composited, zero hidden color field underneath) */}
      {hasBgImage && (
        <>
          <img
            src={data.backgroundImageSrc}
            alt={data.title}
            decoding="async"
            className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-[0.65] saturate-[1.12] will-change-transform select-none"
          />
          <ReplayHorizontalSweep delay={0.1} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2A0E12]/65 via-black/35 to-black/84"
          />
        </>
      )}

      {/* Left-aligned warm Replay header */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{data.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[34px] sm:text-[40px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>{data.title}</MaskedLine>
        </h2>
        <motion.p
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.18, duration: 0.5, ease: APPLE_EASE }}
          className="mt-2 text-[13.5px] leading-[1.5] text-white/92"
        >
          {data.message}
        </motion.p>
      </div>

      {/* Two Interactive Playable Christmas Song Cards ("Yours" & "Mine") */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 my-auto flex flex-col gap-3 py-2"
      >
        {tracks.map((track, idx) => {
          const isActiveTrack =
            Boolean(track.audioSrc) && music.currentTrackSrc === track.audioSrc;
          const isThisPlaying = isActiveTrack && music.isPlaying;

          return (
            <motion.button
              key={`${track.ownerLabel}-${idx}`}
              type="button"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              whileTap={{ scale: 0.985 }}
              transition={{ delay: 0.14 + idx * 0.08, duration: 0.48, ease: REPLAY_SWEEP_EASE }}
              onClick={(e) => handleToggleTrack(track, e)}
              className={`group flex w-full items-center gap-3.5 rounded-[14px] p-3 text-left transition cursor-pointer will-change-transform ${
                isThisPlaying
                  ? 'bg-white text-black shadow-[0_16px_38px_rgba(0,0,0,0.3)]'
                  : 'bg-black/38 hover:bg-black/48 text-white ring-1 ring-white/24 backdrop-blur-md'
              }`}
            >
              {/* Square Album Cover */}
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[9px] bg-black/30">
                <img
                  src={track.coverSrc}
                  alt={track.title}
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
                />
              </div>

              {/* Song Info */}
              <div className="min-w-0 flex-1">
                <span
                  className={`inline-block font-accent text-[10.5px] uppercase tracking-wider ${
                    isThisPlaying ? 'text-[#9B1B30]' : 'text-white/78'
                  }`}
                >
                  {track.ownerLabel}
                </span>
                <p
                  className={`mt-0.5 font-display text-[17px] leading-tight truncate ${
                    isThisPlaying ? 'text-black' : 'text-white'
                  }`}
                >
                  {track.title}
                </p>
                <p
                  className={`mt-0.5 text-[12.5px] truncate ${
                    isThisPlaying ? 'text-black/65' : 'text-white/82'
                  }`}
                >
                  {track.artist}
                </p>
              </div>

              {/* Play / Pause Circular Control */}
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                  isThisPlaying
                    ? 'bg-black text-white'
                    : 'bg-white text-black group-hover:scale-105'
                }`}
              >
                {isThisPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                )}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom gentle hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.42, duration: 0.5 }}
        className="relative z-20 text-[12.5px] text-white/82"
      >
        Tap either song to switch tracks and take a breather.
      </motion.p>
    </div>
  );
}
