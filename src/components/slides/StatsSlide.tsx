import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, REPLAY_SWEEP_EASE, RollingNumber } from '../MotionPrimitives';
import { isVideoSrc } from '../../utils/media';
import type { WrappedConfig } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface StatsSlideProps {
  data: WrappedConfig;
  onOpenLightbox: (item: LightboxItem) => void;
}

export function StatsSlide({ data, onOpenLightbox }: StatsSlideProps) {
  // Memoize marquee rows so transitions never rebuild tile arrays mid-animation
  const rows = useMemo(() => {
    const pool: LightboxItem[] = [
      {
        src: data.heroCoverPhoto,
        title: data.coupleTitle,
        subtitle: data.anniversaryStartLabel,
        caption: data.heroTagline,
      },
      ...data.chapters.flatMap((m) =>
        m.photos.map((p) => ({
          src: p.src,
          title: p.date,
          subtitle: p.location ? `${m.monthLabel} · ${p.location}` : m.monthLabel,
          caption: p.caption,
        }))
      ),
      {
        src: data.scienceNorth.imageSrc,
        title: data.scienceNorth.title,
        subtitle: data.scienceNorth.locationLabel,
        caption: data.scienceNorth.caption,
      },
      {
        src: data.favoritePhoto.imageSrc,
        title: data.favoritePhoto.title,
        subtitle: data.favoritePhoto.dateLabel,
        caption: data.favoritePhoto.caption,
      },
      {
        src: data.songs.chihiro.coverSrc,
        title: data.songs.chihiro.title,
        subtitle: data.songs.chihiro.artist,
        caption: data.songs.chihiro.lyricQuote,
      },
      {
        src: data.songs.jellyfish.coverSrc,
        title: data.songs.jellyfish.title,
        subtitle: data.songs.jellyfish.artist,
        caption: data.songs.jellyfish.lyricQuote,
      },
    ];

    // Prioritize real uploaded still photos over SVG placeholders & heavy video decoding inside 36 marquee tiles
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

    const pickRow = (offset: number, count: number): LightboxItem[] =>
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

      {/* 3-Row Alternating Infinite Horizontal Photo Marquee (GPU-isolated rows for 60fps) */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 my-2.5 flex w-full flex-col gap-[5px] overflow-hidden"
      >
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
                    <button
                      key={`${rowIdx}-${dupIdx}-${idx}`}
                      type="button"
                      onClick={() => onOpenLightbox(tile)}
                      className="group relative h-[clamp(76px,11.2dvh,100px)] w-[clamp(76px,11.2dvh,100px)] shrink-0 overflow-hidden rounded-[6px] bg-black/20 cursor-pointer"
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
                          alt={tile.title}
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
                        />
                      )}
                    </button>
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
}
