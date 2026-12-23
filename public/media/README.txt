HOW TO ADD YOUR PHOTOS, ILLUSTRATIONS & PER-SLIDE SONGS
=======================================================

1. PHOTOS (public/media/photos/):
   - cover.jpg              (Cover photo — already added!)
   - month1-1.jpg           (Oct 13 Sudbury arrival)
   - toronto.jpg            (Downtown Toronto + friends + cool hat)
   - month1-2.jpg           (Canada's Wonderland + Snoopy plushie)
   - month1-3.jpg           (Halloween matching clown costumes & parties)
   - month2-1.jpg           (Laurentian Residence Rooms 201 & 244)
   - tim-hortons.jpg        (Matcha Strawberry / Pho / New Sudbury mall)
   - month2-2.jpg           (Stargaze & Sushi)
   - month2-3.jpg           (Wildwood at the cinema)
   - science-north.jpg      (Science North portrait of Diana)
   - favorite-diana.jpg     (Your #1 favorite picture of Diana)
   - chihiro.jpg            (Artwork / photo for CHIHIRO slide)
   - jellyfish.jpg          (Artwork / photo for Jellyfish slide)
   - month3-1/2/3.jpg       (December recovery / throwback photos)

   Update any filename extension (.svg -> .jpg / .png) in src/data/wrappedData.ts.

2. DIGITAL ILLUSTRATIONS (public/media/illustrations/):
   - illustration-1.png
   - illustration-2.png
   Update imageSrc & downloadFileName in src/data/wrappedData.ts.

3. PER-SLIDE BACKGROUND MUSIC (public/media/audio/):
   Each slide can play its own MP3 (with automatic smooth crossfade!):
   - intro.mp3              (Cover & 73 Days mosaic)
   - sudbury.mp3            (October / Sudbury)
   - november.mp3           (November / Stargaze)
   - duo.mp3                (Black Cat & Golden Retriever)
   - science-north.mp3      (Science North)
   - almost-kissed.mp3      (Times We Almost Kissed)
   - chihiro.mp3            (CHIHIRO by Billie Eilish)
   - jellyfish.mp3          (Jellyfish by Sigrid)
   - heart-care.mp3         (When You Stayed)
   - favorite-photo.mp3     (My Favorite Picture of You)
   - top-moments.mp3        (Top 5 Scenes)
   - december.mp3           (December)
   - gifts.mp3              (Digital Illustrations I & II)
   - letter.mp3             (Christmas Letter)
   - jan7.mp3               (2026 vs 2027 Short Film)
   - finale.mp3             (Finale)

   Tip: Point multiple slides to the same MP3 in src/data/wrappedData.ts
   under `slideAudio` if you want one song to keep playing uninterrupted across them!
