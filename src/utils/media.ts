const VIDEO_EXT_RE = /\.(mp4|mov|webm|m4v|ogv)(\?.*)?$/i;

export function isVideoSrc(src: string | undefined | null): boolean {
  if (!src) return false;
  return VIDEO_EXT_RE.test(src.trim());
}
