import type { SlideId, WrappedConfig } from '../data/wrappedData';
import { isVideoSrc } from './media';

export interface ShareSlideContext {
  slideId: SlideId;
  slideLabel: string;
  background: string;
  bloomColor?: string;
  bloomPosition?: string;
  data: WrappedConfig;
  activeChapterPhotoIndex?: number;
  partnersRevealed?: boolean;
  unwrappedGifts?: Record<string, boolean>;
  letterOpened?: boolean;
}

export interface RenderedStoryCard {
  blob: Blob;
  file: File;
  previewUrl: string;
  fileName: string;
  shareTitle: string;
  shareText: string;
}

const W = 1080;
const H = 1920;

const DISPLAY_FONT = '"Tondu", "Montserrat", system-ui, sans-serif';
const BODY_FONT = '"Montserrat", system-ui, sans-serif';
const JP_FONT = '"Noto Serif JP", "Yu Mincho", serif';

function loadImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src || isVideoSrc(src)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function captureMediaSource(
  src?: string,
  fallbackSrc?: string
): Promise<HTMLImageElement | HTMLVideoElement | null> {
  if (src && isVideoSrc(src)) {
    const videos = Array.from(document.querySelectorAll('video'));
    const matching = videos.find(
      (v) =>
        (v.currentSrc.includes(src) || v.getAttribute('src') === src) &&
        v.readyState >= 2 &&
        v.videoWidth > 0
    );
    if (matching) {
      return Promise.resolve(matching);
    }
    if (fallbackSrc) {
      return loadImage(fallbackSrc);
    }
    return Promise.resolve(null);
  }
  return loadImage(src || fallbackSrc);
}

function getSourceDimensions(source: HTMLImageElement | HTMLVideoElement): {
  w: number;
  h: number;
} {
  if (source instanceof HTMLVideoElement) {
    return { w: source.videoWidth || 1080, h: source.videoHeight || 1920 };
  }
  return { w: source.naturalWidth || 1080, h: source.naturalHeight || 1920 };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverSource(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0,
  focalY = 0.5
) {
  const { w: sw, h: sh } = getSourceDimensions(source);
  const scale = Math.max(w / sw, h / sh);
  const drawW = sw * scale;
  const drawH = sh * scale;
  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) * focalY;

  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }
  ctx.drawImage(source, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawCircularSource(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  cx: number,
  cy: number,
  radius: number,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  drawCoverSource(ctx, source, cx - radius, cy - radius, radius * 2, radius * 2, 0, 0.4);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = alpha * 0.7;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 8,
  align: CanvasTextAlign = 'left'
): number {
  if (!text) return y;
  ctx.textAlign = align;
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
        if (lines.length >= maxLines) break;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine && lines.length < maxLines) {
      lines.push(currentLine);
    }
    if (lines.length >= maxLines) break;
  }

  let curY = y;
  for (const line of lines.slice(0, maxLines)) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function parseLinearGradientColors(bg: string): string[] {
  const matches = bg.match(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}|rgba?\([^)]+\)/g);
  if (matches && matches.length >= 2) return matches;
  if (matches && matches.length === 1) return [matches[0], matches[0]];
  return ['#18181B', '#09090B'];
}

function parsePercentPos(pos?: string): [number, number] {
  if (!pos) return [0.2, 0.35];
  const nums = pos.match(/\d+/g);
  if (!nums || nums.length < 2) return [0.2, 0.35];
  return [Number(nums[0]) / 100, Number(nums[1]) / 100];
}

function drawReplayColorField(
  ctx: CanvasRenderingContext2D,
  background: string,
  bloomColor?: string,
  bloomPosition?: string
) {
  const colors = parseLinearGradientColors(background);
  const grad = ctx.createLinearGradient(0, 0, W * 0.25, H);
  colors.forEach((c, idx) => {
    grad.addColorStop(idx / Math.max(colors.length - 1, 1), c);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Chromatic bloom
  if (bloomColor) {
    const [bx, by] = parsePercentPos(bloomPosition);
    const rad = ctx.createRadialGradient(W * bx, H * by, 0, W * bx, H * by, W * 0.78);
    rad.addColorStop(0, bloomColor);
    rad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);
  }

  // Soft Apple Replay horizontal refracted light bands
  const band1 = ctx.createLinearGradient(0, H * 0.08, 0, H * 0.44);
  band1.addColorStop(0, 'rgba(255,255,255,0)');
  band1.addColorStop(0.45, 'rgba(255,255,255,0.14)');
  band1.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = band1;
  ctx.fillRect(0, H * 0.08, W, H * 0.36);

  const band2 = ctx.createLinearGradient(0, H * 0.42, 0, H * 0.72);
  band2.addColorStop(0, 'rgba(255,255,255,0)');
  band2.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  band2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = band2;
  ctx.fillRect(0, H * 0.42, W, H * 0.3);
}

function drawScrim(ctx: CanvasRenderingContext2D, topAlpha = 0.4, bottomAlpha = 0.86) {
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, `rgba(0,0,0,${topAlpha})`);
  scrim.addColorStop(0.42, 'rgba(0,0,0,0.08)');
  scrim.addColorStop(1, `rgba(0,0,0,${bottomAlpha})`);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);
}

function drawReplayChrome(ctx: CanvasRenderingContext2D, recipientName: string) {
  ctx.save();
  ctx.textBaseline = 'top';

  // Top-left Replay'26 + Diana
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `400 38px ${DISPLAY_FONT}`;
  ctx.fillText('Replay’26', 68, 96);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `500 32px ${BODY_FONT}`;
  ctx.fillText(recipientName, 68, 144);
  ctx.restore();
}

function drawHeaderBlock(
  ctx: CanvasRenderingContext2D,
  eyebrow: string,
  title: string,
  subtitle?: string,
  startY = 256
): number {
  ctx.save();
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  let y = startY;
  if (eyebrow) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `500 34px ${BODY_FONT}`;
    y = drawWrappedText(ctx, eyebrow, 68, y, W - 136, 44, 2) + 8;
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `400 96px ${DISPLAY_FONT}`;
  y = drawWrappedText(ctx, title, 68, y, W - 136, 102, 3) + 14;

  if (subtitle) {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `400 36px ${BODY_FONT}`;
    y = drawWrappedText(ctx, subtitle, 68, y, W - 136, 48, 3);
  }
  ctx.restore();
  return y;
}

function collectRealImagePool(data: WrappedConfig): string[] {
  const candidates = [
    data.heroCoverPhoto,
    ...data.chapters.flatMap((c) => c.photos.map((p) => p.src)),
    data.scienceNorth.imageSrc,
    data.favoritePhoto.imageSrc,
    data.wildwood.imageSrc,
    data.vision.imageSrc,
    data.newFriends.imageSrc,
    data.songs.chihiro.coverSrc,
    data.songs.jellyfish.coverSrc,
  ].filter((src) => Boolean(src) && !isVideoSrc(src) && !/\.svg(\?.*)?$/i.test(src));

  return Array.from(new Set(candidates));
}

export async function renderSlideToStoryCard(
  ctxInfo: ShareSlideContext
): Promise<RenderedStoryCard> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const { slideId, data, background, bloomColor, bloomPosition } = ctxInfo;

  // Render exact slide visual into 1080x1920 IG Story format
  switch (slideId) {
    case 'intro': {
      const cover = await loadImage(data.heroCoverPhoto);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      if (cover) drawCoverSource(ctx, cover, 0, 0, W, H, 0, 0.32);
      drawScrim(ctx, 0.32, 0.74);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = `500 36px ${BODY_FONT}`;
      ctx.fillText(
        `${data.coupleTitle} · ${data.anniversaryStartLabel}`,
        W / 2,
        H - 420
      );

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 164px ${DISPLAY_FONT}`;
      ctx.fillText('Replay’26', W / 2, H - 355);
      break;
    }

    case 'stats': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);

      // Giant subtle "73" numeral band
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.font = `400 340px ${DISPLAY_FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${data.stats.daysTogether}  ${data.stats.daysTogether}`, -30, 420);
      ctx.restore();

      // Header
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 84px ${DISPLAY_FONT}`;
      ctx.fillText(data.stats.leadWord, 68, 250);
      ctx.font = `400 132px ${DISPLAY_FONT}`;
      ctx.fillText(`${data.stats.daysTogether} ${data.stats.unitWord}`, 68, 336);

      // 3-row crisp photo collage grid
      const pool = collectRealImagePool(data);
      const loaded = (await Promise.all(pool.slice(0, 15).map(loadImage))).filter(
        Boolean
      ) as HTMLImageElement[];

      const tileSize = 232;
      const gap = 14;
      const startY = 580;
      for (let row = 0; row < 3; row++) {
        const offsetX = row === 1 ? -65 : -18;
        for (let col = 0; col < 5; col++) {
          const img = loaded[(row * 5 + col) % Math.max(loaded.length, 1)];
          const tx = offsetX + col * (tileSize + gap);
          const ty = startY + row * (tileSize + gap);
          if (img) {
            drawCoverSource(ctx, img, tx, ty, tileSize, tileSize, 16, 0.4);
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            roundRectPath(ctx, tx, ty, tileSize, tileSize, 16);
            ctx.fill();
          }
        }
      }

      // Bottom punchline
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 60px ${DISPLAY_FONT}`;
      const afterHead = drawWrappedText(ctx, data.stats.bottomHeadline, 68, 1410, W - 136, 70, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = `400 34px ${BODY_FONT}`;
      drawWrappedText(ctx, data.stats.bottomSubline, 68, afterHead + 18, W - 136, 46, 3);
      break;
    }

    case 'week-1':
    case 'week-2':
    case 'week-3':
    case 'week-4':
    case 'december': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      const chapterIdxMap: Record<string, number> = {
        'week-1': 0,
        'week-2': 1,
        'week-3': 2,
        'week-4': 3,
        december: 4,
      };
      const chapter = data.chapters[chapterIdxMap[slideId]] ?? data.chapters[0];
      const pIdx = ctxInfo.activeChapterPhotoIndex ?? 0;
      const photo = chapter.photos[pIdx] ?? chapter.photos[0];

      drawHeaderBlock(ctx, chapter.eyebrow, chapter.headline, chapter.subheadline, 240);

      const boxSize = 840;
      const boxX = (W - boxSize) / 2;
      const boxY = 620;
      const media = await captureMediaSource(photo.src, data.heroCoverPhoto);
      if (media) {
        drawCoverSource(ctx, media, boxX, boxY, boxSize, boxSize, 32, 0.45);
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 32);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 3;
      roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 32);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `400 32px ${DISPLAY_FONT}`;
      ctx.fillText(
        `${photo.date}${photo.location ? ` · ${photo.location}` : ''}`,
        boxX,
        boxY + boxSize + 40
      );

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `400 36px ${BODY_FONT}`;
      drawWrappedText(ctx, photo.caption, boxX, boxY + boxSize + 92, boxSize, 48, 4);
      break;
    }

    case 'duo': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      const pool = collectRealImagePool(data);
      const imgs = (await Promise.all(pool.slice(0, 3).map(loadImage))).filter(
        Boolean
      ) as HTMLImageElement[];
      if (imgs[0]) drawCircularSource(ctx, imgs[0], W - 40, 310, 110, 0.28);
      if (imgs[1]) drawCircularSource(ctx, imgs[1], W - 180, 490, 68, 0.24);
      if (imgs[2]) drawCircularSource(ctx, imgs[2], W - 50, H - 350, 96, 0.26);

      drawHeaderBlock(ctx, data.duo.eyebrow, data.duo.headline, undefined, 250);

      // 2-column split
      const splitY = 630;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, splitY);
      ctx.lineTo(W - 68, splitY);
      ctx.moveTo(68, splitY + 280);
      ctx.lineTo(W - 68, splitY + 280);
      ctx.moveTo(W / 2, splitY + 34);
      ctx.lineTo(W / 2, splitY + 246);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      // Left (Her)
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = `500 30px ${BODY_FONT}`;
      ctx.fillText(data.recipientName, 68, splitY + 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 62px ${DISPLAY_FONT}`;
      ctx.fillText(data.duo.herRole, 68, splitY + 90);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = `400 30px ${DISPLAY_FONT}`;
      ctx.fillText(`${data.duo.herZodiac} · ${data.duo.herBirthday}`.toUpperCase(), 68, splitY + 178);

      // Right (Him)
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = `500 30px ${BODY_FONT}`;
      ctx.fillText(data.senderName, W / 2 + 42, splitY + 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 62px ${DISPLAY_FONT}`;
      ctx.fillText(data.duo.hisRole, W / 2 + 42, splitY + 90);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = `400 30px ${DISPLAY_FONT}`;
      ctx.fillText(`${data.duo.hisZodiac} · ${data.duo.hisBirthday}`.toUpperCase(), W / 2 + 42, splitY + 178);

      // Rituals
      let ry = splitY + 340;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = `400 28px ${DISPLAY_FONT}`;
      ctx.fillText(data.duo.ritualsLabel.toUpperCase(), 68, ry);
      ry += 62;

      for (let i = 0; i < data.duo.rituals.length; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.arc(96, ry + 22, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = `400 28px ${DISPLAY_FONT}`;
        ctx.fillText(String(i + 1), 96, ry + 8);

        ctx.textAlign = 'left';
        ctx.font = `500 36px ${BODY_FONT}`;
        ry = drawWrappedText(ctx, data.duo.rituals[i], 144, ry + 2, W - 212, 48, 2) + 32;
      }

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = `400 34px ${BODY_FONT}`;
      drawWrappedText(ctx, data.duo.closingLine, 68, H - 230, W - 136, 46, 2);
      break;
    }

    case 'science-north':
    case 'wildwood': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      const spotlight = slideId === 'science-north' ? data.scienceNorth : data.wildwood;
      drawHeaderBlock(ctx, spotlight.eyebrow, spotlight.title, spotlight.subtitle, 240);

      const boxSize = 840;
      const boxX = (W - boxSize) / 2;
      const boxY = 620;
      const img = await loadImage(spotlight.imageSrc);
      if (img) drawCoverSource(ctx, img, boxX, boxY, boxSize, boxSize, 32, 0.45);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 3;
      roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 32);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = `400 30px ${DISPLAY_FONT}`;
      ctx.fillText(
        `${spotlight.locationLabel} · ${spotlight.dateLabel}`.toUpperCase(),
        boxX,
        boxY + boxSize + 40
      );
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `400 36px ${BODY_FONT}`;
      drawWrappedText(ctx, spotlight.caption, boxX, boxY + boxSize + 92, boxSize, 48, 4);
      break;
    }

    case 'favorite-photo':
    case 'vision':
    case 'new-friends': {
      const isFav = slideId === 'favorite-photo';
      const item =
        isFav
          ? data.favoritePhoto
          : slideId === 'vision'
            ? data.vision
            : data.newFriends;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const img = await loadImage(item.imageSrc);
      if (img) drawCoverSource(ctx, img, 0, 0, W, H, 0, 0.45);
      drawScrim(ctx, 0.36, 0.88);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let y = H - 620;
      if (item.eyebrow) {
        ctx.fillStyle = 'rgba(255,255,255,0.86)';
        ctx.font = `500 34px ${BODY_FONT}`;
        y = drawWrappedText(ctx, item.eyebrow, 68, y, W - 136, 44, 2) + 12;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 106px ${DISPLAY_FONT}`;
      y = drawWrappedText(ctx, item.title, 68, y, W - 136, 110, 3) + 18;

      if (item.subtitle) {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = `400 42px ${DISPLAY_FONT}`;
        y = drawWrappedText(ctx, item.subtitle, 68, y, W - 136, 52, 2) + 24;
      }

      if (isFav) {
        ctx.strokeStyle = 'rgba(255,255,255,0.26)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(68, y);
        ctx.lineTo(W - 68, y);
        ctx.stroke();
        y += 24;
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.font = `400 28px ${DISPLAY_FONT}`;
        ctx.fillText(
          `${data.favoritePhoto.locationLabel} · ${data.favoritePhoto.dateLabel}`.toUpperCase(),
          68,
          y
        );
        y += 46;
      }

      if (item.caption) {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.font = `400 35px ${BODY_FONT}`;
        drawWrappedText(ctx, item.caption, 68, y, W - 136, 48, 3);
      }
      break;
    }

    case 'almost-kissed': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      drawHeaderBlock(
        ctx,
        data.almostKissed.eyebrow,
        data.almostKissed.title,
        data.almostKissed.subtitle,
        240
      );

      let y = 650;
      for (const entry of data.almostKissed.entries) {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(68, y);
        ctx.lineTo(W - 68, y);
        ctx.stroke();

        y += 38;
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.arc(106, y + 32, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `400 34px ${DISPLAY_FONT}`;
        ctx.fillText(String(entry.rank), 106, y + 33);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `400 44px ${DISPLAY_FONT}`;
        const afterT = drawWrappedText(ctx, entry.title, 174, y, W - 242, 52, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.font = `400 32px ${BODY_FONT}`;
        y = drawWrappedText(ctx, entry.detail, 174, afterT + 10, W - 242, 44, 3) + 36;
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `400 32px ${DISPLAY_FONT}`;
      drawWrappedText(ctx, data.almostKissed.footerNote, 68, H - 230, W - 136, 44, 2);
      break;
    }

    case 'chihiro':
    case 'jellyfish': {
      const song = slideId === 'chihiro' ? data.songs.chihiro : data.songs.jellyfish;
      const cover = await loadImage(song.coverSrc);
      ctx.fillStyle = '#0D0E12';
      ctx.fillRect(0, 0, W, H);

      // Full-size blurred cover background
      if (cover) {
        ctx.save();
        ctx.filter = 'blur(72px) saturate(1.35) brightness(0.62)';
        drawCoverSource(ctx, cover, -120, -120, W + 240, H + 240, 0, 0.5);
        ctx.restore();
      }
      drawScrim(ctx, 0.34, 0.72);

      drawHeaderBlock(ctx, song.eyebrow, song.title, song.subtitle, 240);

      // Horizontal filmstrip flanking covers + center crisp square cover (no shadow)
      const boxSize = 760;
      const boxX = (W - boxSize) / 2;
      const boxY = 660;
      const flankSize = 680;
      const flankY = boxY + (boxSize - flankSize) / 2;

      if (cover) {
        ctx.save();
        ctx.globalAlpha = 0.38;
        ctx.filter = 'blur(6px) brightness(0.84)';
        drawCoverSource(ctx, cover, boxX - flankSize - 38, flankY, flankSize, flankSize, 32, 0.5);
        drawCoverSource(ctx, cover, boxX + boxSize + 38, flankY, flankSize, flankSize, 32, 0.5);
        ctx.restore();

        drawCoverSource(ctx, cover, boxX, boxY, boxSize, boxSize, 32, 0.5);
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 3;
      roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 32);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `400 38px ${BODY_FONT}`;
      drawWrappedText(ctx, `“${song.lyricQuote}”`, 68, boxY + boxSize + 64, W - 136, 52, 4);
      break;
    }

    case 'partners-in-crime': {
      const rev = Boolean(ctxInfo.partnersRevealed);
      const pic = data.partnersInCrime;
      const activeSrc = rev ? pic.afterImageSrc : pic.beforeImageSrc;
      const activeLabel = rev ? pic.afterLabel : pic.beforeLabel;
      const activeSubtitle = rev ? pic.afterSubtitle : pic.beforeSubtitle;
      const activeCaption = rev ? pic.afterCaption : pic.beforeCaption;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const img = await loadImage(activeSrc);
      if (img) drawCoverSource(ctx, img, 0, 0, W, H, 0, 0.45);
      drawScrim(ctx, 0.45, 0.88);

      // BEFORE/AFTER pill
      ctx.fillStyle = rev ? '#FFFFFF' : 'rgba(0,0,0,0.48)';
      roundRectPath(ctx, 68, 250, 220, 66, 33);
      ctx.fill();
      ctx.fillStyle = rev ? '#000000' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `400 28px ${DISPLAY_FONT}`;
      ctx.fillText(activeLabel.toUpperCase(), 178, 284);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let y = H - 560;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `500 34px ${BODY_FONT}`;
      y = drawWrappedText(ctx, pic.eyebrow, 68, y, W - 136, 44, 2) + 12;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 106px ${DISPLAY_FONT}`;
      y = drawWrappedText(ctx, pic.title, 68, y, W - 136, 110, 2) + 18;

      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = `500 38px ${BODY_FONT}`;
      y = drawWrappedText(ctx, activeSubtitle, 68, y, W - 136, 50, 2) + 14;

      if (activeCaption) {
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = `400 34px ${BODY_FONT}`;
        drawWrappedText(ctx, activeCaption, 68, y, W - 136, 46, 3);
      }
      break;
    }

    case 'video-moment': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const frame = await captureMediaSource(
        data.videoMoment.videoSrc,
        data.videoMoment.posterSrc || data.heroCoverPhoto
      );
      if (frame) drawCoverSource(ctx, frame, 0, 0, W, H, 0, 0.45);
      drawScrim(ctx, 0.42, 0.86);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let y = H - 520;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `500 34px ${BODY_FONT}`;
      y = drawWrappedText(ctx, data.videoMoment.eyebrow, 68, y, W - 136, 44, 2) + 12;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 112px ${DISPLAY_FONT}`;
      y = drawWrappedText(ctx, data.videoMoment.title, 68, y, W - 136, 116, 2) + 18;

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = `400 36px ${BODY_FONT}`;
      drawWrappedText(ctx, data.videoMoment.subtitle, 68, y, W - 136, 48, 3);
      break;
    }

    case 'heart-care': {
      if (data.heartCare.optionalPhotoSrc) {
        const bgImg = await loadImage(data.heartCare.optionalPhotoSrc);
        if (bgImg) drawCoverSource(ctx, bgImg, 0, 0, W, H, 0, 0.35);
        drawScrim(ctx, 0.58, 0.86);
      } else {
        drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      }

      drawHeaderBlock(
        ctx,
        data.heartCare.eyebrow,
        data.heartCare.title,
        data.heartCare.subtitle,
        250
      );

      let y = 680;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, y);
      ctx.lineTo(W - 68, y);
      ctx.stroke();
      y += 48;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = `400 38px ${BODY_FONT}`;
      for (const p of data.heartCare.paragraphs) {
        y = drawWrappedText(ctx, p, 68, y, W - 136, 58, 5) + 36;
      }

      ctx.beginPath();
      ctx.moveTo(68, y + 8);
      ctx.lineTo(W - 68, y + 8);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 48px ${DISPLAY_FONT}`;
      drawWrappedText(ctx, data.heartCare.closingNote, 68, H - 250, W - 136, 58, 2);
      break;
    }

    case 'christmas-songs': {
      if (data.christmasSongs.backgroundImageSrc) {
        const bgImg = await loadImage(data.christmasSongs.backgroundImageSrc);
        if (bgImg) drawCoverSource(ctx, bgImg, 0, 0, W, H, 0, 0.5);
        drawScrim(ctx, 0.56, 0.86);
      } else {
        drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      }

      const afterH = drawHeaderBlock(
        ctx,
        data.christmasSongs.eyebrow,
        data.christmasSongs.title,
        data.christmasSongs.message,
        240
      );

      const tracks = [data.christmasSongs.herSong, data.christmasSongs.hisSong];
      let cy = Math.max(afterH + 90, 820);
      for (const track of tracks) {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        roundRectPath(ctx, 68, cy, W - 136, 224, 34);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.24)';
        ctx.lineWidth = 2;
        roundRectPath(ctx, 68, cy, W - 136, 224, 34);
        ctx.stroke();

        const cover = await loadImage(track.coverSrc);
        if (cover) {
          drawCoverSource(ctx, cover, 100, cy + 32, 160, 160, 22, 0.5);
        }

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.font = `400 28px ${DISPLAY_FONT}`;
        ctx.fillText(track.ownerLabel.toUpperCase(), 292, cy + 44);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `400 46px ${DISPLAY_FONT}`;
        drawWrappedText(ctx, track.title, 292, cy + 84, W - 390, 52, 1);

        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = `400 32px ${BODY_FONT}`;
        drawWrappedText(ctx, track.artist, 292, cy + 144, W - 390, 40, 1);

        cy += 260;
      }
      break;
    }

    case 'gift-1':
    case 'gift-2': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      const gift = slideId === 'gift-1' ? data.illustrations[0] : data.illustrations[1];
      const unwrapped = Boolean(ctxInfo.unwrappedGifts?.[gift.id]);

      drawHeaderBlock(
        ctx,
        `Christmas Gift ${gift.giftNumber} of ${gift.totalGifts}`,
        unwrapped ? gift.title : gift.subtitle,
        undefined,
        250
      );

      const boxSize = 840;
      const boxX = (W - boxSize) / 2;
      const boxY = 590;
      const wrapSrc =
        gift.giftNumber === 2
          ? '/media/illustrations/gift-wrap-2.jpg'
          : '/media/illustrations/gift-wrap-1.jpg';
      const img = await loadImage(unwrapped ? gift.imageSrc : wrapSrc);
      if (img) {
        drawCoverSource(ctx, img, boxX, boxY, boxSize, boxSize, 52, 0.5);
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 3;
      roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 52);
      ctx.stroke();

      if (unwrapped) {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = `400 36px ${BODY_FONT}`;
        drawWrappedText(ctx, gift.artistNote, boxX, boxY + boxSize + 52, boxSize, 50, 4);
      }
      break;
    }

    case 'gift-3': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      drawHeaderBlock(
        ctx,
        `Christmas Gift ${data.letter.giftNumber} of ${data.letter.totalGifts}`,
        data.letter.envelopeTitle,
        undefined,
        240
      );

      if (!ctxInfo.letterOpened) {
        // Closed Nordic knit holiday letter card
        const boxSize = 840;
        const boxX = (W - boxSize) / 2;
        const boxY = 590;
        const wrapImg = await loadImage('/media/illustrations/gift-wrap-3.jpg');
        if (wrapImg) {
          drawCoverSource(ctx, wrapImg, boxX, boxY, boxSize, boxSize, 52, 0.5);
        } else {
          ctx.fillStyle = '#FAF6EF';
          roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 52);
          ctx.fill();
        }

        // Warm cream address plaque near bottom of card
        const plaqueX = boxX + 36;
        const plaqueW = boxSize - 72;
        const plaqueH = 196;
        const plaqueY = boxY + boxSize - plaqueH - 36;
        ctx.fillStyle = 'rgba(250,246,239,0.96)';
        roundRectPath(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 32);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#1D1612';
        ctx.font = `400 62px ${DISPLAY_FONT}`;
        ctx.fillText(`For ${data.recipientName}`, plaqueX + 36, plaqueY + 34);

        ctx.fillStyle = '#6B5444';
        ctx.font = `400 30px ${BODY_FONT}`;
        drawWrappedText(ctx, data.letter.envelopeSubtitle, plaqueX + 36, plaqueY + 112, plaqueW - 72, 38, 2);

        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 3;
        roundRectPath(ctx, boxX, boxY, boxSize, boxSize, 52);
        ctx.stroke();
      } else {
        // Opened editorial letter sheet
        const cardX = 88;
        const cardY = 550;
        const cardW = W - 176;
        const cardH = 1040;
        ctx.fillStyle = '#FAF6EF';
        roundRectPath(ctx, cardX, cardY, cardW, cardH, 36);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#8A6D57';
        ctx.font = `400 30px ${DISPLAY_FONT}`;
        ctx.fillText('PERSONAL NOTE', cardX + 64, cardY + 64);
        ctx.textAlign = 'right';
        ctx.fillText(data.letter.dateLabel, cardX + cardW - 64, cardY + 64);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#1D1612';
        ctx.font = `400 72px ${DISPLAY_FONT}`;
        ctx.fillText(data.letter.salutation, cardX + 64, cardY + 150);

        ctx.fillStyle = '#3B2D25';
        ctx.font = `400 36px ${BODY_FONT}`;
        drawWrappedText(
          ctx,
          data.letter.paragraphs.slice(0, 2).join('\n\n'),
          cardX + 64,
          cardY + 265,
          cardW - 128,
          56,
          10
        );

        ctx.fillStyle = '#6B5444';
        ctx.font = `400 32px ${BODY_FONT}`;
        ctx.fillText(data.letter.signOff, cardX + 64, cardY + cardH - 165);
        ctx.fillStyle = '#1D1612';
        ctx.font = `400 54px ${DISPLAY_FONT}`;
        ctx.fillText(data.letter.signature, cardX + 64, cardY + cardH - 115);
      }
      break;
    }

    case 'next-chapter': {
      drawReplayColorField(ctx, background, bloomColor, bloomPosition);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      // 2026 vs 2027 two-column comparison
      const leftX = 68;
      const rightX = W / 2 + 24;
      const colW = W / 2 - 92;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 84px ${DISPLAY_FONT}`;
      ctx.fillText('2026', leftX, 260);
      ctx.fillText('2027', rightX, 260);

      const leftItems = [
        { k: 'Days Together', v: `${data.stats.daysTogether} Days` },
        { k: 'Where We Met', v: 'Sudbury, Canada', sub: `Rooms ${data.stats.herRoom} & ${data.stats.hisRoom}` },
        { k: 'Built Together', v: data.stats.gameTitle, sub: 'Video Game' },
        { k: 'Top Piano Night', v: 'CHIHIRO', sub: 'Before first kiss' },
      ];
      const rightItems = [
        { k: 'Next Premiere', v: 'January 7' },
        { k: 'Next Project', v: data.nextChapter.headline, sub: 'Back together' },
        { k: data.nextChapter.directorLabel, v: data.nextChapter.directorName },
        { k: data.nextChapter.composerLabel, v: data.nextChapter.composerName },
      ];

      const drawCol = (items: { k: string; v: string; sub?: string }[], x: number) => {
        let y = 390;
        for (const item of items) {
          ctx.fillStyle = 'rgba(255,255,255,0.78)';
          ctx.font = `400 28px ${BODY_FONT}`;
          ctx.fillText(item.k, x, y);
          y += 38;
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `400 40px ${DISPLAY_FONT}`;
          y = drawWrappedText(ctx, item.v, x, y, colW, 46, 2);
          if (item.sub) {
            ctx.fillStyle = 'rgba(255,255,255,0.82)';
            ctx.font = `400 30px ${BODY_FONT}`;
            ctx.fillText(item.sub, x, y + 4);
            y += 40;
          }
          y += 42;
        }
      };

      drawCol(leftItems, leftX);
      drawCol(rightItems, rightX);

      // Scattered mixed square + circular photo constellation at bottom
      const pool = collectRealImagePool(data);
      const imgs = (await Promise.all(pool.slice(0, 9).map(loadImage))).filter(
        Boolean
      ) as HTMLImageElement[];

      const slots = [
        { x: 20, y: 1210, s: 220, rot: -7, circle: true },
        { x: 250, y: 1170, s: 250, rot: 5, circle: false },
        { x: 525, y: 1200, s: 236, rot: -5, circle: false },
        { x: 790, y: 1165, s: 230, rot: 8, circle: true },
        { x: 80, y: 1465, s: 236, rot: 6, circle: false },
        { x: 350, y: 1425, s: 256, rot: -6, circle: false },
        { x: 635, y: 1455, s: 224, rot: 7, circle: true },
        { x: 830, y: 1420, s: 220, rot: -6, circle: false },
      ];

      slots.forEach((slot, idx) => {
        const img = imgs[idx % Math.max(imgs.length, 1)];
        if (!img) return;
        ctx.save();
        ctx.translate(slot.x + slot.s / 2, slot.y + slot.s / 2);
        ctx.rotate((slot.rot * Math.PI) / 180);
        if (slot.circle) {
          drawCircularSource(ctx, img, 0, 0, slot.s / 2, 1);
        } else {
          drawCoverSource(ctx, img, -slot.s / 2, -slot.s / 2, slot.s, slot.s, 24, 0.4);
          ctx.strokeStyle = 'rgba(255,255,255,0.32)';
          ctx.lineWidth = 3;
          roundRectPath(ctx, -slot.s / 2, -slot.s / 2, slot.s, slot.s, 24);
          ctx.stroke();
        }
        ctx.restore();
      });
      break;
    }

    case 'finale': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const cover = await loadImage(data.heroCoverPhoto);
      if (cover) drawCoverSource(ctx, cover, 0, 0, W, H, 0, 0.32);

      const wash = ctx.createLinearGradient(0, 0, 0, H);
      wash.addColorStop(0, 'rgba(255,107,0,0.38)');
      wash.addColorStop(0.4, 'rgba(0,0,0,0.28)');
      wash.addColorStop(1, 'rgba(0,0,0,0.88)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);

      drawHeaderBlock(
        ctx,
        `Christmas 2026 · ${data.anniversaryStartLabel}`,
        `Merry Christmas,\n${data.recipientName}.`,
        undefined,
        250
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `400 40px ${BODY_FONT}`;
      drawWrappedText(ctx, `“${data.finaleQuote}”`, 68, H - 560, W - 136, 58, 4);

      const statY = H - 310;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, statY);
      ctx.lineTo(W - 68, statY);
      ctx.moveTo(68, statY + 150);
      ctx.lineTo(W - 68, statY + 150);
      ctx.stroke();

      const stats = [
        { v: String(data.stats.daysTogether), l: 'DAYS' },
        { v: `${data.stats.herRoom}·${data.stats.hisRoom}`, l: 'ROOMS' },
        { v: 'JAN 7', l: '48H FILM' },
      ];
      stats.forEach((s, idx) => {
        const sx = 68 + idx * 320;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `400 66px ${DISPLAY_FONT}`;
        ctx.fillText(s.v, sx, statY + 26);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = `400 26px ${DISPLAY_FONT}`;
        ctx.fillText(s.l, sx, statY + 102);
      });
      break;
    }

    case 'global-recap': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      // Draw a 5-band full-bleed photo collage behind the global recap card
      const rawPool = [
        data.heroCoverPhoto,
        ...data.chapters.flatMap((c) => c.photos.map((p) => p.src)),
        data.scienceNorth.imageSrc,
        data.vision.imageSrc,
        data.partnersInCrime.beforeImageSrc,
        data.partnersInCrime.afterImageSrc,
        data.newFriends.imageSrc,
        data.wildwood.imageSrc,
        data.heartCare.optionalPhotoSrc ?? '',
        data.favoritePhoto.imageSrc,
        data.songs.chihiro.coverSrc,
        data.songs.jellyfish.coverSrc,
        data.illustrations[0]?.imageSrc ?? '',
        data.illustrations[1]?.imageSrc ?? '',
      ];
      const uniqueSrcs = Array.from(
        new Set(rawPool.filter((s) => Boolean(s) && !isVideoSrc(s) && !/\.svg(\?.*)?$/i.test(s)))
      );
      const loadedImgs = (await Promise.all(uniqueSrcs.slice(0, 20).map((s) => loadImage(s)))).filter(
        (img): img is HTMLImageElement => Boolean(img)
      );

      if (loadedImgs.length > 0) {
        const rows = 5;
        const gap = 14;
        const tileSize = Math.floor((H - gap * (rows + 1)) / rows);
        const cols = Math.ceil(W / (tileSize + gap)) + 1;
        let idx = 0;
        for (let r = 0; r < rows; r++) {
          const yPos = gap + r * (tileSize + gap);
          const xOffset = r % 2 === 0 ? -40 : -140;
          for (let c = 0; c < cols; c++) {
            const img = loadedImgs[idx % loadedImgs.length];
            idx++;
            drawCoverSource(ctx, img, xOffset + c * (tileSize + gap), yPos, tileSize, tileSize, 18, 0.5);
          }
        }
      }

      drawScrim(ctx, 0.78, 0.92);

      drawHeaderBlock(
        ctx,
        `Christmas 2026 · ${data.anniversaryStartLabel}`,
        `Merry Christmas,\n${data.recipientName}.`,
        `“${data.finaleQuote}”`,
        220
      );

      // Translucent Global Stats Card
      const cardX = 68;
      const cardY = 600;
      const cardW = W - 136;
      const cardH = 720;
      ctx.fillStyle = 'rgba(0,0,0,0.56)';
      roundRectPath(ctx, cardX, cardY, cardW, cardH, 42);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, cardX, cardY, cardW, cardH, 42);
      ctx.stroke();

      const uniqueSongs = new Set(
        Object.values(data.slideAudio).filter((src): src is string => Boolean(src && src.trim()))
      ).size;

      const heroStats = [
        { v: String(data.stats.daysTogether), l: 'DAYS TOGETHER' },
        { v: String(uniqueSongs), l: 'SONGS' },
        { v: `${data.stats.herRoom}·${data.stats.hisRoom}`, l: 'ROOMS' },
      ];
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      heroStats.forEach((s, i) => {
        const sx = cardX + 48 + i * 296;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `400 72px ${DISPLAY_FONT}`;
        ctx.fillText(s.v, sx, cardY + 46);
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = `400 24px ${DISPLAY_FONT}`;
        ctx.fillText(s.l, sx, cardY + 132);
      });

      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cardX + 44, cardY + 196);
      ctx.lineTo(cardX + cardW - 44, cardY + 196);
      ctx.stroke();

      const recapItems = [
        { l: 'TOP SONGS', v: `${data.songs.chihiro.title} · ${data.songs.jellyfish.title}` },
        { l: 'TOP PLACES', v: 'Sudbury & Toronto' },
        { l: 'TOP RITUAL', v: 'Strawberry Matcha' },
        { l: 'TOP VIBE', v: 'Black Cat × Retriever' },
        { l: 'CO-OP GAME', v: data.stats.gameTitle },
        { l: `NEXT · ${data.nextChapter.releaseDate}`, v: data.nextChapter.headline },
      ];
      recapItems.forEach((item, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const ix = cardX + 48 + col * 432;
        const iy = cardY + 240 + row * 158;
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.font = `400 24px ${DISPLAY_FONT}`;
        ctx.fillText(item.l, ix, iy);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `600 36px ${BODY_FONT}`;
        drawWrappedText(ctx, item.v, ix, iy + 38, 405, 44, 2);
      });

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 84px ${DISPLAY_FONT}`;
      ctx.fillText('See you next year?', 68, H - 350);

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = `400 42px ${DISPLAY_FONT}`;
      ctx.fillText('-with love, Joshua.', 68, H - 246);
      break;
    }

    case 'ichigo-ichie':
    default: {
      ctx.fillStyle = '#0E1226';
      ctx.fillRect(0, 0, W, H);
      const bgImg = await loadImage(data.ichigoIchie.backgroundImageSrc);
      if (bgImg) drawCoverSource(ctx, bgImg, 0, 0, W, H, 0, 0.35);
      drawScrim(ctx, 0.56, 0.88);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = `500 34px ${BODY_FONT}`;
      ctx.fillText(data.ichigoIchie.eyebrow, 68, 250);

      let y = 580;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `500 148px ${JP_FONT}`;
      ctx.fillText(data.ichigoIchie.kanji, 68, y);
      y += 174;

      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.font = `400 44px ${JP_FONT}`;
      ctx.fillText(data.ichigoIchie.hiragana, 68, y);
      y += 68;

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = `400 34px ${DISPLAY_FONT}`;
      ctx.fillText(data.ichigoIchie.romaji.toUpperCase(), 68, y);
      y += 88;

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(68, y, 120, 3);
      y += 58;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 96px ${DISPLAY_FONT}`;
      y = drawWrappedText(ctx, data.ichigoIchie.headline, 68, y, W - 136, 106, 3) + 28;

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = `400 36px ${BODY_FONT}`;
      drawWrappedText(ctx, data.ichigoIchie.meaning, 68, y, W - 136, 52, 4);

      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = `400 46px ${DISPLAY_FONT}`;
      ctx.fillText(data.ichigoIchie.signOff, 68, H - 230);
      break;
    }
  }

  // Always paint clean top Replay'26 chrome & footer watermark
  drawReplayChrome(ctx, data.recipientName);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Could not export story PNG'));
      },
      'image/png',
      0.95
    );
  });

  const fileName = `replay-26-${slideId}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });
  const previewUrl = URL.createObjectURL(blob);

  return {
    blob,
    file,
    previewUrl,
    fileName,
    shareTitle: `Replay’26 · ${ctxInfo.slideLabel}`,
    shareText: `${data.coupleTitle} · Replay’26`,
  };
}
