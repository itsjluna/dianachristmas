import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine, REPLAY_SWEEP_EASE } from '../MotionPrimitives';
import { isVideoSrc } from '../../utils/media';
import type { WrappedConfig } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface NextChapterSlideProps {
  data: WrappedConfig;
  onOpenLightbox: (item: LightboxItem) => void;
}

interface ScatterSlot {
  left: string;
  top: string;
  sizeClass: string;
  rotate: number;
  zIndex: number;
  isCircle?: boolean;
  floatClass: string;
}

// 9 organically scattered, living Apple Replay '25 mixed square + circular photo placements
const SCATTER_SLOTS: ScatterSlot[] = [
  { left: '-3%', top: '8%', sizeClass: 'h-[clamp(74px,11dvh,98px)] w-[clamp(74px,11dvh,98px)]', rotate: -8, zIndex: 10, isCircle: true, floatClass: 'replay-float-a' },
  { left: '20%', top: '0%', sizeClass: 'h-[clamp(84px,12.5dvh,112px)] w-[clamp(84px,12.5dvh,112px)]', rotate: 5, zIndex: 20, floatClass: 'replay-float-b' },
  { left: '47%', top: '5%', sizeClass: 'h-[clamp(80px,12dvh,106px)] w-[clamp(80px,12dvh,106px)]', rotate: -5, zIndex: 15, floatClass: 'replay-float-a' },
  { left: '72%', top: '-2%', sizeClass: 'h-[clamp(78px,11.6dvh,104px)] w-[clamp(78px,11.6dvh,104px)]', rotate: 8, zIndex: 22, isCircle: true, floatClass: 'replay-float-b' },
  { left: '6%', top: '44%', sizeClass: 'h-[clamp(80px,12dvh,106px)] w-[clamp(80px,12dvh,106px)]', rotate: 6, zIndex: 26, floatClass: 'replay-float-b' },
  { left: '31%', top: '38%', sizeClass: 'h-[clamp(86px,13dvh,114px)] w-[clamp(86px,13dvh,114px)]', rotate: -7, zIndex: 30, floatClass: 'replay-float-a' },
  { left: '58%', top: '42%', sizeClass: 'h-[clamp(76px,11.4dvh,100px)] w-[clamp(76px,11.4dvh,100px)]', rotate: 7, zIndex: 24, isCircle: true, floatClass: 'replay-float-a' },
  { left: '78%', top: '36%', sizeClass: 'h-[clamp(74px,11dvh,98px)] w-[clamp(74px,11dvh,98px)]', rotate: -6, zIndex: 18, floatClass: 'replay-float-b' },
  { left: '44%', top: '54%', sizeClass: 'h-[clamp(70px,10.5dvh,94px)] w-[clamp(70px,10.5dvh,94px)]', rotate: 4, zIndex: 32, floatClass: 'replay-float-b' },
];

function isRealPhoto(src: string): boolean {
  return Boolean(src) && !isVideoSrc(src) && !/\.svg(\?.*)?$/i.test(src);
}

/**
 * Matches Screen 5 + Highlight Summary Orbit (Vibrant orange 2-column comparison +
 * living scattered constellation of square & circular photos) from Apple Music Replay '25!
 */
export function NextChapterSlide({ data, onOpenLightbox }: NextChapterSlideProps) {
  const { stats, nextChapter } = data;

  const scatteredPhotos = useMemo(() => {
    const candidates: LightboxItem[] = [
      {
        src: data.heroCoverPhoto,
        title: data.coupleTitle,
        subtitle: data.anniversaryStartLabel,
        caption: data.heroTagline,
      },
      ...data.chapters.flatMap((ch) =>
        ch.photos.map((p) => ({
          src: p.src,
          title: p.date,
          subtitle: p.location ? `${ch.monthLabel} · ${p.location}` : ch.monthLabel,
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
        src: data.wildwood.imageSrc,
        title: data.wildwood.title,
        subtitle: data.wildwood.dateLabel,
        caption: data.wildwood.caption,
      },
      {
        src: data.ichigoIchie.backgroundImageSrc,
        title: data.ichigoIchie.romaji,
        subtitle: data.ichigoIchie.kanji,
        caption: data.ichigoIchie.headline,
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

    // Deduplicate by src and prioritize real photos over SVG placeholders
    const seen = new Set<string>();
    const uniqueNonVideo = candidates.filter((item) => {
      if (!item.src || isVideoSrc(item.src) || seen.has(item.src)) return false;
      seen.add(item.src);
      return true;
    });

    const realOnly = uniqueNonVideo.filter((item) => isRealPhoto(item.src));
    const pool = realOnly.length >= 4 ? realOnly : uniqueNonVideo;

    return SCATTER_SLOTS.map((slot, idx) => ({
      slot,
      item: pool[idx % pool.length],
    }));
  }, [data]);

  return (
    <div className="relative flex h-full w-full flex-col justify-between pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4rem+env(safe-area-inset-bottom))] overflow-hidden">
      {/* 2-Column White Editorial Comparison directly on vibrant Orange */}
      <div className="px-6 relative z-20">
        <div className="grid grid-cols-2 gap-4">
          {/* Left Column: 2026 */}
          <div>
            <h2 className="font-display text-[30px] leading-none text-white">
              <MaskedLine delay={0.05}>2026</MaskedLine>
            </h2>

            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.14, duration: 0.6, ease: APPLE_EASE }}
              className="mt-3.5 space-y-3"
            >
              <div>
                <p className="text-[11px] text-white/75">Days Together</p>
                <p className="font-accent text-[15px] leading-tight text-white">
                  {stats.daysTogether} Days
                </p>
              </div>

              <div>
                <p className="text-[11px] text-white/75">Where We Met</p>
                <p className="font-accent text-[14.5px] leading-tight text-white">
                  Sudbury, Canada
                </p>
                <p className="text-[12px] text-white/80">
                  Rooms {stats.herRoom} &amp; {stats.hisRoom}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-white/75">Built Together</p>
                <p className="font-accent text-[14.5px] leading-tight text-white">
                  {stats.gameTitle}
                </p>
                <p className="text-[12px] text-white/80">Video Game</p>
              </div>

              <div>
                <p className="text-[11px] text-white/75">Top Piano Night</p>
                <p className="font-accent text-[14.5px] leading-tight text-white">
                  CHIHIRO
                </p>
                <p className="text-[12px] text-white/80">Before first kiss</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: 2027 */}
          <div>
            <h2 className="font-display text-[30px] leading-none text-white">
              <MaskedLine delay={0.1}>2027</MaskedLine>
            </h2>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.22, duration: 0.6, ease: APPLE_EASE }}
              className="mt-3.5 space-y-3"
            >
              <div>
                <p className="text-[11px] text-white/75">Next Premiere</p>
                <p className="font-accent text-[15px] leading-tight text-white">
                  January 7
                </p>
              </div>

              <div>
                <p className="text-[11px] text-white/75">Next Project</p>
                <p className="font-accent text-[14.5px] leading-tight text-white">
                  {nextChapter.headline}
                </p>
                <p className="text-[12px] text-white/80">Back together</p>
              </div>

              <div>
                <p className="text-[11px] text-white/75">
                  {nextChapter.directorLabel}
                </p>
                <p className="font-accent text-[14.5px] leading-tight text-white">
                  {nextChapter.directorName}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-white/75">
                  {nextChapter.composerLabel}
                </p>
                <p className="font-accent text-[14.5px] leading-tight text-white">
                  {nextChapter.composerName}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Living 9-Tile Mixed Square + Circular Floating Photo Constellation (Tap any photo to zoom!) */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="relative mt-2 h-[clamp(180px,28dvh,252px)] w-full overflow-visible"
      >
        {scatteredPhotos.map(({ slot, item }, idx) => (
          <motion.div
            key={`${item.src}-${idx}`}
            initial={{ opacity: 0, y: 36, x: 24, scale: 0.82, rotate: slot.rotate * 1.6 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1, rotate: slot.rotate }}
            transition={{
              delay: 0.16 + idx * 0.045,
              duration: 0.68,
              ease: REPLAY_SWEEP_EASE,
            }}
            style={{
              left: slot.left,
              top: slot.top,
              zIndex: slot.zIndex,
            }}
            className="absolute"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.09 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenLightbox(item)}
              style={{ animationDelay: `${idx * 0.45}s` }}
              className={`${slot.floatClass} ${slot.sizeClass} block overflow-hidden ${
                slot.isCircle ? 'rounded-full' : 'rounded-[10px]'
              } ring-1 ring-white/30 shadow-[0_18px_38px_rgba(0,0,0,0.34)] bg-black/25 cursor-pointer`}
            >
              <img
                src={item.src}
                alt={item.title}
                className="h-full w-full object-cover select-none"
              />
            </motion.button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
