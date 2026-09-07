import React, { useState, useEffect } from 'react';
import type { Assignee, CoupleSettings } from '../types';
import { ASSIGNEE_CONFIG } from '../utils/constants';
import { 
  Heart, 
  Moon, 
  Sun, 
  Search, 
  Wifi,
  CloudCheck
} from 'lucide-react';
import { firebaseService } from '../services/firebaseService';

interface NavbarProps {
  settings: CoupleSettings;
  onUpdateSettings: (settings: CoupleSettings) => void;
  onOpenSearch: () => void;
  hasActiveFilters: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  onUpdateSettings,
  onOpenSearch,
  hasActiveFilters
}) => {
  const [isCloudActive, setIsCloudActive] = useState(() => firebaseService.isConfigured());

  useEffect(() => {
    setIsCloudActive(firebaseService.isConfigured());
    const interval = setInterval(() => {
      setIsCloudActive(firebaseService.isConfigured());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !settings.isDarkMode;
    onUpdateSettings({ ...settings, isDarkMode: newMode });
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const switchUser = (user: Assignee) => {
    onUpdateSettings({ ...settings, currentUser: user });
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-slate-200/80 dark:border-slate-800/80 transition-colors pt-safe">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-purple-600 to-rose-500 flex items-center justify-center shadow-md shadow-purple-500/20 text-white font-black text-lg select-none">
            <Heart className="w-5 h-5 fill-white text-white animate-pulse-subtle" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 bg-clip-text text-transparent">
                Plouple
              </h1>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                PWA
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <span>{settings.partner1Name}</span>
              <span className="text-rose-500">❤</span>
              <span>{settings.partner2Name}</span>
              {isCloudActive ? (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 ml-1 font-semibold">
                  <CloudCheck className="w-3 h-3" /> Sync Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 ml-1">
                  <Wifi className="w-3 h-3" /> Locale
                </span>
              )}
            </p>
          </div>
        </div>

        {/* User Switcher Pill & Actions */}
        <div className="flex items-center gap-2">
          {/* Active User Switcher */}
          <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => switchUser('mattia')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                settings.currentUser === 'mattia'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-300"></span>
              {settings.partner1Name}
            </button>
            <button
              onClick={() => switchUser('alessia')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                settings.currentUser === 'alessia'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-rose-500'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-300"></span>
              {settings.partner2Name}
            </button>
          </div>

          {/* Quick Active User Avatar for Mobile */}
          <button
            onClick={() => switchUser(settings.currentUser === 'mattia' ? 'alessia' : 'mattia')}
            className={`sm:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold shadow-sm border transition-all ${
              settings.currentUser === 'mattia'
                ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'
            }`}
            title="Tocca per cambiare utente attivo"
          >
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: ASSIGNEE_CONFIG[settings.currentUser].accentColor }} />
            <span>{settings.currentUser === 'mattia' ? settings.partner1Name : settings.partner2Name}</span>
          </button>

          {/* Search / Filter Button */}
          <button
            onClick={onOpenSearch}
            className={`p-2 rounded-xl border transition-colors relative ${
              hasActiveFilters
                ? 'bg-purple-50 text-purple-600 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:bg-slate-50'
            }`}
            title="Cerca e filtra attività"
            aria-label="Cerca e filtra"
          >
            <Search className="w-4 h-4" />
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-purple-600 rounded-full ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
            title="Cambia tema chiaro/scuro"
            aria-label="Cambia tema"
          >
            {settings.isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
