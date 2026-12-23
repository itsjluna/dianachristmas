export interface PhotoMemory {
  id: string;
  src: string;
  caption: string;
  date: string;
  location?: string;
}

export interface MonthChapter {
  id: string;
  monthLabel: string;
  monthShort: string;
  chapterNumber: string;
  headline: string;
  subheadline: string;
  meshColors: [string, string, string];
  highlightLabel: string;
  photos: PhotoMemory[];
}

export interface TopMoment {
  rank: number;
  title: string;
  subtitle: string;
  date: string;
  photoSrc: string;
}

export interface IllustrationGift {
  id: string;
  giftNumber: number;
  totalGifts: number;
  title: string;
  subtitle: string;
  imageSrc: string;
  artistNote: string;
  meshColors: [string, string, string];
  downloadFileName: string;
}

export interface LetterGift {
  giftNumber: number;
  totalGifts: number;
  envelopeTitle: string;
  envelopeSubtitle: string;
  salutation: string;
  dateLabel: string;
  paragraphs: string[];
  signOff: string;
  signature: string;
}

export interface NextChapterProject {
  eyebrow: string;
  releaseDate: string;
  headline: string;
  subtitle: string;
  directorLabel: string;
  directorName: string;
  composerLabel: string;
  composerName: string;
  previousCollabTitle: string;
  previousCollabDetail: string;
  closingNote: string;
}

export interface WrappedConfig {
  recipientName: string;
  senderName: string;
  coupleTitle: string;
  /**
   * Local date/time when the Christmas gift unlocks.
   * Format: "YYYY-MM-DDTHH:mm:ss" (interpreted in the viewer's local timezone).
   * To preview anytime before midnight, add ?preview=1 to the URL.
   */
  unlockDateLocal: string;
  anniversaryStartLabel: string;
  heroCoverPhoto: string;
  heroTagline: string;
  countdownTeaser: string;
  stats: {
    daysTogether: number;
    herRoom: string;
    hisRoom: string;
    roomNote: string;
    gameTitle: string;
    gameNote: string;
    routeLabel: string;
    topVibe: string;
    topVibeDescription: string;
    favoritePerson: string;
  };
  months: MonthChapter[];
  topMoments: TopMoment[];
  ourSong: {
    title: string;
    artist: string;
    audioSrc: string;
    coverSrc: string;
    lyricQuote: string;
    whyThisSong: string;
  };
  illustrations: [IllustrationGift, IllustrationGift];
  letter: LetterGift;
  nextChapter: NextChapterProject;
  finaleQuote: string;
}

/**
 * ============================================================================
 * PERSONALIZE YOUR REPLAY HERE
 * ============================================================================
 * 1. Drop your couple photos into:      public/media/photos/
 * 2. Drop your 2 illustrations into:    public/media/illustrations/
 * 3. Drop your optional song MP3 into:  public/media/audio/our-song.mp3
 * 4. Update senderName, image paths, captions, or letter lines below anytime.
 * ============================================================================
 */
export const wrappedData: WrappedConfig = {
  recipientName: 'Diana',
  senderName: 'Me',
  coupleTitle: 'Mexico to Sudbury',
  unlockDateLocal: '2026-12-25T00:00:00',
  anniversaryStartLabel: 'Oct 13 – Dec 25',
  heroCoverPhoto: '/media/photos/cover.jpg',
  heroTagline:
    'Same flight from Mexico. Same bus from Toronto. Seventy-three days later, you are my favorite part of the year.',
  countdownTeaser: 'From Sudbury to Christmas midnight, made just for you.',

  stats: {
    daysTogether: 73,
    herRoom: '201',
    hisRoom: '244',
    roomNote: 'Laurentian Residence · Ended up in the same room our last two weeks',
    gameTitle: 'Stargaze',
    gameNote: 'Your art · My code, music & sound',
    routeLabel: 'Mexico → Toronto → Sudbury',
    topVibe: 'Same plane. Same bus. Same room.',
    topVibeDescription:
      'Canada parties, sushi dates, matching clown makeup, and building worlds together from Cambrian College to January 7.',
    favoritePerson: 'Diana',
  },

  months: [
    {
      id: 'month-1',
      monthLabel: 'October',
      monthShort: 'OCT',
      chapterNumber: '01',
      headline: 'Sudbury, Snoopy & chaos.',
      subheadline:
        'Met October 13 after sharing the flight from Mexico and the bus from Toronto — and never stopped laughing.',
      meshColors: ['#C92A42', '#7E1E3A', '#1B1026'],
      highlightLabel: 'Chapter 01',
      photos: [
        {
          id: 'm1-1',
          src: '/media/photos/month1-1.svg',
          caption:
            'Arriving at Cambrian College after the same plane from Mexico and the same bus from Toronto.',
          date: 'October 13',
          location: 'Sudbury, Canada',
        },
        {
          id: 'm1-2',
          src: '/media/photos/month1-2.svg',
          caption:
            'Winning your Snoopy plushie at Canada’s Wonderland — worth every second just to see you carry him around.',
          date: 'October',
          location: 'Canada’s Wonderland',
        },
        {
          id: 'm1-3',
          src: '/media/photos/month1-3.svg',
          caption:
            'Matching clown costumes on Halloween and getting way too drunk together at Canada parties.',
          date: 'October 31',
          location: 'Halloween Night',
        },
      ],
    },
    {
      id: 'month-2',
      monthLabel: 'November',
      monthShort: 'NOV',
      chapterNumber: '02',
      headline: 'Room 201, sushi & Stargaze.',
      subheadline:
        'Building a video game side by side, seeing Wildwood at the cinema, and spending our last two weeks sleeping together.',
      meshColors: ['#0F5C4E', '#12384C', '#0A1722'],
      highlightLabel: 'Chapter 02',
      photos: [
        {
          id: 'm2-1',
          src: '/media/photos/month2-1.svg',
          caption:
            'Room 201 and Room 244 at Laurentian Residence — somehow ending up in the same bed for the last two weeks.',
          date: 'November',
          location: 'Laurentian Residence',
        },
        {
          id: 'm2-2',
          src: '/media/photos/month2-2.svg',
          caption:
            'Sushi dates and making Stargaze together — your art brought every line of code and every sound to life.',
          date: 'November',
          location: 'Stargaze & Sushi',
        },
        {
          id: 'm2-3',
          src: '/media/photos/month2-3.svg',
          caption:
            'Third week of November at the cinema watching Wildwood — one of my favorite nights in Canada.',
          date: 'November · Week 3',
          location: 'Wildwood Cinema',
        },
      ],
    },
    {
      id: 'month-3',
      monthLabel: 'December',
      monthShort: 'DEC',
      chapterNumber: '03',
      headline: 'Apart, never far.',
      subheadline:
        'We could not see each other this month while you recover from surgery — so I poured everything I miss about you into tonight.',
      meshColors: ['#9E1B32', '#471226', '#120A12'],
      highlightLabel: 'Chapter 03',
      photos: [
        {
          id: 'm3-1',
          src: '/media/photos/month3-1.svg',
          caption:
            'So proud of how strong you have been through recovery — counting down the days until I see you again.',
          date: 'December',
          location: 'Thinking of You',
        },
        {
          id: 'm3-2',
          src: '/media/photos/month3-2.svg',
          caption:
            'Keeping our Canada memories, sushi cravings, and late-night talks close all month long.',
          date: 'December',
          location: 'Miles Apart',
        },
        {
          id: 'm3-3',
          src: '/media/photos/month3-3.svg',
          caption:
            'Even apart this Christmas Eve, you are still the first person on my mind at midnight.',
          date: 'December 24',
          location: 'Christmas Eve',
        },
      ],
    },
  ],

  topMoments: [
    {
      rank: 1,
      title: 'Playing Chihiro on the piano',
      subtitle: 'One quiet night together right before our first kiss',
      date: 'Canada',
      photoSrc: '/media/photos/cover.jpg',
    },
    {
      rank: 2,
      title: 'Building Stargaze together',
      subtitle: 'Your art paired with my code, music, and sound design',
      date: 'Cambrian College',
      photoSrc: '/media/photos/month2-2.svg',
    },
    {
      rank: 3,
      title: 'Matching clown costumes & parties',
      subtitle: 'Halloween chaos and getting drunk together in Canada',
      date: 'October 31',
      photoSrc: '/media/photos/month1-3.svg',
    },
    {
      rank: 4,
      title: 'Canada’s Wonderland & Snoopy',
      subtitle: 'Winning your Snoopy plushie and chasing sushi after',
      date: 'October',
      photoSrc: '/media/photos/month1-2.svg',
    },
    {
      rank: 5,
      title: 'Wildwood at the cinema',
      subtitle: 'Third week of November, plus our last two weeks in 201 & 244',
      date: 'November',
      photoSrc: '/media/photos/month2-3.svg',
    },
  ],

  ourSong: {
    title: 'CHIHIRO',
    artist: 'Billie Eilish',
    audioSrc: '/media/audio/our-song.mp3',
    coverSrc: '/media/photos/chihiro.svg',
    lyricQuote:
      'Playing Chihiro together on the piano — the night right before our very first kiss.',
    whyThisSong:
      'Drop Chihiro (or a piano version) as public/media/audio/our-song.mp3 to play across your Replay.',
  },

  illustrations: [
    {
      id: 'illustration-1',
      giftNumber: 1,
      totalGifts: 3,
      title: 'Digital Illustration I',
      subtitle: 'First Christmas Gift',
      imageSrc: '/media/illustrations/illustration-1.svg',
      artistNote:
        'Made for you while missing you this December — thinking back to Sudbury, Canada, and everything we lived together. Tap to inspect full screen or save it.',
      meshColors: ['#962044', '#4B164C', '#120C1F'],
      downloadFileName: 'diana-christmas-illustration-1.svg',
    },
    {
      id: 'illustration-2',
      giftNumber: 2,
      totalGifts: 3,
      title: 'Digital Illustration II',
      subtitle: 'Second Christmas Gift',
      imageSrc: '/media/illustrations/illustration-2.svg',
      artistNote:
        'A second piece I made just for you — from your favorite Stargaze partner and future film composer. I hope it brings you warmth while you rest and recover.',
      meshColors: ['#1C4B82', '#2B2B6E', '#0B1226'],
      downloadFileName: 'diana-christmas-illustration-2.svg',
    },
  ],

  letter: {
    giftNumber: 3,
    totalGifts: 3,
    envelopeTitle: 'A Letter for Midnight',
    envelopeSubtitle: 'December 25 · 00:00',
    salutation: 'Dearest Diana,',
    dateLabel: 'December 25, 2026',
    paragraphs: [
      'Merry Christmas, my love. Looking back at October 13 — stepping onto the same flight from Mexico and the same bus from Toronto to Sudbury — it still feels unreal how quickly you became my favorite person.',
      'Between Cambrian College, Room 201 and Room 244, spending our last two weeks sleeping together, winning you Snoopy at Canada’s Wonderland, matching clown costumes on Halloween, drunk Canada parties, sushi cravings, watching Wildwood, and building Stargaze side by side — you gave me memories I will carry forever.',
      'I will never forget playing Chihiro together on the piano right before our first kiss. That single night still plays on repeat in my head.',
      'Not being able to see you in person this December while you recover from surgery has made me miss you more than words can say, and I am so proud of how strong you have been. Rest well, heal completely, and know I am right here.',
      'I made these two illustrations and this Replay for you because you deserve things built with time and love. I cannot wait for January 7 — my favorite director and her composer, ready to make our short film together.',
    ],
    signOff: 'Merry Christmas, always yours,',
    signature: 'Me',
  },

  nextChapter: {
    eyebrow: 'Up Next · January 7, 2027',
    releaseDate: 'JAN 07',
    headline: 'Our Short Film.',
    subtitle: 'Rest up and heal this December — our next project starts the moment we reunite.',
    directorLabel: 'Directed by',
    directorName: 'Diana',
    composerLabel: 'Original Score by',
    composerName: 'Me',
    previousCollabTitle: 'Previously · Stargaze',
    previousCollabDetail: 'Video Game · Art by Diana · Code, Music & Sound by Me',
    closingNote: 'First a game in Sudbury. Next, a film together.',
  },

  finaleQuote:
    'Same flight from Mexico. Same bus to Sudbury. First Stargaze, next January 7. Merry Christmas, Diana.',
};
