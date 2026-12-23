import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, RollingNumber } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface StatsSlideProps {
  data: WrappedConfig;
  onOpenLightbox: (item: LightboxItem) => void;
}

export function StatsSlide({ data, onOpenLightbox }: StatsSlideProps) {
  // Build a full-bleed 3x4 (12-tile) Replay mosaic from all 3 months + cover + illustrations
  const allPhotos = [
    ...data.months.flatMap((m) =>
      m.photos.map((p) => ({
        src: p.src,
        title: p.date,
        subtitle: p.location ? `${m.monthLabel} · ${p.location}` : m.monthLabel,
        caption: p.caption,
      }))
    ),
    {
      src: data.heroCoverPhoto,
      title: data.coupleTitle,
      subtitle: data.anniversaryStartLabel,
      caption: data.heroTagline,
    },
    {
      src: data.ourSong.coverSrc,
      title: data.ourSong.title,
      subtitle: data.ourSong.artist,
      caption: data.ourSong.lyricQuote,
    },
    {
      src: data.months[0].photos[0]?.src ?? data.heroCoverPhoto,
      title: 'Sudbury, Canada',
      subtitle: 'October 13',
      caption: data.stats.topVibeDescription,
    },
  ].slice(0, 12);

  return (
    <div className="relative flex h-full w-full flex-col justify-between pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
      {/* Left-aligned crisp white stat directly on Orange + Mint bloom (Screen 1 of Apple Replay '25) */}
      <div className="px-6">
        <p className="font-display text-[32px] sm:text-[34px] leading-[1.02] text-white">
          <MaskedLine delay={0.06}>That’s</MaskedLine>
        </p>
        <div className="flex items-baseline gap-2.5 leading-none">
          <RollingNumber
            value={data.stats.daysTogether}
            delay={0.14}
            className="text-[48px] sm:text-[54px] leading-none text-white"
          />
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: APPLE_EASE }}
            className="font-display text-[34px] sm:text-[38px] leading-none text-white"
          >
            days
          </motion.span>
        </div>
      </div>

      {/* Edge-to-edge full-bleed 4x3 Photo Mosaic Grid (signature Replay '25 wall) */}
      <motion.div
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.18, duration: 0.72, ease: APPLE_EASE }}
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-4 grid w-full grid-cols-4 gap-[3px] px-[3px]"
      >
        {allPhotos.map((tile, idx) => (
          <motion.button
            key={`${tile.src}-${idx}`}
            type="button"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.2 + idx * 0.03,
              duration: 0.45,
              ease: APPLE_EASE,
            }}
            onClick={() => onOpenLightbox(tile)}
            className="group relative aspect-square w-full overflow-hidden rounded-[4px] bg-black/20 cursor-pointer"
          >
            <img
              src={tile.src}
              alt={tile.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
            />
          </motion.button>
        ))}
      </motion.div>

      {/* Bold white left-aligned punchline directly on the vibrant orange field */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.36, duration: 0.65, ease: APPLE_EASE }}
        className="px-6"
      >
        <p className="font-display text-[21px] sm:text-[24px] leading-[1.14] text-white">
          same flight, same bus, Rooms {data.stats.herRoom} &amp; {data.stats.hisRoom}.
        </p>
        <p className="mt-1.5 text-[13.5px] leading-snug text-white/85">
          {data.stats.routeLabel} · {data.stats.gameTitle} ({data.stats.gameNote})
        </p>
      </motion.div>
    </div>
  );
}
