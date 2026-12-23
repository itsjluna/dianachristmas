HOW TO ADD YOUR OWN PHOTOS, ILLUSTRATIONS & MUSIC
=================================================

1. PHOTOS (public/media/photos/):
   Drop your couple photos (.jpg, .png, or .webp) here.
   Then update the filenames in src/data/wrappedData.ts
   (e.g., '/media/photos/oct-1.jpg').

2. DIGITAL ILLUSTRATIONS (public/media/illustrations/):
   Drop your two digital illustrations here, e.g.:
     - public/media/illustrations/illustration-1.png
     - public/media/illustrations/illustration-2.png
   Then update `illustrations[0].imageSrc`, `illustrations[1].imageSrc`,
   and `downloadFileName` in src/data/wrappedData.ts.

3. BACKGROUND SONG (public/media/audio/):
   Drop an MP3 file named `our-song.mp3` into:
     public/media/audio/our-song.mp3
   Update the song title, artist, and lyric quote in src/data/wrappedData.ts.
   (If you don't add an MP3, the site still works seamlessly without errors!)

4. PREVIEW BEFORE CHRISTMAS MIDNIGHT:
   Open the site with `?preview=1` at the end of the URL
   (e.g., https://your-site.vercel.app/?preview=1)
   or click the snowflake icon at the top of the countdown 5 times.
