# dianachristmas

Responsive Apple Music Replay ’25-style Christmas gift built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion**.

## Customization

1. **Couple photos**: Drop images into `public/media/photos/` and update paths in `src/data/wrappedData.ts`.
2. **Digital illustrations**: Drop both illustrations into `public/media/illustrations/` and update `illustrations` in `src/data/wrappedData.ts`.
3. **Optional soundtrack**: Drop an MP3 at `public/media/audio/our-song.mp3`.
4. **Copy & letter**: Edit `src/data/wrappedData.ts`.

## Local Development

```bash
npm install
npm run dev
```

- Preview bypass (`?preview=1` and the Preview Replay button) is **enabled only in local dev** (`npm run dev`) and **completely disabled in production builds** so the countdown lock stays sealed until **December 25, 2026 at 00:00**.

## Deploy on Vercel

Import this repository in Vercel — Vite is auto-detected (`npm run build` → `dist`), and `vercel.json` handles SPA routing.
