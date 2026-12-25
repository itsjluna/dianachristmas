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
  eyebrow: string;
  headline: string;
  subheadline: string;
  meshColors: [string, string, string];
  highlightLabel: string;
  photos: PhotoMemory[];
}

export interface SongFeature {
  id: string;
  eyebrow: string;
  title: string;
  artist: string;
  subtitle: string;
  audioSrc: string;
  coverSrc: string;
  lyricQuote: string;
  whyThisSong: string;
}

export interface DuoPersonality {
  eyebrow: string;
  headline: string;
  herRole: string;
  herZodiac: string;
  herBirthday: string;
  hisRole: string;
  hisZodiac: string;
  hisBirthday: string;
  ritualsLabel: string;
  rituals: string[];
  closingLine: string;
}

export interface PhotoSpotlight {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  dateLabel: string;
  locationLabel: string;
  caption: string;
}

export interface AlmostKissedEntry {
  rank: number;
  title: string;
  detail: string;
  location: string;
}

export interface HeartCareMoment {
  eyebrow: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  optionalPhotoSrc?: string;
  closingNote: string;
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

export interface PartnersInCrime {
  eyebrow: string;
  title: string;
  beforeLabel: string;
  afterLabel: string;
  tapPrompt: string;
  beforeImageSrc: string;
  afterImageSrc: string;
  beforeSubtitle: string;
  afterSubtitle: string;
  beforeCaption: string;
  afterCaption: string;
}

export interface VideoMoment {
  eyebrow: string;
  title: string;
  subtitle: string;
  videoSrc: string;
  posterSrc?: string;
}

export interface ChristmasSongEntry {
  ownerLabel: string;
  title: string;
  artist: string;
  coverSrc: string;
  audioSrc: string;
  startSeconds?: number;
}

export interface ChristmasSongsFeature {
  eyebrow: string;
  title: string;
  message: string;
  backgroundImageSrc?: string;
  herSong: ChristmasSongEntry;
  hisSong: ChristmasSongEntry;
}

export interface VisionFeature {
  eyebrow: string;
  title: string;
  subtitle: string;
  caption?: string;
  imageSrc: string;
}

export interface IchigoIchieClosing {
  eyebrow: string;
  headline: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  meaning: string;
  signOff: string;
  backgroundImageSrc: string;
}

export type SlideId =
  | 'intro'
  | 'stats'
  | 'week-1'
  | 'week-2'
  | 'duo'
  | 'science-north'
  | 'almost-kissed'
  | 'chihiro'
  | 'partners-in-crime'
  | 'week-3'
  | 'jellyfish'
  | 'week-4'
  | 'new-friends'
  | 'wildwood'
  | 'video-moment'
  | 'heart-care'
  | 'favorite-photo'
  | 'december'
  | 'christmas-songs'
  | 'gift-1'
  | 'gift-2'
  | 'gift-3'
  | 'vision'
  | 'next-chapter'
  | 'finale'
  | 'ichigo-ichie'
  | 'global-recap';

export interface WrappedConfig {
  recipientName: string;
  senderName: string;
  coupleTitle: string;
  unlockDateLocal: string;
  anniversaryStartLabel: string;
  heroCoverPhoto: string;
  heroTagline: string;
  coverTapHint: string;
  countdownTeaser: string;
  defaultAudioSrc: string;
  slideAudio: Partial<Record<SlideId, string>>;
  slideAudioStart?: Partial<Record<SlideId, number>>;
  stats: {
    leadWord: string;
    daysTogether: number;
    unitWord: string;
    bottomHeadline: string;
    bottomSubline: string;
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
  /** 5 chronological photo chapters: Week 1, Week 2, Week 3, Week 4, and December */
  chapters: MonthChapter[];
  duo: DuoPersonality;
  scienceNorth: PhotoSpotlight;
  almostKissed: {
    eyebrow: string;
    title: string;
    subtitle: string;
    entries: AlmostKissedEntry[];
    footerNote: string;
  };
  songs: {
    chihiro: SongFeature;
    jellyfish: SongFeature;
  };
  partnersInCrime: PartnersInCrime;
  newFriends: VisionFeature;
  wildwood: PhotoSpotlight;
  videoMoment: VideoMoment;
  heartCare: HeartCareMoment;
  favoritePhoto: PhotoSpotlight;
  christmasSongs: ChristmasSongsFeature;
  vision: VisionFeature;
  illustrations: [IllustrationGift, IllustrationGift];
  letter: LetterGift;
  nextChapter: NextChapterProject;
  finaleQuote: string;
  ichigoIchie: IchigoIchieClosing;
}

/**
 * ============================================================================
 * EDIT ANY SLIDE'S TEXT, PHOTOS & SONGS BELOW — OR USE THE DEV PENCIL EDITOR!
 * ============================================================================
 * Keep the marker line below intact so "Save Changes to File" in the Dev Text
 * Editor can write directly back into this file cleanly.
 * ============================================================================
 */
// === WRAPPED_DATA_START ===
export const wrappedData: WrappedConfig = {
  "recipientName": "Diana",
  "senderName": "Me",
  "coupleTitle": "Mexico & Sudbury",
  "unlockDateLocal": "2026-12-25T00:00:00",
  "anniversaryStartLabel": "Oct 13 - Dec 25",
  "heroCoverPhoto": "/media/photos/cover.jpg",
  "heroTagline": "Same flight from Mexico. Same bus from Toronto. Seventy-three days later, you are my favorite part of the year.",
  "coverTapHint": "Tap anywhere to begin",
  "countdownTeaser": "From Sudbury to Christmas midnight, made just for you.",
  "defaultAudioSrc": "/media/audio/intro.mp3",
  "slideAudio": {
    "intro": "/media/audio/intro.mp3",
    "stats": "/media/audio/intro.mp3",
    "week-1": "/media/audio/nuevayol.mp3",
    "week-2": "/media/audio/correteando.mp3",
    "duo": "/media/audio/u-me.mp3",
    "science-north": "/media/audio/buttercup.mp3",
    "almost-kissed": "/media/audio/almost-kissed.mp3",
    "chihiro": "/media/audio/chihiro.mp3",
    "partners-in-crime": "/media/audio/smile.mp3",
    "week-3": "/media/audio/top-moments.mp3",
    "jellyfish": "/media/audio/jellyfish.mp3",
    "week-4": "/media/audio/superficial.mp3",
    "wildwood": "/media/audio/killing-mood.mp3",
    "heart-care": "/media/audio/plainsong.mp3",
    "favorite-photo": "/media/audio/stupid-song.mp3",
    "december": "/media/audio/bailar.mp3",
    "christmas-songs": "/media/audio/santa.mp3",
    "gift-1": "/media/audio/soulmate.mp3",
    "gift-2": "/media/audio/soulmate.mp3",
    "gift-3": "/media/audio/soulmate.mp3",
    "vision": "/media/audio/war-america.mp3",
    "next-chapter": "/media/audio/jan7.mp3",
    "finale": "/media/audio/one-last-kiss.mp3",
    "ichigo-ichie": "/media/audio/one-last-kiss.mp3",
    "global-recap": "/media/audio/one-last-kiss.mp3",
    "new-friends": "/media/audio/sudbury.mp3"
  },
  "stats": {
    "leadWord": "That’s",
    "daysTogether": 73,
    "unitWord": "days since we first met!",
    "bottomHeadline": "same flight, same bus, Rooms 201 & 244.",
    "bottomSubline": "Querétaro - Toronto - Sudbury. Here's how it went!",
    "herRoom": "201",
    "hisRoom": "244",
    "roomNote": "Laurentian Residence · Ended up in the same room our last two weeks",
    "gameTitle": "Stargaze",
    "gameNote": "Your art · My code, music & sound",
    "routeLabel": "Mexico → Toronto → Sudbury",
    "topVibe": "Black Cat × Golden Retriever",
    "topVibeDescription": "Salsa nights, strawberry matcha at Tim Hortons, maple syrup farms, La Casa Mexicana, and pan de muerto.",
    "favoritePerson": "Diana"
  },
  "chapters": [
    {
      "id": "week-1",
      "monthLabel": "Week 1",
      "monthShort": "WK 1",
      "chapterNumber": "01",
      "eyebrow": "Canada · Week 01",
      "headline": "Sudbury & Salsa",
      "subheadline": "Airport, arriving in Sudbury, Science North, salsa night & getting drunk.",
      "meshColors": [
        "#74B3AA",
        "#3E7B77",
        "#599993"
      ],
      "highlightLabel": "Week 01",
      "photos": [
        {
          "id": "w1-1",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-03.jpeg",
          "caption": "On board Flair Airlines Flight F8 2627. And just like that, we were off!",
          "date": "October 13",
          "location": "Mexico City"
        },
        {
          "id": "w1-2",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-03-1.jpeg",
          "caption": "Exploring Science North and whimsymaxxing since week one.",
          "date": "Week 1",
          "location": "Science North"
        },
        {
          "id": "w1-3",
          "src": "/media/video/whatsapp-video-2026-12-23-at-03-05-05.mp4",
          "caption": "Salsa, dancing, and a little too much to drink. Could this be the beginning of our “Baile Inolvidable”?",
          "date": "Week 1",
          "location": "Salsa Night"
        }
      ]
    },
    {
      "id": "week-2",
      "monthLabel": "Week 2",
      "monthShort": "WK 2",
      "chapterNumber": "02",
      "eyebrow": "Canada - Week 02",
      "headline": "Toronto & Maple",
      "subheadline": "Downtown Toronto, Wonderland & Snoopy, Tim Hortons matcha, maple farm & getting drunk again.",
      "meshColors": [
        "#E84A5F",
        "#FF7D74",
        "#C4344E"
      ],
      "highlightLabel": "Week 02",
      "photos": [
        {
          "id": "w2-1",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05.jpeg",
          "caption": "Downtown Toronto with Tobi & Bruno. We felt invincible that night.",
          "date": "Week 2",
          "location": "Downtown Toronto"
        },
        {
          "id": "w2-2",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-04.jpeg",
          "caption": "Canada's Wonderland, and our little plushie son tagging along for the adventure.",
          "date": "Week 2",
          "location": "Canada’s Wonderland"
        },
        {
          "id": "w2-3",
          "src": "/media/photos/dsfsd.jpeg",
          "caption": "So, you're one of those people who like matcha.",
          "date": "Week 2",
          "location": "Tim Hortons"
        },
        {
          "id": "w2-4",
          "src": "/media/photos/whatsapp-image-2026-11-30-at-02-05-52.jpeg",
          "caption": "Visiting the maple syrup farm together. You look beautiful here, as per usual.",
          "date": "Week 2",
          "location": "Maple Syrup Farm"
        }
      ]
    },
    {
      "id": "week-3",
      "monthLabel": "Week 3",
      "monthShort": "WK 3",
      "chapterNumber": "03",
      "eyebrow": "Canada - Week 03",
      "headline": "First Kiss & Payasotes",
      "subheadline": "Our first kiss, La Casa Mexicana, club hopping & Halloween makeup.",
      "meshColors": [
        "#4E73C7",
        "#7396DF",
        "#36529A"
      ],
      "highlightLabel": "Week 03",
      "photos": [
        {
          "id": "w3-1",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-1.jpeg",
          "caption": "Smile for the camera!",
          "date": "Week 3",
          "location": "Room 201"
        },
        {
          "id": "w3-2",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-31-33.jpeg",
          "caption": "It tastes like home, kinda.",
          "date": "Week 3",
          "location": "La Casa Mexicana"
        },
        {
          "id": "w3-3",
          "src": "/media/video/whatsapp-video-2026-12-23-at-03-05-05-2.mp4",
          "caption": "Club hopping, matching makeup, and approximately one million beers.",
          "date": "October 31",
          "location": "\"The grand\""
        },
        {
          "id": "w3-4",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-12-58-06.jpeg",
          "caption": "Speaking of one million beers",
          "date": "Week 3",
          "location": "LU Residence"
        }
      ]
    },
    {
      "id": "week-4",
      "monthLabel": "Week 4",
      "monthShort": "WK 4",
      "chapterNumber": "04",
      "eyebrow": "Canada - Week 04",
      "headline": "\"I Love You\"",
      "subheadline": "Pan de muerto, hockey game, making Stargaze,  & saying I love you.",
      "meshColors": [
        "#1E8A74",
        "#32A88E",
        "#125C52"
      ],
      "highlightLabel": "Week 04",
      "photos": [
        {
          "id": "w4-1",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-4.jpeg",
          "caption": "Pan de muerto in Canada. ¡Gracias, Boris!",
          "date": "Week 4",
          "location": "Laurentian Residence"
        },
        {
          "id": "w4-2",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-2.jpeg",
          "caption": "John Hockey was there!",
          "date": "Week 4",
          "location": "Hockey Game"
        },
        {
          "id": "w4-3",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-03-01-10.jpeg",
          "caption": "We made Stargaze! I Love being brutally mogged by your artistic vision.",
          "date": "Week 4",
          "location": "Stargaze"
        },
        {
          "id": "w4-4",
          "src": "/media/photos/whatsapp-image-2026-12-24-at-12-35-53.jpeg",
          "caption": "And then we said I love you to each other. ¡Oooorale!",
          "date": "Week 4",
          "location": "Sudbury"
        }
      ]
    },
    {
      "id": "december",
      "monthLabel": "December",
      "monthShort": "DEC",
      "chapterNumber": "05",
      "eyebrow": "Chapter 05 - December",
      "headline": "Apart, closer than ever.",
      "subheadline": "I'm glad your surgery went well! Missing you a lot rn.",
      "meshColors": [
        "#9C6782",
        "#BF889F",
        "#734862"
      ],
      "highlightLabel": "December",
      "photos": [
        {
          "id": "m3-1",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-04-49-15.jpeg",
          "caption": "(I was drunk AF in this picture.)",
          "date": "December",
          "location": "I can always count on a little luck! "
        },
        {
          "id": "m3-2",
          "src": "/media/photos/whatsapp-image-2026-12-23-at-04-48-59.jpeg",
          "caption": "Bro thinks he's tuff.",
          "date": "December",
          "location": "Querétaro"
        },
        {
          "id": "m3-3",
          "src": "/media/photos/whatsapp-image-2026-12-24-at-21-17-56.jpeg",
          "caption": "Even apart this Christmas Eve, you are still the first person on my mind at midnight.",
          "date": "December 24",
          "location": "Christmas Eve"
        }
      ]
    }
  ],
  "duo": {
    "eyebrow": "Dynamic - Fire Signs",
    "headline": "Black Cat & Golden Retriever",
    "herRole": "Black Cat",
    "herZodiac": "Aries",
    "herBirthday": "March 31",
    "hisRole": "Golden Retriever",
    "hisZodiac": "Sagittarius",
    "hisBirthday": "December 17",
    "ritualsLabel": "Canada Staples Together",
    "rituals": [
      "Thrift shopping in Toronto",
      "Getting drunk together",
      "Visiting the Maple Syrup Farm & Planet Snoopy",
      "Whimsymaxxing at Walmart",
      "Saying \"as per usual\" all day, every day"
    ],
    "closingLine": "Match made in heaven."
  },
  "scienceNorth": {
    "eyebrow": "Week 1 · Sudbury Spotlight",
    "title": "Science North",
    "subtitle": "One of the most beautiful pictures I have ever taken of you.",
    "imageSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-05-03-2.jpeg",
    "dateLabel": "Week 1 · Sudbury",
    "locationLabel": "Science North",
    "caption": "\"...So build me up, Buttercup. Don't break my heart\""
  },
  "almostKissed": {
    "eyebrow": "Honorable Mentions",
    "title": "Almost Kissed",
    "subtitle": "Times I wanted to, but wasn’t sure, as per usual.",
    "entries": [
      {
        "rank": 1,
        "title": "At my dorm during week one",
        "detail": "Meanwhile, I thought we were just being friendly. LMAO.",
        "location": "Week 1"
      },
      {
        "rank": 2,
        "title": "Toronto",
        "detail": "Like, wdym??? That was literally the perfect moment.",
        "location": "Week 2"
      },
      {
        "rank": 3,
        "title": "Playing piano together",
        "detail": "Okay, this one was entirely my fault. I could've done it.",
        "location": "Laurentian Residence"
      },
      {
        "rank": 4,
        "title": "The high night incident",
        "detail": "When I was high and literally about to kiss you, but Tobi decided to put his hand right between us.",
        "location": "Week 3"
      }
    ],
    "footerNote": "Spoiler: next slide is the night I finally stopped overthinking."
  },
  "songs": {
    "chihiro": {
      "id": "chihiro",
      "eyebrow": "\"I've never played the piano before.\"",
      "title": "CHIHIRO",
      "artist": "Billie Eilish",
      "subtitle": "Billie Eilish - When i finally made a move",
      "audioSrc": "/media/audio/chihiro.mp3",
      "coverSrc": "/media/photos/chihiro.jpg",
      "lyricQuote": "Playing Chihiro together on the piano, the night right before our very first kiss.",
      "whyThisSong": "Now playing chihiro.mp3"
    },
    "jellyfish": {
      "id": "jellyfish",
      "eyebrow": "Anthem",
      "title": "Jellyfish",
      "artist": "Sigrid",
      "subtitle": "Sigrid - This is OUR song.",
      "audioSrc": "/media/audio/jellyfish.mp3",
      "coverSrc": "/media/photos/jellyfish.jpg",
      "lyricQuote": "If you're a loser then I'm just like you",
      "whyThisSong": "Now playing jellyfish.mp3"
    }
  },
  "partnersInCrime": {
    "eyebrow": "Halloween Night - Before & After",
    "title": "Partners in Crime",
    "beforeLabel": "Before",
    "afterLabel": "After",
    "tapPrompt": "Tap to reveal the after",
    "beforeImageSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-3.jpeg",
    "afterImageSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-1.jpeg",
    "beforeSubtitle": "Fresh matching makeup at the start of the night...",
    "afterSubtitle": "Matching makeup didn't survive the makeout session LMAO.",
    "beforeCaption": "\"They look so cute together!\"",
    "afterCaption": "Zero regrets, tbh"
  },
  "newFriends": {
    "eyebrow": "Sudbury gang, assemble!",
    "title": "You made a lot of new friends too!",
    "subtitle": "Everyone who made our weeks in Canada unforgettable.",
    "caption": "",
    "imageSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-5.jpeg"
  },
  "wildwood": {
    "eyebrow": "November 15 - The Cinema",
    "title": "Wildwood",
    "subtitle": "First date? We'd been sleeping together for two weeks, but aight bro.",
    "imageSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-18-00.jpeg",
    "dateLabel": "November 15",
    "locationLabel": "The Cinema",
    "caption": "Sitting right next to you in the dark was one of my favorite afternoons of all time."
  },
  "videoMoment": {
    "eyebrow": "The kind of footage you treasure for a lifetime.",
    "title": "Play It Back",
    "subtitle": "They say modern love is a whimsical endeavor.",
    "videoSrc": "/media/video/whatsapp-video-2026-12-23-at-03-08-39.mp4",
    "posterSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-19-49.jpeg"
  },
  "heartCare": {
    "eyebrow": "A scene straight out of a romantic film.",
    "title": "When You Stayed",
    "subtitle": "\"A burden shared is a burden halved\"",
    "paragraphs": [
      "I wasn't feeling well, and you didn't have to stay, but you did. You kissed me so tenderly on our way back to the residence, and we spent hours talking in my room. ",
      "We got to learn more about each other, to get to know one another better as we laughed together.",
      "You never made me feel like a burden. You took care of me, and I think that's also what defines our bond: the way we look after each other, the way we see and acknowledge one another."
    ],
    "closingNote": "Thank you for being there, and for allowing me to be there, too.",
    "optionalPhotoSrc": "/media/photos/whatsapp-image-2026-12-23-at-03-05-05-3.jpeg"
  },
  "favoritePhoto": {
    "eyebrow": "\"You should feel how I feel...\"",
    "title": "My Favorite Picture of all time",
    "subtitle": "You look like someone I've been waiting my whole life to meet.",
    "imageSrc": "/media/photos/whatsapp-image-2026-12-23-at-14-58-57-1.jpeg",
    "dateLabel": "My #1 Favorite",
    "locationLabel": "Diana",
    "caption": "Fack ermano, I think I'm obsessed."
  },
  "christmasSongs": {
    "eyebrow": "Take a Breather - Holiday Mix",
    "title": "Rest here, weary traveler",
    "message": "I know you're a bit of a workaholic, and you've had a lot on your plate lately, so here's your reminder to take a break, relax, and listen to our favorite Christmas songs. ",
    "herSong": {
      "ownerLabel": "Yours",
      "title": "Santa Tell Me",
      "artist": "Ariana Grande",
      "coverSrc": "/media/photos/cover-of-santa-tell-me-by-ariana-grande.jpg",
      "audioSrc": "/media/audio/santa.mp3",
      "startSeconds": 0
    },
    "hisSong": {
      "ownerLabel": "Mine",
      "title": "White Winter Hymnal",
      "artist": "Jade Bird",
      "coverSrc": "/media/photos/cover-of-white-winter-hymnal-by-jade-bird.jpg",
      "audioSrc": "/media/audio/hymnal.mp3",
      "startSeconds": 0
    },
    "backgroundImageSrc": "/media/photos/pexels-dara-2157808670-39318072.jpg"
  },
  "vision": {
    "eyebrow": "My Favorite Artist",
    "title": "You got the vision, the wandavision.",
    "subtitle": "\"When I see your face, I hope that I can think of something brilliant to say\"",
    "caption": "",
    "imageSrc": "/media/photos/whatsapp-image-2026-12-23-at-14-58-57.jpeg"
  },
  "illustrations": [
    {
      "id": "illustration-1",
      "giftNumber": 1,
      "totalGifts": 3,
      "title": "The golden hour",
      "subtitle": "First Christmas Gift",
      "imageSrc": "/media/illustrations/untitled-22-december-2026-13-16-51.jpg",
      "artistNote": "OMG, look! It's you, and Snoopy!",
      "meshColors": [
        "#DC4B5A",
        "#F2886B",
        "#B8374B"
      ],
      "downloadFileName": "diana-christmas-illustration-1.jpg"
    },
    {
      "id": "illustration-2",
      "giftNumber": 2,
      "totalGifts": 3,
      "title": "You're my Jellyfish",
      "subtitle": "Second Christmas Gift",
      "imageSrc": "/media/illustrations/jellyfish.jpg",
      "artistNote": "\"We're just two kids in a crowded room\"",
      "meshColors": [
        "#4281B5",
        "#75AFD0",
        "#2E5F8C"
      ],
      "downloadFileName": "diana-christmas-illustration-2.jpg"
    }
  ],
  "letter": {
    "giftNumber": 3,
    "totalGifts": 3,
    "envelopeTitle": "A Letter for Midnight",
    "envelopeSubtitle": "December 25 · 00:00",
    "salutation": "Dearest Diana,",
    "dateLabel": "December 25, 2026",
    "paragraphs": [
      "¡Aloooooo!\n¡HolAp!",
      "Truth is I wasn't sure what tone to maintain throughout this letter, whether to make it more whimsical or more intense, and how many bad jokes I could fit into it without making it exhausting to read. So, as per usual, I think I'll try to take the most nuanced approach possible to the text you're about to read, although, cleaaaarly, I always end up being “un gatito”.",
      "This year has been the best year of my life, and when I say that it's not just an expression. It's something I'm genuinely convinced of. And I'm also convinced that you've been the best part of this whole year.",
      "I've been thinking lately about what you told me one afternoon in Sudbury, about whether we would be having a similar conversation, whether at some point in our lives we would have eventually met, and whether we would feel what we feel right now if things in both our lives had happened any other way.",
      "I like to think that, among the infinite possibilities that exist, there is room for many versions of us together. That, somehow, we always end up finding each other. Perhaps, somewhere out there, there's a version of us that has known each other for a long time, and another one that did dare to kiss you that first weekend in Sudbury. There might also be another version of us where we still haven't met, where we're still looking for each other every day, without knowing it, without being aware of the unique encounter that has yet to take place.",
      "And then there's us, our version, the only one we have, the one that spent entire days wondering whether the other actually liked them or not, the one writing this letter right now and the one reading it.",
      "You know that I’m one of those that thinks “what is meant to happen will occur” inevitably. And when I say this, because you've already heard me say this exact phrase so many times, I don't mean that we had to meet inevitably in Sudbury, that everything was meant to happen the way it did, or that somehow, we're tied to some strange absence of free will that we're unable to perceive.",
      "What I mean by \"What is meant to happen will occur\" is that the things we are somehow bound to experience will find us, sooner or later. Just like we found each other. And when I kissed you for the first time, that's what it felt like. I felt like I had been waiting all my life for that kiss, without even knowing, until it happened.",
      "And when we were sleeping together, when we got drunk and way too horny sometimes, I felt it, all the time. There's a quote that I really love, and I think it perfectly describes what I'm trying to say.",
      "\"I think my soul loved you long before I knew you.\"",
      "The thing is, I feel like we were bound to meet each other, one way or another. We just didn't know it.",
      "There's a little anecdote I haven't told you yet. And I want to end this letter by telling you about it. It's from one of the nights we slept together, the day we missed Aron's class, hahaha.",
      "That day, we woke up a little late, but the bus hadn't left yet. I remember getting up, half asleep, and looking at the ceiling while we were lying in bed and you were talking to Tobi, who was saying that we still had time to catch the bus. I got it wrong and thought we had database class, so I told you we should stay in bed and sleep a little longer.",
      "Two important things here.",
      "The first one you already know: cleaaaaarly I was wrong, and we missed the class of the best professor at Cambrian College. Sorry, not sorry, Aron.",
      "The second is that there was one exact moment, which must have lasted about 30 seconds, when, as I turned to look at the window of your room, I experienced the most intense déjà vu I've ever had out of all the ones I've experienced while spending time with you.",
      "It was an almost absolute feeling of certainty that I had already lived through that exact moment. And within that feeling, within that instant, something made me feel like I needed to ask you to stay in bed and sleep a little longer. Because I felt like I had already made that exact same request to you before, on that very same day, countless times, without even knowing it.",
      "Aaaaand that's why we missed Aron's class, hahahaha.",
      "When I'm with you, I always want to give you the best of me.\nWhen I'm with you, I feel like the sun never sets.\nWhen you're with me, you're my star.\nAnd you’re burning.\nAnd subtlety escapes me.\nAnd words slip away from me.\nAnd nothing is ever enough\nBecause I've always loved you.\nI just haven't always known it.\nBecause I like to think.\nThat somewhere out there.\nWe get caught finding each other countless times.\nAlways without knowing why.\nUntil it happens.\nUntil our lips meet.",
      "Diana",
      "When you're with me, I feel like we met an eternity ago.\nYet, despite our infinite encounters,\nDespite my many déjà vus,\nThis is the one that matters the most.",
      "\"Ichigo, ichie.\"",
      "Love you, always, more than you will ever know.\nAnd not only do I think I always will,\nbut I think I always have."
    ],
    "signOff": "Feliz Navidad a mi gato negro fav <3",
    "signature": "-Joshua"
  },
  "nextChapter": {
    "eyebrow": "Up Next · January 7, 2027",
    "releaseDate": "JAN 07",
    "headline": "48H Film Project",
    "subtitle": "Rest up and heal this December — our next project starts the moment we reunite.",
    "directorLabel": "Directed by",
    "directorName": "DIHASHTO",
    "composerLabel": "Original Score by",
    "composerName": "VIOLET/A",
    "previousCollabTitle": "Previously · Stargaze",
    "previousCollabDetail": "Video Game · Art by Diana · Code, Music & Sound by Me",
    "closingNote": "First a game in Sudbury. Next, a film together."
  },
  "finaleQuote": "Thank you for being the best part of the best year of my life",
  "ichigoIchie": {
    "eyebrow": "One Time · One Meeting",
    "headline": "Infinite possibilities, yet we met.",
    "kanji": "一期一会",
    "hiragana": "",
    "romaji": "ichigo ichie",
    "meaning": "Cleeearly, I'm dying to kiss you right now, so that's the first thing I'm doing when we see each other again.",
    "signOff": "Here's to the first of many Christmases together. ",
    "backgroundImageSrc": "/media/photos/cover.jpg"
  },
  "slideAudioStart": {
    "heart-care": 45,
    "favorite-photo": 50,
    "next-chapter": 45,
    "science-north": 30,
    "almost-kissed": 30,
    "december": 55,
    "week-4": 96,
    "wildwood": 46,
    "week-3": 45,
    "duo": 57,
    "week-2": 7,
    "week-1": 55,
    "chihiro": 125,
    "vision": 20,
    "partners-in-crime": 15,
    "new-friends": 22
  }
};
