import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { getHijriDate, getGregorianDate } from '../services/prayerService';

export const HijriCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleResetToToday = () => {
    setCurrentDate(new Date());
  };

  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const days = [];
    const today = new Date();

    // Empty cells for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="min-h-[80px] sm:min-h-[100px] bg-slate-50/30 dark:bg-slate-900/10 rounded-xl border border-transparent"></div>
      );
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
      
      // Get Hijri Info
      let hijriString = "";
      let hijriDay = "";
      let hijriMonth = "";
      
      try {
        hijriString = getHijriDate(date);
        // Attempt to parse "Month Day, Year" or similar formats
        // This is a simple heuristic, assuming the first part is the Month Day
        const parts = hijriString.split(',');
        if (parts.length > 0) {
            const dayMonthParts = parts[0].trim().split(' ');
            // Usually [Month, Day] or [Day, Month]
            // We just display the whole first part for safety
            hijriMonth = parts[0].trim();
        }
      } catch (e) {
          hijriMonth = "Unavailable";
      }

      days.push(
        <div 
          key={day} 
          className={`min-h-[80px] sm:min-h-[100px] p-2 sm:p-3 rounded-2xl border flex flex-col justify-between transition-all duration-200 group relative overflow-hidden ${
            isToday 
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 dark:shadow-none border-emerald-600' 
              : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-md'
          }`}
        >
          {isToday && <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-bl-full -mr-4 -mt-4"></div>}
          
          <div className="flex justify-between items-start z-10">
             <span className={`text-xl sm:text-2xl font-bold tracking-tight ${isToday ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
               {day}
             </span>
             <span className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? 'text-emerald-100' : 'text-slate-400'}`}>
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
             </span>
          </div>
          
          <div className="z-10">
             <div className={`h-px w-full my-2 ${isToday ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}></div>
             <span className={`text-xs sm:text-sm font-medium font-serif leading-tight block truncate ${isToday ? 'text-emerald-50' : 'text-emerald-700 dark:text-emerald-400'}`}>
               {hijriMonth}
             </span>
          </div>
        </div>
      );
    }

    return days;
  };

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="animate-fade-in space-y-6 pb-20">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3">
                Calendar
            </h2>
            <p className="text-slate-500 dark:text-slate-400">Gregorian & Hijri (Umm al-Qura)</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm">
            <MapPin size={14} />
            <span>Makkah Calculation</span>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm">
        
        {/* Calendar Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
           <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              <button 
                onClick={handlePrevMonth}
                className="p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors text-slate-600 dark:text-slate-300"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="px-4 text-center min-w-[160px]">
                  <span className="block font-bold text-lg text-slate-800 dark:text-slate-100">
                    {monthNames[currentDate.getMonth()]}
                  </span>
                  <span className="block text-xs font-medium text-slate-400 uppercase tracking-widest">
                    {currentDate.getFullYear()}
                  </span>
              </div>
              <button 
                onClick={handleNextMonth}
                className="p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors text-slate-600 dark:text-slate-300"
              >
                <ChevronRight size={20} />
              </button>
           </div>

           <button 
             onClick={handleResetToToday}
             className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold text-sm rounded-xl hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors"
           >
             Go to Today
           </button>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 mb-4 text-center">
           {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
             <div key={d} className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest py-2">
               {d}
             </div>
           ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
           {renderCalendarDays()}
        </div>

      </div>
    </div>
  );
};