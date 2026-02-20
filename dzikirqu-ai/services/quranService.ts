import { Surah, SurahDetail, TafsirResponse, ChapterInfo, TafsirContent } from '../types';

const BASE_URL = 'https://api.alquran.cloud/v1';
const QURAN_COM_API = 'https://api.quran.com/api/v4';

export const getAllSurahs = async (): Promise<Surah[]> => {
  try {
    const response = await fetch(`${BASE_URL}/surah`);
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Failed to fetch surahs:', error);
    return [];
  }
};

export const getSurahDetail = async (surahNumber: number): Promise<SurahDetail | null> => {
  try {
    // Fetch Arabic text in Uthmani script (Madani style)
    const response = await fetch(`${BASE_URL}/surah/${surahNumber}/quran-uthmani`);
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error(`Failed to fetch surah ${surahNumber}:`, error);
    return null;
  }
};

export const getSurahTranslation = async (surahNumber: number): Promise<any | null> => {
    try {
        // Using Saheeh International translation
        const response = await fetch(`${BASE_URL}/surah/${surahNumber}/en.sahih`);
        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error(`Failed to fetch translation for surah ${surahNumber}:`, error);
        return null;
    }
}

export const getAyahTafsir = async (surahNumber: number, ayahNumber: number): Promise<TafsirResponse | null> => {
  try {
    const fetchTafsir = async (id: number, authorName: string): Promise<TafsirContent | null> => {
        try {
            const response = await fetch(`${QURAN_COM_API}/tafsirs/${id}/by_ayah/${surahNumber}:${ayahNumber}`);
            if (!response.ok) return null;
            const data = await response.json();
            if (data.tafsir) {
                return {
                    author: authorName,
                    groupVerse: null,
                    content: data.tafsir.text
                };
            }
        } catch (e) {
            console.warn(`Failed to fetch ${authorName}`, e);
        }
        return null;
    };

    // 169: Ibn Kathir (English)
    // 171: Maarif Ul Quran (English)
    // 168: Tafsir Al-Jalalayn (English)
    const results = await Promise.all([
        fetchTafsir(169, "Ibn Kathir"),
        fetchTafsir(171, "Maarif Ul Quran"),
        fetchTafsir(168, "Al-Jalalayn")
    ]);

    const validTafsirs = results.filter((t): t is TafsirContent => t !== null);

    if (validTafsirs.length > 0) {
        return {
            surahName: "", // Filled by UI context
            surahNo: surahNumber,
            ayahNo: ayahNumber,
            tafsirs: validTafsirs
        };
    }
    return null;
  } catch (error) {
    console.error(`Failed to fetch Tafsir for ${surahNumber}:${ayahNumber}`, error);
    return null;
  }
};

export const getSurahTafsir = async (surahNumber: number): Promise<ChapterInfo | null> => {
  try {
    // Fetch Chapter Info (Context/Intro) from Quran.com
    // This is more reliable for "Surah Tafsir" than fetching all ayah tafsirs individually
    const response = await fetch(`${QURAN_COM_API}/chapters/${surahNumber}/info?language=en`);
    
    if (!response.ok) {
        console.warn(`Failed to fetch surah info for ${surahNumber}`);
        return null;
    }

    const data = await response.json();
    
    if (data.chapter_info) {
        return data.chapter_info;
    }
    
    return null;
  } catch (error) {
    console.error(`Failed to fetch surah info ${surahNumber}:`, error);
    return null;
  }
};