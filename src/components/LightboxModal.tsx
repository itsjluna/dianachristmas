import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { APPLE_EASE } from './MotionPrimitives';
import { isVideoSrc } from '../utils/media';

export interface LightboxItem {
  src: string;
  title: string;
  subtitle?: string;
  caption?: string;
  downloadFileName?: string;
}

interface LightboxModalProps {
  item: LightboxItem | null;
  onClose: () => void;
}

export function LightboxModal({ item, onClose }: LightboxModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const itemIsVideo = Boolean(item && isVideoSrc(item.src));

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  useEffect(() => {
    const el = videoRef.current;
    if (!item || !itemIsVideo || !el) return;
    el.muted = false;
    el.play().catch(() => {
      // Fallback to muted if browser still blocks unmuted autoplay
      el.muted = true;
      el.play().catch(() => {});
    });
    return () => {
      el.pause();
    };
  }, [item, itemIsVideo]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: APPLE_EASE }}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-5"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.36, ease: APPLE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-lg max-h-[90dvh] flex-col items-center gap-4"
          >
            <div className="flex w-full items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-[18px] text-white truncate">
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="text-[12.5px] text-white/65 truncate">{item.subtitle}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.downloadFileName && (
                  <a
                    href={item.src}
                    download={item.downloadFileName}
                    className="inline-flex items-center gap-1.5 rounded-full replay-icon-btn px-3.5 py-2 font-accent text-[12px] text-white transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close full screen view"
                  className="flex h-9 w-9 items-center justify-center rounded-full replay-icon-btn text-white transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative w-full overflow-hidden rounded-[14px] bg-black/50 shadow-2xl">
              {itemIsVideo ? (
                <video
                  ref={videoRef}
                  src={item.src}
                  autoPlay
                  loop
                  playsInline
                  controls
                  className="mx-auto max-h-[68dvh] w-full object-contain"
                />
              ) : (
                <img
                  src={item.src}
                  alt={item.title}
                  className="mx-auto max-h-[68dvh] w-full object-contain select-none"
                />
              )}
            </div>

            {item.caption && (
              <p className="max-w-md px-2 text-center text-[14px] leading-relaxed text-white/80">
                {item.caption}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
