import React from 'react';
import { Home, BookOpen, Sparkles, Moon, Sun, Calendar } from 'lucide-react';
import { Tab } from '../types';

interface NavbarProps {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onTabChange, isDarkMode, toggleTheme }) => {
  const navItems = [
    { id: Tab.HOME, icon: Home, label: 'Home' },
    { id: Tab.QURAN, icon: BookOpen, label: 'Quran' },
    { id: Tab.CALENDAR, icon: Calendar, label: 'Calendar' },
    { id: Tab.AI, icon: Sparkles, label: 'Ask AI' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => onTabChange(Tab.HOME)}
          >
             <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md group-hover:bg-emerald-700 transition-colors">
                <Moon size={20} fill="currentColor" />
             </div>
             <div>
                <span className="font-bold text-xl text-slate-800 dark:text-slate-100 tracking-tight block leading-none">DzikirQu</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">AI Assistant</span>
             </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Nav Links */}
            <div className="flex space-x-1 sm:space-x-2">
               {navItems.map((item) => {
                   const Icon = item.icon;
                   const isActive = currentTab === item.id;
                   return (
                       <button
                           key={item.id}
                           onClick={() => onTabChange(item.id)}
                           className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                               isActive 
                               ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800' 
                               : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400'
                           }`}
                       >
                           <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                           <span className="hidden sm:inline">{item.label}</span>
                       </button>
                   );
               })}
            </div>

            {/* Dark Mode Toggle */}
            <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle Dark Mode"
            >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};