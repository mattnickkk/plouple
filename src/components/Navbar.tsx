import React, { useState, useEffect } from 'react';
import type { Assignee, CoupleSettings } from '../types';
import { ASSIGNEE_CONFIG } from '../utils/constants';
import { 
  Heart, 
  Moon, 
  Sun, 
  Search, 
  Wifi,
  CloudCheck,
  RefreshCw
} from 'lucide-react';
import { firebaseService } from '../services/firebaseService';
import type { SyncStatus } from '../services/firebaseService';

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
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => firebaseService.getSyncStatus());

  useEffect(() => {
    const unsub = firebaseService.onStatusChange((status) => {
      setSyncStatus(status);
    });
    return () => unsub();
  }, []);

  const toggleDarkMode = () => {
    onUpdateSettings({ ...settings, isDarkMode: !settings.isDarkMode });
  };

  const switchUser = (user: Assignee) => {
    onUpdateSettings({ ...settings, currentUser: user });
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-slate-200/80 dark:border-slate-800/80 transition-colors pt-safe">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-tr from-blue-600 via-purple-600 to-rose-500 flex items-center justify-center shadow-md shadow-purple-500/20 text-white font-black flex-shrink-0 select-none">
            <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-white text-white animate-pulse-subtle" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 bg-clip-text text-transparent truncate">
                Plouple
              </h1>
              <span className="hidden xs:inline-block text-[9px] uppercase font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                PWA
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
              <span className="truncate">{settings.partner1Name}</span>
              <span className="text-rose-500">❤</span>
              <span className="truncate">{settings.partner2Name}</span>
              {syncStatus === 'connected' && (
                <span 
                  className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold ml-0.5 flex-shrink-0"
                  title={`Sincronizzazione cloud attiva sul codice: ${settings.coupleCode || 'mattia-alessia-2026'}`}
                >
                  <CloudCheck className="w-3 h-3" /> <span className="hidden xs:inline">Sync Live</span>
                </span>
              )}
              {syncStatus === 'syncing' && (
                <span className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] text-blue-600 dark:text-blue-400 font-semibold ml-0.5 flex-shrink-0">
                  <RefreshCw className="w-2.5 h-2.5 animate-spin" /> <span className="hidden xs:inline">Sync...</span>
                </span>
              )}
              {(syncStatus === 'offline' || syncStatus === 'error') && (
                <span 
                  className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] text-slate-400 ml-0.5 flex-shrink-0"
                  title="Modalità offline / riconnessione"
                >
                  <Wifi className="w-2.5 h-2.5" /> <span className="hidden xs:inline">Locale</span>
                </span>
              )}
            </p>
          </div>
        </div>

        {/* User Switcher Pill & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Active User Switcher Desktop */}
          <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800/90 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs font-semibold">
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

          {/* Quick Active User Toggle for Mobile */}
          <button
            onClick={() => switchUser(settings.currentUser === 'mattia' ? 'alessia' : 'mattia')}
            className={`sm:hidden flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold shadow-xs border transition-all ${
              settings.currentUser === 'mattia'
                ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'
            }`}
            title="Tocca per cambiare utente"
          >
            <span 
              className="w-2 h-2 rounded-full flex-shrink-0" 
              style={{ backgroundColor: ASSIGNEE_CONFIG[settings.currentUser].accentColor }} 
            />
            <span>{settings.currentUser === 'mattia' ? settings.partner1Name : settings.partner2Name}</span>
          </button>

          {/* Search / Filter Button */}
          <button
            onClick={onOpenSearch}
            className={`p-1.5 sm:p-2 rounded-xl border transition-colors relative ${
              hasActiveFilters
                ? 'bg-purple-50 text-purple-600 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:bg-slate-50'
            }`}
            title="Cerca e filtra"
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
            className="p-1.5 sm:p-2 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
            title="Tema chiaro/scuro"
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
