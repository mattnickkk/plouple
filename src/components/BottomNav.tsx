import React from 'react';
import type { ViewTab } from '../types';
import { 
  Home, 
  CalendarDays, 
  BarChart3, 
  Settings, 
  Plus 
} from 'lucide-react';

interface BottomNavProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  onOpenNewActivity: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenNewActivity,
}) => {
  const tabs = [
    { id: 'home' as ViewTab, label: 'Home', icon: Home },
    { id: 'calendar' as ViewTab, label: 'Calendario', icon: CalendarDays },
    { id: 'stats' as ViewTab, label: 'Statistiche', icon: BarChart3 },
    { id: 'settings' as ViewTab, label: 'Impostazioni', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-slate-200/80 dark:border-slate-800/80 transition-colors pb-safe">
      <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between relative">
        {tabs.slice(0, 2).map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
                isActive
                  ? 'text-purple-600 dark:text-purple-400 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-purple-600 dark:bg-purple-400 mt-0.5" />
              )}
            </button>
          );
        })}

        {/* Bottone centrale "+" in rilievo */}
        <div className="flex-1 flex justify-center -mt-6">
          <button
            onClick={onOpenNewActivity}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-blue-600 via-purple-600 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/30 hover:scale-105 active:scale-95 transition-transform ring-4 ring-white dark:ring-slate-900 focus:outline-none"
            title="Aggiungi nuovo impegno"
            aria-label="Aggiungi impegno"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        {tabs.slice(2, 4).map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
                isActive
                  ? 'text-purple-600 dark:text-purple-400 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-purple-600 dark:bg-purple-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
