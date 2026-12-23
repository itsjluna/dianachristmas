import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, REPLAY_SWEEP_EASE, RollingNumber } from '../MotionPrimitives';
import { isVideoSrc } from '../../utils/media';
import type { WrappedConfig } from '../../data/wrappedData';

interface StatsSlideProps {
  data: WrappedConfig;
}

interface DisplayTile {
  src: string;
  alt: string;
}

export const StatsSlide = memo(function StatsSlide({ data }: StatsSlideProps) {
  // Memoize marquee rows so transitions never rebuild tile arrays mid-animation
  const rows = useMemo(() => {
    const pool: DisplayTile[] = [
      { src: data.heroCoverPhoto, alt: data.coupleTitle },
      ...data.chapters.flatMap((m) =>
        m.photos.map((p) => ({ src: p.src, alt: p.date }))
      ),
      { src: data.scienceNorth.imageSrc, alt: data.scienceNorth.title },
      { src: data.favoritePhoto.imageSrc, alt: data.favoritePhoto.title },
      { src: data.songs.chihiro.coverSrc, alt: data.songs.chihiro.title },
      { src: data.songs.jellyfish.coverSrc, alt: data.songs.jellyfish.title },
    ];

    const seen = new Set<string>();
    const uniquePool = pool.filter((item) => {
      if (!item.src || seen.has(item.src)) return false;
      seen.add(item.src);
      return true;
    });
    const realImages = uniquePool.filter(
      (item) => !isVideoSrc(item.src) && !/\.svg(\?.*)?$/i.test(item.src)
    );
    const realPool = uniquePool.filter((item) => !/\.svg(\?.*)?$/i.test(item.src));
    const activePool =
      realImages.length >= 6 ? realImages : realPool.length >= 6 ? realPool : uniquePool;

    const pickRow = (offset: number, count: number): DisplayTile[] =>
      Array.from({ length: count }, (_, i) => activePool[(offset + i) % activePool.length]);

    return [
      { items: pickRow(0, 6), trackClass: 'marquee-track-left', enterX: 32 },
      { items: pickRow(5, 6), trackClass: 'marquee-track-right', enterX: -32 },
      { items: pickRow(10, 6), trackClass: 'marquee-track-left-slow', enterX: 32 },
    ];
  }, [data]);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Iconic Apple Music Replay '25 Monumental Gliding Background Numeral Band */}
      <div
        aria-hidden="true"
        style={{ contain: 'layout paint' }}
        className="pointer-events-none absolute inset-x-0 top-[20%] z-0 overflow-hidden select-none opacity-[0.13]"
      >
        <div className="replay-giant-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-baseline gap-10 pr-10">
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className="font-numeral text-[148px] sm:text-[168px] leading-none text-white"
                >
                  {data.stats.daysTogether}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Left-aligned crisp white stat directly on Orange + Mint bloom */}
      <div className="relative z-10 px-6">
        <p className="font-display text-[32px] sm:text-[34px] leading-[1.02] text-white">
          <MaskedLine delay={0.05}>{data.stats.leadWord}</MaskedLine>
        </p>
        <div className="flex items-baseline gap-2.5 leading-none">
          <RollingNumber
            value={data.stats.daysTogether}
            delay={0.12}
            className="text-[48px] sm:text-[54px] leading-none text-white"
          />
          <motion.span
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.26, duration: 0.55, ease: APPLE_EASE }}
            className="font-display text-[34px] sm:text-[38px] leading-none text-white"
          >
            {data.stats.unitWord}
          </motion.span>
        </div>
      </div>

      {/* 3-Row Alternating Infinite Horizontal Photo Marquee (Pure display elements — taps navigate slides!) */}
      <div className="pointer-events-none relative z-10 my-2.5 flex w-full flex-col gap-[5px] overflow-hidden">
        {rows.map((row, rowIdx) => (
          <motion.div
            key={rowIdx}
            initial={{ opacity: 0, x: row.enterX }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: 0.08 + rowIdx * 0.06,
              duration: 0.55,
              ease: REPLAY_SWEEP_EASE,
            }}
            className="marquee-row w-full overflow-hidden will-change-transform"
          >
            <div className={row.trackClass}>
              {[0, 1].map((dupIdx) => (
                <div key={dupIdx} className="flex shrink-0 gap-[5px] pr-[5px]">
                  {row.items.map((tile, idx) => (
                    <div
                      key={`${rowIdx}-${dupIdx}-${idx}`}
                      className="relative h-[clamp(76px,11.2dvh,100px)] w-[clamp(76px,11.2dvh,100px)] shrink-0 overflow-hidden rounded-[6px] bg-black/20"
                    >
                      {isVideoSrc(tile.src) ? (
                        <video
                          src={tile.src}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="h-full w-full object-cover select-none"
                        />
                      ) : (
                        <img
                          src={tile.src}
                          alt={tile.alt}
                          decoding="async"
                          className="h-full w-full object-cover select-none"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bold white left-aligned punchline directly on the vibrant orange field */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26, duration: 0.55, ease: APPLE_EASE }}
        className="relative z-10 px-6"
      >
        <p className="font-display text-[21px] sm:text-[24px] leading-[1.14] text-white">
          {data.stats.bottomHeadline}
        </p>
        <p className="mt-1.5 text-[13px] leading-snug text-white/90">
          {data.stats.bottomSubline}
        </p>
      </motion.div>
    </div>
  );
});
