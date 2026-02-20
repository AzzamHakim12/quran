import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { ChatInterface } from './components/ChatInterface';
import { HijriCalendar } from './components/HijriCalendar';
import { getAllSurahs, getSurahDetail, getSurahTranslation, getAyahTafsir, getSurahTafsir } from './services/quranService';
import { getUserLocation, calculatePrayerTimes, getGregorianDate, getHijriDate, PrayerTimeDisplay, GeoLocation } from './services/prayerService';
import { Surah, SurahDetail, Tab, Bookmark as BookmarkType, TafsirResponse, ChapterInfo, Ayah } from './types';
import { Search, ArrowLeft, Loader2, Book, Sparkles, Bookmark, Trash2, Info, X, BookOpenText, AlertTriangle, MapPin, Clock, Calendar } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [translation, setTranslation] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [targetAyah, setTargetAyah] = useState<number | null>(null);
  const [jumpAyahInput, setJumpAyahInput] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [expandedAyahInfo, setExpandedAyahInfo] = useState<Set<number>>(new Set());
  
  // Prayer Times State
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimeDisplay[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTimeDisplay | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Tafsir State (Ayah)
  const [tafsirData, setTafsirData] = useState<TafsirResponse | null>(null);
  const [isTafsirModalOpen, setIsTafsirModalOpen] = useState(false);
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [selectedTafsirIndex, setSelectedTafsirIndex] = useState(0);
  const tafsirContentRef = useRef<HTMLDivElement>(null);

  // Tafsir State (Surah)
  const [surahTafsirData, setSurahTafsirData] = useState<ChapterInfo | null>(null);
  const [isSurahTafsirModalOpen, setIsSurahTafsirModalOpen] = useState(false);
  const [surahTafsirLoading, setSurahTafsirLoading] = useState(false);

  // Font Size State
  const [arabicFontSize, setArabicFontSize] = useState(36);
  const [translationFontSize, setTranslationFontSize] = useState(16);
  const [showFontSettings, setShowFontSettings] = useState(false);

  // Clipboard State
  const [copiedAyah, setCopiedAyah] = useState<string | null>(null);

  useEffect(() => {
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
    } else {
        setIsDarkMode(false);
        document.documentElement.classList.remove('dark');
    }

    // Load font settings
    const savedArabicSize = localStorage.getItem('quran-arabic-size');
    const savedTransSize = localStorage.getItem('quran-trans-size');
    if (savedArabicSize) setArabicFontSize(parseInt(savedArabicSize));
    if (savedTransSize) setTranslationFontSize(parseInt(savedTransSize));

    const fetchSurahs = async () => {
      setLoading(true);
      const data = await getAllSurahs();
      setSurahs(data || []);
      setLoading(false);
    };
    fetchSurahs();

    // Load bookmarks
    const savedBookmarks = localStorage.getItem('quran-bookmarks');
    if (savedBookmarks) {
      try {
        setBookmarks(JSON.parse(savedBookmarks));
      } catch (e) {
        console.error("Failed to parse bookmarks", e);
      }
    }

    // Get Location and Calculate Prayer Times
    const initPrayerTimes = async () => {
      try {
        const loc = await getUserLocation();
        setLocation(loc);
        const times = calculatePrayerTimes(loc);
        setPrayerTimes(times);
        setNextPrayer(times.find(t => t.isNext) || null);
      } catch (err) {
        console.error("Location error", err);
        setLocationError("Enable location for prayer times");
        // Default calculation with fallback location if needed, or just leave empty
      }
    };
    initPrayerTimes();

    // Timer for current time
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);

  }, []);

  // Scroll Tafsir content to top when author changes
  useEffect(() => {
      if (tafsirContentRef.current) {
          tafsirContentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
  }, [selectedTafsirIndex]);

  const toggleTheme = () => {
      if (isDarkMode) {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('theme', 'light');
          setIsDarkMode(false);
      } else {
          document.documentElement.classList.add('dark');
          localStorage.setItem('theme', 'dark');
          setIsDarkMode(true);
      }
  };

  const handleArabicSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value);
    setArabicFontSize(newSize);
    localStorage.setItem('quran-arabic-size', newSize.toString());
  };

  const handleTransSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value);
    setTranslationFontSize(newSize);
    localStorage.setItem('quran-trans-size', newSize.toString());
  };

  const resetFontSettings = () => {
    setArabicFontSize(36);
    setTranslationFontSize(16);
    localStorage.setItem('quran-arabic-size', '36');
    localStorage.setItem('quran-trans-size', '16');
  };

  const toggleAyahInfo = (ayahNum: number) => {
    const newSet = new Set(expandedAyahInfo);
    if (newSet.has(ayahNum)) {
        newSet.delete(ayahNum);
    } else {
        newSet.add(ayahNum);
    }
    setExpandedAyahInfo(newSet);
  };

  const handleOpenTafsir = async (surahNumber: number, ayahNumber: number) => {
    setTafsirLoading(true);
    setIsTafsirModalOpen(true);
    setTafsirData({
        surahName: selectedSurah?.englishName || '',
        surahNo: surahNumber,
        ayahNo: ayahNumber,
        tafsirs: []
    });
    setSelectedTafsirIndex(0);

    const data = await getAyahTafsir(surahNumber, ayahNumber);
    if (data) {
        setTafsirData(prev => prev ? { ...prev, tafsirs: data.tafsirs } : data);
    }
    setTafsirLoading(false);
  };

  const handleCloseTafsir = () => {
    setIsTafsirModalOpen(false);
    setTafsirData(null);
  };

  const handleOpenSurahTafsir = async () => {
    if (!selectedSurah) return;
    setSurahTafsirLoading(true);
    setIsSurahTafsirModalOpen(true);
    setSurahTafsirData(null);
    
    const data = await getSurahTafsir(selectedSurah.number);
    setSurahTafsirData(data);
    setSurahTafsirLoading(false);
  };

  const handleCopyAyah = (text: string, id: string) => {
      navigator.clipboard.writeText(text).then(() => {
          setCopiedAyah(id);
          setTimeout(() => setCopiedAyah(null), 2000);
      }).catch(err => {
          console.error('Failed to copy text: ', err);
      });
  };

  // Helper to render content which might be HTML from the new API
  const renderTafsirContent = (content: string) => {
      if (!content) return null;
      
      const hasHtml = /<[a-z][\s\S]*>/i.test(content);
      
      if (hasHtml) {
          return (
            <div 
                className="tafsir-html-content prose dark:prose-invert prose-emerald max-w-none text-slate-700 dark:text-slate-300 leading-relaxed font-sans"
                dangerouslySetInnerHTML={{ __html: content }}
            />
          );
      }
      
      return content.split(/\r?\n/).map((line, i) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('## ')) {
              return <h3 key={i} className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-6 mb-3">{trimmed.replace(/^##\s+/, '')}</h3>;
          }
          if (trimmed.startsWith('### ')) {
              return <h4 key={i} className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-5 mb-2">{trimmed.replace(/^###\s+/, '')}</h4>;
          }
          if (trimmed === '') return <div key={i} className="h-4" />;
          return <p key={i} className="mb-2 leading-relaxed text-slate-700 dark:text-slate-300">{line}</p>;
      });
  };

  useEffect(() => {
    if (activeTab === Tab.QURAN && selectedSurah && targetAyah) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`ayah-${targetAyah}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const highlightClasses = ['bg-emerald-50', 'dark:bg-emerald-900/20', 'ring-2', 'ring-inset', 'ring-emerald-500'];
          element.classList.add('transition-all', 'duration-500');
          element.classList.add(...highlightClasses);
          setTimeout(() => {
             element.classList.remove('duration-500');
             element.classList.add('duration-[2000ms]');
             element.classList.remove(...highlightClasses);
             setTimeout(() => {
                 element.classList.remove('duration-[2000ms]');
             }, 2000);
          }, 2000);
        }
        setTargetAyah(null);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeTab, selectedSurah, targetAyah]);

  const saveBookmarks = (newBookmarks: BookmarkType[]) => {
    setBookmarks(newBookmarks);
    localStorage.setItem('quran-bookmarks', JSON.stringify(newBookmarks));
  };

  const deleteBookmark = (e: React.MouseEvent, bookmark: BookmarkType) => {
     e.stopPropagation();
     saveBookmarks(bookmarks.filter(b => b !== bookmark));
  };

  const handleSurahClick = async (surahNumber: number, ayahNumber?: number) => {
    setLoading(true);
    if (ayahNumber) setTargetAyah(ayahNumber);
    
    if (selectedSurah?.number === surahNumber && translation) {
       setActiveTab(Tab.QURAN);
       setLoading(false);
       setJumpAyahInput('');
       return;
    }

    const [detail, trans] = await Promise.all([
      getSurahDetail(surahNumber),
      getSurahTranslation(surahNumber)
    ]);
    
    if (detail && trans) {
      setSelectedSurah(detail);
      setTranslation(trans);
      setActiveTab(Tab.QURAN); 
      setJumpAyahInput('');
      setExpandedAyahInfo(new Set());
      setShowFontSettings(false);
      window.scrollTo(0,0);
    }
    setLoading(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case Tab.HOME:
        return (
          <div className="space-y-8 animate-fade-in pb-20">
            {/* Header / Date Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 px-2">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-lg">{getGregorianDate(new Date())}</p>
                </div>
                <div className="flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <Calendar className="text-emerald-500" size={24} />
                    <div className="text-right">
                        <p className="text-emerald-700 dark:text-emerald-400 font-bold text-lg font-serif leading-none truncate max-w-[200px]">{getHijriDate(new Date())}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Hijri Calendar</p>
                    </div>
                </div>
            </div>

            {/* Prayer Times Card */}
            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-8">
                     <h3 className="font-bold text-2xl text-slate-800 dark:text-slate-100 flex items-center gap-3">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                          <Clock size={24} />
                        </div>
                        Prayer Times
                     </h3>
                     
                     <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-full border border-slate-100 dark:border-slate-700">
                        <MapPin size={14} />
                        {locationError ? 'Location Disabled' : 'My Location'}
                     </div>
                </div>

                {locationError ? (
                    <div className="text-center py-8 flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                           <MapPin size={24} className="text-slate-400" />
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 mb-4 max-w-xs">Enable location access to calculate accurate prayer times for your area.</p>
                        <button 
                            onClick={() => window.location.reload()} 
                            className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 dark:shadow-none"
                        >
                            Enable Location
                        </button>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        {/* Next Prayer Highlight */}
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-3xl p-6 border border-emerald-100 dark:border-emerald-800/50 flex flex-col items-center justify-center text-center space-y-2 h-full min-h-[180px]">
                            {nextPrayer ? (
                                <>
                                    <span className="text-xs font-bold tracking-widest text-emerald-600 dark:text-emerald-400 uppercase mb-2">Next Prayer</span>
                                    <h2 className="text-4xl font-bold text-slate-800 dark:text-slate-100">{nextPrayer.name}</h2>
                                    <p className="text-2xl font-medium text-slate-600 dark:text-slate-300">{nextPrayer.time}</p>
                                </>
                            ) : (
                                <>
                                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Isha</h2>
                                    <p className="text-slate-500">Passed</p>
                                </>
                            )}
                        </div>

                        {/* Prayer List */}
                        <div className="space-y-4">
                            {prayerTimes.map((prayer) => (
                                <div 
                                    key={prayer.name} 
                                    className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                                        prayer.isNext 
                                            ? 'bg-emerald-600 text-white shadow-lg scale-105 font-bold' 
                                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    <span className="flex items-center gap-3">
                                        <span className={`w-2 h-2 rounded-full ${prayer.isNext ? 'bg-white' : 'bg-emerald-200 dark:bg-emerald-800'}`}></span>
                                        {prayer.name}
                                    </span>
                                    <span>{prayer.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-700 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Calculation based on Umm Al-Qura (Makkah)</p>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-800 dark:from-emerald-800 dark:to-teal-900 rounded-[2.5rem] p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 transition-all duration-300 ring-4 ring-emerald-50 dark:ring-slate-800">
              <div className="absolute top-0 right-0 opacity-10 transform scale-150 translate-x-10 -translate-y-10">
                 <svg width="400" height="400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/></svg>
              </div>
              
              <div className="relative z-10 max-w-2xl text-center md:text-left">
                 <span className="inline-block px-4 py-1.5 bg-white/10 rounded-full text-xs font-semibold mb-6 backdrop-blur-md border border-white/20 uppercase tracking-wider">Verse of the Day</span>
                 <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif leading-tight mb-8">"Verily, in the remembrance of Allah do hearts find rest."</h1>
                 <p className="text-emerald-100 font-medium text-lg flex items-center justify-center md:justify-start gap-3">
                    <Book className="text-emerald-300" size={24} />
                    Surah Ar-Ra'd (13:28)
                 </p>
              </div>
              
              <div className="relative z-10 flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                 <button onClick={() => setActiveTab(Tab.QURAN)} className="bg-white text-emerald-800 px-8 py-4 rounded-2xl font-bold hover:bg-emerald-50 transition-all shadow-lg flex items-center justify-center gap-3 hover:scale-105 active:scale-95 duration-200">
                    <BookOpenText size={22} />
                    Start Reading
                 </button>
                 <button onClick={() => setActiveTab(Tab.AI)} className="bg-emerald-900/30 text-white border border-white/20 px-8 py-4 rounded-2xl font-bold hover:bg-emerald-900/50 backdrop-blur-sm transition-all flex items-center justify-center gap-3 hover:scale-105 active:scale-95 duration-200">
                    <Sparkles size={22} />
                    Ask Assistant
                 </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
               {/* Bookmarks Card */}
               <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-300">
                   <div className="flex items-center justify-between mb-6">
                       <h3 className="font-bold text-2xl text-slate-800 dark:text-slate-100 flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                            <Bookmark size={24} />
                          </div>
                          Saved Verses
                       </h3>
                       {bookmarks.length > 0 && (
                           <span className="text-xs font-bold text-white bg-emerald-500 px-3 py-1 rounded-full">{bookmarks.length}</span>
                       )}
                   </div>
                   
                   {bookmarks.length === 0 ? (
                       <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-3">
                           <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-sm">
                                <Book size={24} className="text-slate-300 dark:text-slate-600" />
                           </div>
                           <p className="font-medium text-slate-500 dark:text-slate-400">Your bookmarks will appear here</p>
                       </div>
                   ) : (
                       <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                           {bookmarks.sort((a,b) => b.timestamp - a.timestamp).map((bookmark) => (
                               <div 
                                    key={`${bookmark.surahNumber}-${bookmark.ayahNumber}`}
                                    onClick={() => handleSurahClick(bookmark.surahNumber, bookmark.ayahNumber)}
                                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-emerald-200 dark:hover:border-slate-600 transition-all cursor-pointer group"
                               >
                                   <div className="flex items-center gap-4">
                                       <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center text-sm shadow-sm">
                                           {bookmark.surahNumber}
                                       </div>
                                       <div>
                                           <p className="font-bold text-slate-800 dark:text-slate-100 text-lg group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">{bookmark.surahName}</p>
                                           <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Ayah {bookmark.ayahNumber}</p>
                                       </div>
                                   </div>
                                   <button 
                                        onClick={(e) => deleteBookmark(e, bookmark)}
                                        className="p-2 text-slate-300 dark:text-slate-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-full transition-colors"
                                        title="Remove Bookmark"
                                    >
                                       <Trash2 size={18} />
                                   </button>
                               </div>
                           ))}
                       </div>
                   )}
               </div>

               {/* Adhkar Card */}
               <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-300">
                  <h3 className="font-bold text-2xl text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-3">
                     <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                        <Sparkles size={24} />
                     </div>
                     Daily Adhkar
                  </h3>
                  <div className="space-y-4">
                     <div className="flex items-start gap-4 p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-colors border border-slate-100 dark:border-slate-700">
                        <div className="bg-emerald-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-sm shadow-emerald-200 dark:shadow-none">33x</div>
                        <div className="flex-1">
                           <p className="font-arabic text-2xl mb-2 text-right sm:text-left text-slate-800 dark:text-slate-200">سُبْحَانَ ٱللَّٰهِ</p>
                           <p className="font-bold text-slate-800 dark:text-slate-100 text-lg">SubhanAllah</p>
                           <p className="text-sm text-slate-500 dark:text-slate-400">Glory be to Allah</p>
                        </div>
                     </div>
                     <div className="flex items-start gap-4 p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-colors border border-slate-100 dark:border-slate-700">
                        <div className="bg-emerald-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-sm shadow-emerald-200 dark:shadow-none">33x</div>
                        <div className="flex-1">
                           <p className="font-arabic text-2xl mb-2 text-right sm:text-left text-slate-800 dark:text-slate-200">ٱلْحَمْدُ لِلَّٰهِ</p>
                           <p className="font-bold text-slate-800 dark:text-slate-100 text-lg">Alhamdulillah</p>
                           <p className="text-sm text-slate-500 dark:text-slate-400">Praise be to Allah</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        );

      case Tab.CALENDAR:
        return <HijriCalendar />;

      case Tab.AI:
        return (
           <div className="h-[calc(100vh-8rem)] pt-2 animate-fade-in">
              <ChatInterface />
           </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-200 dark:selection:bg-emerald-900 selection:text-emerald-900 dark:selection:text-emerald-100 transition-colors duration-200">
      <Navbar 
          currentTab={activeTab} 
          onTabChange={(t) => {
            setActiveTab(t);
          }}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {loading && selectedSurah && activeTab === Tab.QURAN && !targetAyah ? (
             <div className="h-[50vh] flex items-center justify-center flex-col gap-4">
                <Loader2 className="animate-spin text-emerald-600 dark:text-emerald-400" size={48} />
                <p className="text-slate-500 dark:text-slate-400 text-lg font-medium animate-pulse">Opening Surah {selectedSurah.englishName}...</p>
             </div>
          ) : (
             renderContent()
          )}
      </main>

      {/* Ayah Tafsir Modal */}
      {isTafsirModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
              <div 
                  className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity animate-in fade-in" 
                  onClick={handleCloseTafsir}
              />
              <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-700">
                  <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800 shrink-0">
                      <div>
                          <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                              <BookOpenText size={24} className="text-emerald-600 shrink-0" />
                              Ayah Interpretation
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[200px] sm:max-w-md">
                             {tafsirData?.surahName} : Ayah {tafsirData?.ayahNo}
                          </p>
                      </div>
                      <button 
                          onClick={handleCloseTafsir}
                          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                          <X size={24} />
                      </button>
                  </div>

                  <div 
                      ref={tafsirContentRef}
                      className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar bg-white dark:bg-slate-800 relative scroll-smooth"
                  >
                      {tafsirLoading ? (
                          <div className="flex flex-col items-center justify-center h-48 gap-3">
                              <Loader2 className="animate-spin text-emerald-500" size={32} />
                              <p className="text-slate-400 dark:text-slate-500">Retrieving insights...</p>
                          </div>
                      ) : tafsirData && tafsirData.tafsirs && tafsirData.tafsirs.length > 0 ? (
                          <div className="space-y-6">
                              {tafsirData.tafsirs.length > 1 && (
                                  <div className="flex flex-wrap gap-2 mb-2 p-1 bg-slate-100 dark:bg-slate-700/50 rounded-xl w-fit">
                                      {tafsirData.tafsirs.map((t, idx) => (
                                          <button
                                              key={idx}
                                              onClick={() => setSelectedTafsirIndex(idx)}
                                              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                                  selectedTafsirIndex === idx 
                                                      ? 'bg-white dark:bg-slate-600 text-emerald-600 dark:text-emerald-400 shadow-sm' 
                                                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                              }`}
                                          >
                                              {t.author}
                                          </button>
                                      ))}
                                  </div>
                              )}

                              <div className="prose dark:prose-invert max-w-none prose-emerald">
                                  {tafsirData.tafsirs[selectedTafsirIndex]?.groupVerse ? (
                                     null
                                  ) : (
                                    <div className="mb-4 pb-2 border-b border-slate-100 dark:border-slate-700/50">
                                      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                          Explanation
                                      </h4>
                                    </div>
                                  )}
                                  
                                  {renderTafsirContent(tafsirData.tafsirs[selectedTafsirIndex]?.content || "")}
                              </div>
                              
                              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700">
                                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/50 rounded-xl p-4 flex gap-3">
                                      <AlertTriangle className="text-amber-500 shrink-0" size={20} />
                                      <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                                          <strong>Note:</strong> Please do not rely solely on personal interpretation. It is recommended to consult a local Imam or Scholar for further understanding.
                                      </p>
                                  </div>
                              </div>
                          </div>
                      ) : (
                          <div className="flex flex-col items-center justify-center h-48 text-center px-6">
                              <BookOpenText size={48} className="text-slate-200 dark:text-slate-700 mb-4" />
                              <p className="text-slate-600 dark:text-slate-300 font-medium mb-1">No interpretation available</p>
                              <p className="text-sm text-slate-400">Please try a different verse or check your connection.</p>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Surah Info Modal */}
      {isSurahTafsirModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
           <div 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity animate-in fade-in" 
              onClick={() => setIsSurahTafsirModalOpen(false)}
           />
           <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-700">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800 shrink-0">
                  <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                          <Info size={24} className="text-emerald-600" />
                          Surah Context & Info
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          Overview of {selectedSurah?.englishName}
                      </p>
                  </div>
                  <button 
                      onClick={() => setIsSurahTafsirModalOpen(false)}
                      className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                      <X size={24} />
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar bg-white dark:bg-slate-800">
                  {surahTafsirLoading ? (
                      <div className="flex flex-col items-center justify-center h-48 gap-3">
                          <Loader2 className="animate-spin text-emerald-500" size={32} />
                          <p className="text-slate-400 dark:text-slate-500">Loading information...</p>
                      </div>
                  ) : surahTafsirData ? (
                      <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 prose-emerald">
                          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 mb-6 flex items-center justify-between">
                              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">Source</span>
                              <span className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-100 dark:border-slate-700">{surahTafsirData.source}</span>
                          </div>
                          {renderTafsirContent(surahTafsirData.text)}
                      </div>
                  ) : (
                      <div className="text-center py-12 text-slate-500 flex flex-col items-center">
                          <Info size={48} className="text-slate-200 dark:text-slate-700 mb-4" />
                          <p>No information available for this Surah.</p>
                      </div>
                  )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;