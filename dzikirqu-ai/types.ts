
// Quran Types
export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | any;
}

export interface SurahDetail extends Surah {
  ayahs: Ayah[];
}

export interface ChapterInfo {
  text: string;
  source: string;
  short_text?: string;
}

// Tafsir Types
export interface TafsirContent {
  author: string;
  groupVerse: string | null;
  content: string;
}

export interface TafsirResponse {
  surahName: string;
  surahNo: number;
  ayahNo: number;
  tafsirs: TafsirContent[];
}

// Chat Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
}

// Tasbih Types
export interface DhikrItem {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  target: number;
  count: number;
}

export interface Bookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  timestamp: number;
}

export enum Tab {
  HOME = 'HOME',
  QURAN = 'QURAN',
  CALENDAR = 'CALENDAR',
  AI = 'AI',
}