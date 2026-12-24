import { memo } from 'react';
import { Pause, Play } from 'lucide-react';
import { MaskedLine, ReplayHorizontalSweep } from '../MotionPrimitives';
import { useAudioState } from '../../hooks/useSlideAudio';
import type { ChristmasSongEntry, ChristmasSongsFeature } from '../../data/wrappedData';

interface ChristmasSongsSlideProps {
  data: ChristmasSongsFeature;
  activeTrackSrc?: string;
  activeStartSec?: number;
}

/** Isolated interactive song cards so bonfire background & header NEVER re-render when audio starts! */
const ChristmasTrackCards = memo(function ChristmasTrackCards({
  tracks,
  activeTrackSrc,
  activeStartSec,
}: {
  tracks: ChristmasSongEntry[];
  activeTrackSrc?: string;
  activeStartSec?: number;
}) {
  const music = useAudioState(activeTrackSrc, activeStartSec);

  const handleToggleTrack = (track: ChristmasSongEntry, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!track.audioSrc) return;

    const isThisPlaying =
      music.isPlaying && music.currentTrackSrc === track.audioSrc;

    if (isThisPlaying) {
      music.togglePlay();
    } else {
      music.playTrackImmediately(track.audioSrc, false, track.startSeconds ?? 0, true);
    }
  };

  return (
    <div className="relative z-20 my-auto flex flex-col gap-3 py-2">
      {tracks.map((track, idx) => {
        const isActiveTrack =
          Boolean(track.audioSrc) && music.currentTrackSrc === track.audioSrc;
        const isThisPlaying = isActiveTrack && music.isPlaying;

        return (
          <button
            key={`${track.ownerLabel}-${idx}`}
            type="button"
            style={{ animationDelay: `${120 + idx * 80}ms` }}
            onClick={(e) => handleToggleTrack(track, e)}
            className={`replay-slide-text-in group flex w-full items-center gap-3.5 rounded-[14px] p-3 text-left transition-colors duration-200 active:scale-[0.985] cursor-pointer ${
              isThisPlaying
                ? 'bg-white text-black shadow-[0_14px_34px_rgba(0,0,0,0.28)]'
                : 'bg-black/46 hover:bg-black/56 text-white ring-1 ring-white/24 backdrop-blur-md'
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
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform ${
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
          </button>
        );
      })}
    </div>
  );
});

export const ChristmasSongsSlide = memo(function ChristmasSongsSlide({
  data,
  activeTrackSrc,
  activeStartSec = 0,
}: ChristmasSongsSlideProps) {
  const tracks: ChristmasSongEntry[] = [data.herSong, data.hisSong];
  const hasBgImage = Boolean(data.backgroundImageSrc);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Cozy full-size bonfire photo (zero per-frame CSS brightness/saturate shader on Ken Burns!) */}
      {hasBgImage && (
        <>
          <img
            src={data.backgroundImageSrc}
            alt={data.title}
            decoding="async"
            className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
          />
          <ReplayHorizontalSweep delay={0.1} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2A0E12]/76 via-black/48 to-black/88"
          />
        </>
      )}

      {/* Left-aligned warm Replay header (100% pure GPU CSS animations) */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{data.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[34px] sm:text-[40px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>{data.title}</MaskedLine>
        </h2>
        <p
          style={{ animationDelay: '160ms' }}
          className="replay-slide-text-in mt-2 text-[13.5px] leading-[1.5] text-white/92"
        >
          {data.message}
        </p>
      </div>

      {/* Isolated Playable Song Cards */}
      <ChristmasTrackCards
        tracks={tracks}
        activeTrackSrc={activeTrackSrc}
        activeStartSec={activeStartSec}
      />

      {/* Bottom gentle hint */}
      <p
        style={{ animationDelay: '340ms' }}
        className="replay-caption-fade relative z-20 text-[12.5px] text-white/82"
      >
        Tap either song to switch tracks and take a breather.
      </p>
    </div>
  );
});
