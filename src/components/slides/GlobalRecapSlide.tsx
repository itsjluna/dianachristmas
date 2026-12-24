import { memo, useMemo } from 'react';
import { RotateCcw, Share } from 'lucide-react';
import { MaskedLine, ReplayHorizontalSweep } from '../MotionPrimitives';
import { isVideoSrc } from '../../utils/media';
import type { WrappedConfig } from '../../data/wrappedData';

interface GlobalRecapSlideProps {
  data: WrappedConfig;
  onReplay: () => void;
  onShare: () => void;
}

const BAND_CLASSES = [
  'marquee-track-left',
  'marquee-track-right',
  'marquee-track-left-slow',
  'marquee-track-right',
  'marquee-track-left',
] as const;

export const GlobalRecapSlide = memo(function GlobalRecapSlide({
  data,
  onReplay,
  onShare,
}: GlobalRecapSlideProps) {
  // Gather every unique photo across the entire Replay for the 5-band animated collage backdrop
  const bands = useMemo(() => {
    const rawPool: string[] = [
      data.heroCoverPhoto,
      ...data.chapters.flatMap((chapter) => chapter.photos.map((p) => p.src)),
      data.scienceNorth.imageSrc,
      data.vision.imageSrc,
      data.partnersInCrime.beforeImageSrc,
      data.partnersInCrime.afterImageSrc,
      data.newFriends.imageSrc,
      data.wildwood.imageSrc,
      data.heartCare.optionalPhotoSrc ?? '',
      data.favoritePhoto.imageSrc,
      data.songs.chihiro.coverSrc,
      data.songs.jellyfish.coverSrc,
      data.christmasSongs.herSong.coverSrc,
      data.christmasSongs.hisSong.coverSrc,
      data.illustrations[0]?.imageSrc ?? '',
      data.illustrations[1]?.imageSrc ?? '',
    ];

    const seen = new Set<string>();
    const photos = rawPool.filter((src) => {
      if (!src || seen.has(src)) return false;
      if (isVideoSrc(src) || /\.svg(\?.*)?$/i.test(src)) return false;
      seen.add(src);
      return true;
    });

    const fallback = photos.length > 0 ? photos : [data.heroCoverPhoto];
    const perBand = 7;

    return BAND_CLASSES.map((trackClass, bandIdx) => {
      const offset = (bandIdx * 5) % fallback.length;
      const items = Array.from(
        { length: perBand },
        (_, i) => fallback[(offset + i) % fallback.length]
      );
      return { trackClass, items };
    });
  }, [data]);

  const songCount = useMemo(() => {
    const uniqueTracks = new Set(
      Object.values(data.slideAudio).filter((src): src is string => Boolean(src && src.trim()))
    );
    return uniqueTracks.size;
  }, [data.slideAudio]);

  const statsRows = [
    { label: 'Top Songs', value: `${data.songs.chihiro.title} · ${data.songs.jellyfish.title}` },
    { label: 'Top Places', value: 'Sudbury & Toronto' },
    { label: 'Top Ritual', value: 'Strawberry Matcha' },
    { label: 'Top Vibe', value: 'Black Cat × Retriever' },
    { label: 'Co-op Game', value: data.stats.gameTitle },
    { label: `Next · ${data.nextChapter.releaseDate}`, value: data.nextChapter.headline },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-black px-5 sm:px-6 pt-[calc(5.05rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Animated Full-Bleed Side-Scrolling Photo Collage Bands (Pure GPU translate3d) */}
      <div
        aria-hidden="true"
        style={{ contain: 'layout paint' }}
        className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-between gap-[5px] py-[4px] overflow-hidden opacity-75 select-none"
      >
        {bands.map((band, bandIdx) => (
          <div
            key={bandIdx}
            className="marquee-row flex-1 min-h-0 w-full overflow-hidden"
          >
            <div className={`${band.trackClass} h-full`}>
              {[0, 1].map((dupIdx) => (
                <div key={dupIdx} className="flex h-full shrink-0 gap-[5px] pr-[5px]">
                  {band.items.map((src, idx) => (
                    <div
                      key={`${bandIdx}-${dupIdx}-${idx}`}
                      className="h-full aspect-square shrink-0 overflow-hidden rounded-[7px] bg-black/30"
                    >
                      <img
                        src={src}
                        alt=""
                        decoding="async"
                        className="h-full w-full object-cover object-center select-none"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Cinematic Replay gradient veil so collage stays alive while stats & signature pop cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/82 via-black/72 to-black/92"
      />
      <ReplayHorizontalSweep delay={0.08} />

      {/* Top Merry Christmas + Replay Global Summary Header */}
      <div className="relative z-20">
        <p className="text-[12px] font-medium text-white/80">
          <MaskedLine delay={0.04}>Christmas 2026 · {data.anniversaryStartLabel}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[32px] sm:text-[38px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>Merry Christmas, {data.recipientName}.</MaskedLine>
        </h2>
        <p
          style={{ animationDelay: '150ms' }}
          className="replay-slide-text-in mt-1 text-[12.5px] leading-snug text-white/84"
        >
          “{data.finaleQuote}”
        </p>
      </div>

      {/* Authentic Apple Music Replay Global Stats Summary Card */}
      <div
        style={{ animationDelay: '180ms' }}
        className="replay-slide-text-in relative z-20 my-auto rounded-[18px] bg-black/54 px-4 py-3.5 ring-1 ring-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
      >
        {/* Top 3 Hero Numerals */}
        <div className="grid grid-cols-3 gap-2 pb-2.5 border-b border-white/18">
          <div>
            <p className="font-numeral text-[25px] sm:text-[27px] leading-none text-white">
              {data.stats.daysTogether}
            </p>
            <p className="mt-1 font-accent text-[9.5px] uppercase tracking-wider text-white/70">
              Days Together
            </p>
          </div>
          <div>
            <p className="font-numeral text-[25px] sm:text-[27px] leading-none text-white">
              {songCount}
            </p>
            <p className="mt-1 font-accent text-[9.5px] uppercase tracking-wider text-white/70">
              Songs
            </p>
          </div>
          <div>
            <p className="font-numeral text-[23px] sm:text-[25px] leading-none text-white">
              {data.stats.herRoom}·{data.stats.hisRoom}
            </p>
            <p className="mt-1 font-accent text-[9.5px] uppercase tracking-wider text-white/70">
              Rooms
            </p>
          </div>
        </div>

        {/* Ranked Replay Highlights */}
        <div className="mt-2.5 grid grid-cols-2 gap-x-3.5 gap-y-2">
          {statsRows.map((row) => (
            <div key={row.label} className="min-w-0">
              <p className="font-accent text-[9.5px] uppercase tracking-wider text-white/62">
                {row.label}
              </p>
              <p className="mt-0.5 text-[12px] sm:text-[12.5px] font-semibold leading-snug text-white truncate">
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Final Legend & Signature + Watch Again / Share Recap */}
      <div className="relative z-20 space-y-2.5">
        <div
          style={{ animationDelay: '260ms' }}
          className="replay-caption-fade space-y-0.5"
        >
          <p className="font-display text-[28px] sm:text-[32px] leading-[1.04] text-white">
            See you next year?
          </p>
          <p className="font-accent text-[14.5px] sm:text-[15.5px] tracking-wide text-white/88">
            -with love, Joshua.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onReplay();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-white/92 text-black px-4 py-2.5 font-accent text-[12.5px] shadow-xl transition active:scale-95 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Watch Again</span>
          </button>

          <button
            type="button"
            data-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onShare();
            }}
            className="inline-flex items-center gap-1.5 rounded-full replay-icon-btn px-4 py-2.5 font-accent text-[12.5px] text-white transition active:scale-95 cursor-pointer"
          >
            <Share className="h-3.5 w-3.5" />
            <span>Share Recap</span>
          </button>
        </div>
      </div>
    </div>
  );
});

