import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { APPLE_EASE, MaskedLine } from '../MotionPrimitives';
import type { VideoMoment } from '../../data/wrappedData';

interface VideoMomentSlideProps {
  moment: VideoMoment;
  isMuted: boolean;
  onUnmuteRequest?: () => void;
  onPlayingStateChange?: (playing: boolean) => void;
}

export function VideoMomentSlide({
  moment,
  isMuted,
  onUnmuteRequest,
  onPlayingStateChange,
}: VideoMomentSlideProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
    setIsPlaying(false);
    onPlayingStateChange?.(false);
  }, [moment.videoSrc, onPlayingStateChange]);

  // Sync mute state from global bottom-right sound button
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = isMuted;
    if (!isMuted) {
      el.volume = 1;
    }
  }, [isMuted]);

  // Pause cleanly when leaving the slide (never autoplays on enter)
  useEffect(() => {
    const el = videoRef.current;
    return () => {
      if (el) el.pause();
      onPlayingStateChange?.(false);
    };
  }, [onPlayingStateChange]);

  const toggleVideoPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el || videoFailed) return;

    if (el.paused) {
      // Ensure volume is up by default whenever the user hits Play
      el.muted = false;
      el.volume = 1;
      onUnmuteRequest?.();

      el.play()
        .then(() => {
          setIsPlaying(true);
          onPlayingStateChange?.(true);
        })
        .catch(() => {
          setIsPlaying(false);
          onPlayingStateChange?.(false);
        });
    } else {
      el.pause();
      setIsPlaying(false);
      onPlayingStateChange?.(false);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-black">
      {/* Poster Image visible before user hits Play */}
      {moment.posterSrc && (
        <img
          src={moment.posterSrc}
          alt={moment.title}
          className="absolute inset-0 h-full w-full object-cover brightness-[0.72]"
        />
      )}

      {/* Full-bleed Background Video (no autoplay; starts with full volume when played) */}
      {!videoFailed && (
        <video
          ref={videoRef}
          src={moment.videoSrc}
          poster={moment.posterSrc}
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlay={() => {
            setIsPlaying(true);
            onPlayingStateChange?.(!videoRef.current?.muted);
          }}
          onPause={() => {
            setIsPlaying(false);
            onPlayingStateChange?.(false);
          }}
          onError={() => {
            setVideoFailed(true);
            setIsPlaying(false);
            onPlayingStateChange?.(false);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            videoReady || isPlaying ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Clean cinematic top & bottom legibility scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/82"
      />

      {/* Centered Play Button overlay when paused & video is available */}
      {!videoFailed && !isPlaying && (
        <div
          data-interactive="true"
          onClick={toggleVideoPlay}
          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer"
        >
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.4, ease: APPLE_EASE }}
            aria-label="Play video with sound"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-black shadow-[0_14px_40px_rgba(0,0,0,0.45)] transition hover:scale-105 cursor-pointer"
          >
            <Play className="h-7 w-7 fill-current ml-0.5" />
          </motion.button>
        </div>
      )}

      {/* Cool Editorial Title anchored over the bottom of the video */}
      <div className="relative z-20 px-6 pb-[calc(4.65rem+env(safe-area-inset-bottom))]">
        <p className="text-[13px] font-medium text-white/85">
          <MaskedLine delay={0.05}>{moment.eyebrow}</MaskedLine>
        </p>

        <h2 className="mt-1 font-display text-[44px] sm:text-[50px] leading-[1.02] text-white">
          <MaskedLine delay={0.14}>{moment.title}</MaskedLine>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.6, ease: APPLE_EASE }}
          className="mt-2 max-w-[310px] text-[14px] leading-snug text-white/88"
        >
          {moment.subtitle}
        </motion.p>

        <div
          data-interactive="true"
          onClick={(e) => e.stopPropagation()}
          className="mt-4 flex items-center gap-2.5"
        >
          {!videoFailed ? (
            <button
              type="button"
              onClick={toggleVideoPlay}
              className="inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-white/90 px-4 py-2 font-accent text-[12.5px] shadow-lg transition active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" />
                  <span>Pause Video</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play Video</span>
                </>
              )}
            </button>
          ) : (
            import.meta.env.DEV && (
              <p className="rounded-full replay-icon-btn px-3.5 py-1.5 text-[11.5px] text-white/90">
                Drop or upload your video in the Dev Editor
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
