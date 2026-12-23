import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Download, Instagram, Link2, Share2, X } from 'lucide-react';
import { APPLE_EASE } from './MotionPrimitives';
import {
  renderSlideToStoryCard,
  type RenderedStoryCard,
  type ShareSlideContext,
} from '../utils/shareSlideCard';

interface ShareSlideModalProps {
  open: boolean;
  context: ShareSlideContext | null;
  onClose: () => void;
}

export function ShareSlideModal({ open, context, onClose }: ShareSlideModalProps) {
  const [card, setCard] = useState<RenderedStoryCard | null>(null);
  const [rendering, setRendering] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!open || !context) return;

    let cancelled = false;
    let createdUrl: string | null = null;

    setRendering(true);
    setErrorMsg(null);
    setStatusMsg(null);
    setCopiedLink(false);

    renderSlideToStoryCard(context)
      .then((rendered) => {
        if (cancelled) {
          URL.revokeObjectURL(rendered.previewUrl);
          return;
        }
        createdUrl = rendered.previewUrl;
        setCard(rendered);
        setRendering(false);
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Could not prepare story image.');
          setRendering(false);
        }
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
      setCard(null);
    };
  }, [open, context]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const canNativeShareFile = Boolean(
    card &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [card.file] })
  );

  const handleDownload = () => {
    if (!card) return;
    const link = document.createElement('a');
    link.href = card.previewUrl;
    link.download = card.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setStatusMsg('Saved 9:16 Story PNG! Ready to post to IG Stories.');
  };

  const handleNativeShare = async () => {
    if (!card) return;

    // Call navigator.share directly inside the click gesture so iOS Safari / Android Chrome allow it
    if (canNativeShareFile) {
      try {
        await navigator.share({
          files: [card.file],
          title: card.shareTitle,
          text: card.shareText,
        });
        setStatusMsg('Shared!');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    // Fallback when OS file share sheet isn't available (e.g., desktop browsers)
    handleDownload();
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setStatusMsg('Link copied to clipboard!');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setStatusMsg('Copy the page URL from your browser bar.');
    }
  };

  return (
    <AnimatePresence>
      {open && context && (
        <motion.div
          key="share-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: APPLE_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
        >
          <motion.div
            key="share-modal-sheet"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.3, ease: APPLE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-[360px] flex-col overflow-hidden rounded-[28px] bg-[#18181B]/95 ring-1 ring-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.72)] p-5 text-white"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-accent text-[11px] uppercase tracking-wider text-white/60">
                  9:16 Story Card
                </p>
                <h3 className="font-display text-[22px] leading-tight text-white">
                  Share Slide
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close share sheet"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 hover:bg-white/22 text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Crisp Live 9:16 Preview */}
            <div className="my-4 flex justify-center">
              <div className="relative aspect-[9/16] h-[min(360px,46dvh)] overflow-hidden rounded-[18px] bg-black/50 ring-1 ring-white/18 shadow-2xl">
                {rendering ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/65">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                    <span className="text-[12px]">Preparing Story…</span>
                  </div>
                ) : card ? (
                  <img
                    src={card.previewUrl}
                    alt={`Share preview for ${context.slideLabel}`}
                    className="h-full w-full object-cover select-none"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-4 text-center text-[12.5px] text-white/70">
                    {errorMsg ?? 'Unable to render preview'}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!card || rendering}
                onClick={handleNativeShare}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white hover:bg-white/92 disabled:opacity-45 text-black px-5 py-3 font-accent text-[13.5px] shadow-lg transition active:scale-[0.98] cursor-pointer"
              >
                {canNativeShareFile ? (
                  <>
                    <Instagram className="h-4 w-4" />
                    <span>Share to IG Stories &amp; Apps</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span>Save Story for Instagram</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!card || rendering}
                  onClick={handleDownload}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-white/12 hover:bg-white/20 disabled:opacity-40 px-4 py-2.5 font-accent text-[12px] text-white transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-white/12 hover:bg-white/20 px-4 py-2.5 font-accent text-[12px] text-white transition cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>

              <p className="pt-0.5 text-center text-[11.5px] leading-snug text-white/60">
                {statusMsg ??
                  (canNativeShareFile
                    ? 'Opens your phone share sheet — pick Instagram Stories, WhatsApp, or Messages.'
                    : 'Exports a crisp 1080×1920 PNG ready for Instagram Stories, TikTok, or WhatsApp.')}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
