import { memo } from 'react';
import { MaskedLine, ReplayHorizontalSweep } from '../MotionPrimitives';
import type { HeartCareMoment } from '../../data/wrappedData';

interface HeartCareSlideProps {
  moment: HeartCareMoment;
}

export const HeartCareSlide = memo(function HeartCareSlide({ moment }: HeartCareSlideProps) {
  const hasBgPhoto = Boolean(moment.optionalPhotoSrc);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 pt-[calc(5.25rem+env(safe-area-inset-top))] pb-[calc(4.35rem+env(safe-area-inset-bottom))]">
      {/* Optional full-size background image */}
      {hasBgPhoto && (
        <>
          <img
            src={moment.optionalPhotoSrc}
            alt={moment.title}
            decoding="async"
            className="replay-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_35%] select-none"
          />
          <ReplayHorizontalSweep delay={0.1} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3A161A]/78 via-black/58 to-black/88"
          />
        </>
      )}

      {/* Left-aligned sincere header (pure GPU CSS entrances — silky even right after video teardown) */}
      <div className="relative z-20">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.04}>{moment.eyebrow}</MaskedLine>
        </p>
        <h2 className="mt-0.5 font-display text-[38px] sm:text-[44px] leading-[1.02] text-white">
          <MaskedLine delay={0.11}>{moment.title}</MaskedLine>
        </h2>
        <p
          style={{ animationDelay: '180ms' }}
          className="replay-slide-text-in mt-1.5 text-[14px] leading-snug text-white/88"
        >
          {moment.subtitle}
        </p>
      </div>

      {/* Clean Editorial Tribute directly on background */}
      <div className="relative z-20 my-auto space-y-4 border-y border-white/28 py-5">
        {moment.paragraphs.map((paragraph, idx) => (
          <p
            key={idx}
            style={{ animationDelay: `${190 + idx * 95}ms` }}
            className="replay-slide-text-in text-[14.5px] sm:text-[15px] leading-[1.6] text-white/95"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {/* Tender sign-off */}
      <p
        style={{ animationDelay: '480ms' }}
        className="replay-caption-fade relative z-20 font-display text-[19px] leading-snug text-white"
      >
        {moment.closingNote}
      </p>
    </div>
  );
});
