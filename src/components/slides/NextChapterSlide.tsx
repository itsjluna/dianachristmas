import { motion } from 'framer-motion';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';

interface NextChapterSlideProps {
  data: WrappedConfig;
}

/**
 * Matches Screen 5 (Rightmost vibrant orange 2-column comparison + overlapping
 * photo collage tiles at the bottom) from Apple Music Replay '25!
 */
export function NextChapterSlide({ data }: NextChapterSlideProps) {
  const { stats, nextChapter } = data;
  const collagePhotos = [
    data.months[0].photos[0]?.src ?? data.heroCoverPhoto,
    data.months[1].photos[1]?.src ?? data.heroCoverPhoto,
    data.ourSong.coverSrc,
    data.illustrations[1].imageSrc,
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-between pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.5rem+env(safe-area-inset-bottom))] overflow-hidden">
      {/* 2-Column White Editorial Comparison directly on vibrant Orange (exact Screen 5 layout) */}
      <div className="px-6">
        <div className="grid grid-cols-2 gap-4">
          {/* Left Column: 2026 */}
          <div>
            <h2 className="font-display text-[30px] leading-none text-white">
              <MaskedLine delay={0.05}>2026</MaskedLine>
            </h2>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.6, ease: APPLE_EASE }}
              className="mt-4 space-y-3.5"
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.6, ease: APPLE_EASE }}
              className="mt-4 space-y-3.5"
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
                  Our Short Film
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

      {/* Organic Overlapping Square Photo Collage anchored at the bottom (exact Screen 5 motif) */}
      <div className="relative mt-2 h-[clamp(165px,25dvh,225px)] w-full px-4">
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.28, duration: 0.7, ease: APPLE_EASE }}
          className="absolute left-5 top-8 h-[clamp(92px,14dvh,122px)] w-[clamp(92px,14dvh,122px)] overflow-hidden rounded-[8px] shadow-[0_18px_36px_rgba(0,0,0,0.28)]"
        >
          <img src={collagePhotos[0]} alt="" className="h-full w-full object-cover" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.34, duration: 0.7, ease: APPLE_EASE }}
          className="absolute left-[29%] top-0 h-[clamp(96px,15dvh,128px)] w-[clamp(96px,15dvh,128px)] overflow-hidden rounded-[8px] shadow-[0_20px_42px_rgba(0,0,0,0.32)] z-10"
        >
          <img src={collagePhotos[1]} alt="" className="h-full w-full object-cover" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.7, ease: APPLE_EASE }}
          className="absolute right-5 top-4 h-[clamp(86px,13dvh,114px)] w-[clamp(86px,13dvh,114px)] overflow-hidden rounded-[8px] shadow-[0_18px_36px_rgba(0,0,0,0.28)]"
        >
          <img src={collagePhotos[2]} alt="" className="h-full w-full object-cover" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.46, duration: 0.7, ease: APPLE_EASE }}
          className="absolute right-6 bottom-0 h-[clamp(88px,13.5dvh,116px)] w-[clamp(88px,13.5dvh,116px)] overflow-hidden rounded-[8px] shadow-[0_22px_45px_rgba(0,0,0,0.34)] z-20"
        >
          <img src={collagePhotos[3]} alt="" className="h-full w-full object-cover" />
        </motion.div>
      </div>
    </div>
  );
}
