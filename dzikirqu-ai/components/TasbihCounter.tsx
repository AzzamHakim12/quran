import React, { useState, useEffect } from 'react';
import { RotateCcw, Volume2, VolumeX, CheckCircle } from 'lucide-react';
import { DhikrItem } from '../types';

const PRESET_DHIKRS: DhikrItem[] = [
  { id: '1', arabic: 'سُبْحَانَ ٱللَّٰهِ', transliteration: 'SubhanAllah', translation: 'Glory be to Allah', target: 33, count: 0 },
  { id: '2', arabic: 'ٱلْحَمْدُ لِلَّٰهِ', transliteration: 'Alhamdulillah', translation: 'Praise be to Allah', target: 33, count: 0 },
  { id: '3', arabic: 'ٱللَّٰهُ أَكْبَرُ', transliteration: 'Allahu Akbar', translation: 'Allah is the Greatest', target: 33, count: 0 },
  { id: '4', arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ', transliteration: 'La ilaha illallah', translation: 'There is no god but Allah', target: 100, count: 0 },
  { id: '5', arabic: 'أَسْتَغْفِرُ ٱللَّٰهَ', transliteration: 'Astaghfirullah', translation: 'I seek forgiveness from Allah', target: 100, count: 0 },
];

export const TasbihCounter: React.FC = () => {
  const [selectedDhikr, setSelectedDhikr] = useState<DhikrItem>(PRESET_DHIKRS[0]);
  const [count, setCount] = useState(0);
  const [isVibrationEnabled, setIsVibrationEnabled] = useState(true);

  // Load state from local storage on mount
  useEffect(() => {
    const savedCount = localStorage.getItem(`tasbih-count-${selectedDhikr.id}`);
    if (savedCount) {
      setCount(parseInt(savedCount, 10));
    } else {
      setCount(0);
    }
  }, [selectedDhikr.id]);

  // Save state
  useEffect(() => {
    localStorage.setItem(`tasbih-count-${selectedDhikr.id}`, count.toString());
  }, [count, selectedDhikr.id]);

  const handleIncrement = () => {
    const newCount = count + 1;
    setCount(newCount);
    
    if (isVibrationEnabled && navigator.vibrate) {
      if (newCount % selectedDhikr.target === 0) {
        navigator.vibrate([100, 50, 100]); // Distinct vibration for target
      } else {
        navigator.vibrate(20); // Light tap
      }
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset counter?')) {
      setCount(0);
      if (isVibrationEnabled && navigator.vibrate) navigator.vibrate(50);
    }
  };

  const progress = Math.min((count / selectedDhikr.target) * 100, 100);
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Header / Selector */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Digital Tasbih</h2>
        <div className="flex overflow-x-auto pb-4 gap-3 hide-scrollbar">
          {PRESET_DHIKRS.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedDhikr(item)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                selectedDhikr.id === item.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50'
              }`}
            >
              {item.transliteration}
            </button>
          ))}
        </div>
      </div>

      {/* Main Counter Display */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="relative group cursor-pointer" onClick={handleIncrement}>
          {/* Progress Circle SVG */}
          <svg className="transform -rotate-90 w-72 h-72 drop-shadow-xl transition-transform active:scale-95 duration-200">
            <circle
              cx="144"
              cy="144"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="white"
              className="text-slate-100"
            />
            <circle
              cx="144"
              cy="144"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`text-emerald-500 transition-all duration-300 ease-out ${count >= selectedDhikr.target ? 'text-gold-500' : ''}`}
              strokeLinecap="round"
            />
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center select-none pointer-events-none">
            <span className="text-6xl font-bold text-slate-800 tabular-nums">
              {count}
            </span>
            <span className="text-sm text-slate-400 mt-2 font-medium uppercase tracking-wider">
              / {selectedDhikr.target}
            </span>
          </div>
        </div>

        {/* Text Display */}
        <div className="mt-10 text-center space-y-3 px-6">
          <p className="text-4xl font-arabic text-slate-800 leading-relaxed drop-shadow-sm">
            {selectedDhikr.arabic}
          </p>
          <p className="text-emerald-600 font-medium text-lg">
            {selectedDhikr.transliteration}
          </p>
          <p className="text-slate-500 text-sm">
            {selectedDhikr.translation}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between px-8 py-4 bg-white rounded-3xl shadow-sm border border-slate-100">
        <button
          onClick={() => setIsVibrationEnabled(!isVibrationEnabled)}
          className={`p-3 rounded-full transition-colors ${
            isVibrationEnabled ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-50'
          }`}
        >
          {isVibrationEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>

        <button
          onClick={handleReset}
          className="p-3 rounded-full text-rose-500 bg-rose-50 hover:bg-rose-100 transition-colors"
        >
          <RotateCcw size={24} />
        </button>
      </div>
    </div>
  );
};
