import { memo } from 'react';
import { Pause, Play } from 'lucide-react';
import { MaskedLine, ReplayHorizontalSweep } from '../MotionPrimitives';
import { useAudioState } from '../../hooks/useSlideAudio';
import type { SongFeature } from '../../data/wrappedData';

interface OurSongSlideProps {
  song: SongFeature;
  activeTrackSrc?: string;
  activeStartSec?: number;
}

/** Isolated play/pause pill so audio state ticks NEVER re-render the blurred cover or filmstrip! */
const SongPlayPill = memo(function SongPlayPill({
  activeTrackSrc,
  activeStartSec,
}: {
  activeTrackSrc?: string;
  activeStartSec?: number;
}) {
  const music = useAudioState(activeTrackSrc, activeStartSec);
  if (!music.audioAvailable) return null;

  return (
    <button
      type="button"
      onClick={music.togglePlay}
      className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 font-accent text-[12.5px] transition-transform active:scale-95 cursor-pointer"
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
  );
});

export const OurSongSlide = memo(function OurSongSlide({
  song,
  activeTrackSrc,
  activeStartSec = 0,
}: OurSongSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-black pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* 16x lighter quarter-resolution GPU-upscaled blurred album cover backdrop (identical silky look!) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={song.coverSrc}
            alt=""
            decoding="async"
            className="h-[26%] w-[26%] object-cover scale-[4.6] blur-[6px] opacity-75 transform-gpu select-none"
          />
        </div>
        {/* Rich atmospheric light-streak scrim */}
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.08) 42%, rgba(0,0,0,0.22) 64%, rgba(0,0,0,0.72) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Left-aligned clean typography (100% pure GPU CSS animations) */}
      <div className="relative z-10 px-5 sm:px-6">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{song.eyebrow}</MaskedLine>
        </p>

        <h2 className="mt-0.5 font-display text-[36px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.12}>{song.title}</MaskedLine>
        </h2>

        <p
          style={{ animationDelay: '180ms' }}
          className="replay-slide-text-in mt-1.5 text-[13.5px] leading-snug text-white/88"
        >
          {song.subtitle}
        </p>
      </div>

      {/* Authentic Apple Music Replay '25 Top Song Horizontal Filmstrip (zero animating blur filters!) */}
      <div className="relative z-10 my-auto flex w-full flex-col gap-3.5">
        <div className="relative flex w-full items-center justify-center overflow-hidden py-3">
          {/* Flanking left peeking filmstrip cover (pure GPU transform, zero filter pass during animation) */}
          <div
            aria-hidden="true"
            style={{ animationDelay: '80ms' }}
            className="replay-filmstrip-flank pointer-events-none absolute right-[calc(50%+min(148px,39vw)+14px)] aspect-square w-[min(276px,72vw)] max-h-[min(276px,35dvh)] max-w-[min(276px,35dvh)] overflow-hidden rounded-[12px]"
          >
            <img
              src={song.coverSrc}
              alt=""
              decoding="async"
              className="h-full w-full object-cover select-none"
            />
            <div className="absolute inset-0 bg-black/28" />
          </div>

          {/* Center Hero Square Artwork — crisp borderless, zero bottom shadow */}
          <div
            style={{ animationDelay: '110ms' }}
            className="replay-card-enter-next relative z-10 aspect-square w-[min(296px,76vw)] max-h-[min(296px,37dvh)] max-w-[min(296px,37dvh)] overflow-hidden rounded-[12px] ring-1 ring-white/18"
          >
            <img
              src={song.coverSrc}
              alt={song.title}
              decoding="async"
              className="h-full w-full object-cover select-none"
            />

            <ReplayHorizontalSweep delay={0.28} />

            <SongPlayPill
              activeTrackSrc={activeTrackSrc}
              activeStartSec={activeStartSec}
            />
          </div>

          {/* Flanking right peeking filmstrip cover */}
          <div
            aria-hidden="true"
            style={{ animationDelay: '140ms' }}
            className="replay-filmstrip-flank pointer-events-none absolute left-[calc(50%+min(148px,39vw)+14px)] aspect-square w-[min(276px,72vw)] max-h-[min(276px,35dvh)] max-w-[min(276px,35dvh)] overflow-hidden rounded-[12px]"
          >
            <img
              src={song.coverSrc}
              alt=""
              decoding="async"
              className="h-full w-full object-cover select-none"
            />
            <div className="absolute inset-0 bg-black/28" />
          </div>
        </div>

        <div
          style={{ animationDelay: '260ms' }}
          className="replay-caption-fade min-h-[56px] px-5 sm:px-6"
        >
          <p className="text-[13.5px] leading-snug text-white/92">
            “{song.lyricQuote}”
          </p>
        </div>
      </div>
    </div>
  );
});
