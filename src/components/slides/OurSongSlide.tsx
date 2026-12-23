import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';
import type { MusicController } from '../../hooks/useBackgroundMusic';

interface OurSongSlideProps {
  data: WrappedConfig;
  music: MusicController;
}

export function OurSongSlide({ data, music }: OurSongSlideProps) {
  const { ourSong } = data;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
      {/* Left-aligned clean typography directly on Cool Silver field (Screen 2 of Apple Replay '25) */}
      <div>
        <p className="text-[13.5px] text-white/85">
          <MaskedLine delay={0.04}>Our Piano Night</MaskedLine>
        </p>

        <h2 className="mt-0.5 font-display text-[36px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.12}>{ourSong.title}</MaskedLine>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.6, ease: APPLE_EASE }}
          className="mt-1.5 text-[14px] text-white/85"
        >
          {ourSong.artist} · Played together before our first kiss
        </motion.p>
      </div>

      {/* Crisp Borderless Square Artwork (exact Screen 2 proportions) */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-auto pt-3 flex flex-col gap-3"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.7, ease: APPLE_EASE }}
          className="relative mx-auto w-full aspect-square max-h-[min(320px,39dvh)] max-w-[min(320px,39dvh)] overflow-hidden rounded-[12px] shadow-[0_24px_55px_rgba(0,0,0,0.3)]"
        >
          <img
            src={ourSong.coverSrc}
            alt={ourSong.title}
            className="h-full w-full object-cover select-none"
          />

          {/* Minimal translucent Play/Pause control anchored at bottom-left of artwork */}
          {music.audioAvailable && (
            <button
              type="button"
              onClick={music.togglePlay}
              className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 font-accent text-[12.5px] shadow-lg transition active:scale-95 cursor-pointer"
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
          )}
        </motion.div>

        <div className="min-h-[58px]">
          <p className="text-[14px] leading-snug text-white/92">
            “{ourSong.lyricQuote}”
          </p>
          {!music.audioAvailable && (
            <p className="mt-1 text-[12px] text-white/70">
              {ourSong.whyThisSong}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
