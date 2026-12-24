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

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-black px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
      {/* Full-Bleed Animated Side-Scrolling Collage of All Photos (Pure GPU translate3d) */}
      <div
        aria-hidden="true"
        style={{ contain: 'layout paint' }}
        className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-between gap-[5px] py-[4px] overflow-hidden opacity-85 select-none"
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

      {/* Balanced radial + vertical vignette so the moving photos shine while the closing legend pops */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.48) 52%, rgba(0,0,0,0.82) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/72 via-transparent to-black/88"
      />
      <ReplayHorizontalSweep delay={0.08} />

      {/* Subtle top Replay'26 timestamp */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/82">
          <MaskedLine delay={0.04}>Replay’26 · {data.anniversaryStartLabel}</MaskedLine>
        </p>
      </div>

      {/* Centerpiece Cinematic Closing Legend over the Living Photo Collage */}
      <div className="relative z-20 my-auto text-center">
        <h2 className="font-display text-[48px] sm:text-[56px] leading-[1.02] text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
          <MaskedLine delay={0.1}>See you</MaskedLine>
          <MaskedLine delay={0.18}>next year?</MaskedLine>
        </h2>

        <div
          style={{ animationDelay: '280ms' }}
          className="replay-caption-fade mt-4 inline-flex items-center justify-center rounded-full bg-black/48 px-5 py-2 ring-1 ring-white/25 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <p className="font-accent text-[16px] sm:text-[18px] tracking-wide text-white/95">
            -with love, Joshua.
          </p>
        </div>
      </div>

      {/* Bottom Clean Replay & Share Actions */}
      <div className="relative z-20 flex items-center justify-center gap-2.5">
        <button
          type="button"
          data-interactive="true"
          onClick={(e) => {
            e.stopPropagation();
            onReplay();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-white/92 text-black px-5 py-2.5 font-accent text-[13px] shadow-xl transition active:scale-95 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Watch Replay Again</span>
        </button>

        <button
          type="button"
          data-interactive="true"
          onClick={(e) => {
            e.stopPropagation();
            onShare();
          }}
          className="inline-flex items-center gap-1.5 rounded-full replay-icon-btn px-4 py-2.5 font-accent text-[13px] text-white transition active:scale-95 cursor-pointer"
        >
          <Share className="h-3.5 w-3.5" />
          <span>Share</span>
        </button>
      </div>
    </div>
  );
});
