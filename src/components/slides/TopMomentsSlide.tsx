import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { WrappedConfig } from '../../data/wrappedData';
import type { LightboxItem } from '../LightboxModal';

interface TopMomentsSlideProps {
  data: WrappedConfig;
  onOpenLightbox: (item: LightboxItem) => void;
}

export function TopMomentsSlide({ data, onOpenLightbox }: TopMomentsSlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
      {/* Borderless left-aligned Replay header */}
      <div>
        <p className="text-[13.5px] text-white/85">
          <MaskedLine delay={0.04}>Top Highlights</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[38px] sm:text-[42px] leading-[0.98] text-white">
          <MaskedLine delay={0.11}>Top 5 Scenes</MaskedLine>
        </h2>
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.55, ease: APPLE_EASE }}
          className="mt-1.5 text-[13.5px] text-white/80"
        >
          Tap any memory to open its photo
        </motion.p>
      </div>

      {/* Borderless Apple Replay list directly on the vibrant cobalt field */}
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="my-auto divide-y divide-white/20"
      >
        {data.topMoments.map((moment, idx) => (
          <motion.button
            key={moment.rank}
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.16 + idx * 0.06,
              duration: 0.5,
              ease: APPLE_EASE,
            }}
            onClick={() =>
              onOpenLightbox({
                src: moment.photoSrc,
                title: moment.title,
                subtitle: `#${moment.rank} · ${moment.date}`,
                caption: moment.subtitle,
              })
            }
            className="group flex w-full items-center gap-3.5 py-3 text-left transition hover:opacity-90 active:scale-[0.99] cursor-pointer"
          >
            <span className="font-numeral w-5 text-[19px] text-white/85">
              {moment.rank}
            </span>

            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[8px] shadow-md">
              <img
                src={moment.photoSrc}
                alt={moment.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-display text-[16px] leading-tight text-white truncate">
                {moment.title}
              </p>
              <p className="mt-0.5 text-[12.5px] text-white/80 truncate">
                {moment.subtitle}
              </p>
            </div>

            <ChevronRight className="h-4 w-4 shrink-0 text-white/60 group-hover:text-white transition" />
          </motion.button>
        ))}
      </div>

      <div className="h-2" />
    </div>
  );
}
