import React, { useMemo } from 'react';
import type { Activity } from '../types';
import { CATEGORIES } from '../utils/constants';
import { 
  Trophy, 
  CheckCircle2, 
  Flame, 
  Heart, 
  TrendingUp, 
  PieChart 
} from 'lucide-react';
import { parseISO, isThisWeek, isThisMonth } from 'date-fns';

interface StatsViewProps {
  activities: Activity[];
}

export const StatsView: React.FC<StatsViewProps> = ({ activities }) => {
  const computedStats = useMemo(() => {
    const total = activities.length;
    const completed = activities.filter(a => a.status === 'completed').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Settimana corrente
    const thisWeekActs = activities.filter(a => {
      try {
        return isThisWeek(parseISO(a.date), { weekStartsOn: 1 });
      } catch {
        return false;
      }
    });
    const weekCompletedMattia = thisWeekActs.filter(a => a.assignee === 'mattia' && a.status === 'completed').length;
    const weekCompletedAlessia = thisWeekActs.filter(a => a.assignee === 'alessia' && a.status === 'completed').length;
    const weekCompletedBoth = thisWeekActs.filter(a => a.assignee === 'both' && a.status === 'completed').length;

    // Mese corrente
    const thisMonthActs = activities.filter(a => {
      try {
        return isThisMonth(parseISO(a.date));
      } catch {
        return false;
      }
    });
    const monthCompletedMattia = thisMonthActs.filter(a => a.assignee === 'mattia' && a.status === 'completed').length;
    const monthCompletedAlessia = thisMonthActs.filter(a => a.assignee === 'alessia' && a.status === 'completed').length;
    const monthCompletedBoth = thisMonthActs.filter(a => a.assignee === 'both' && a.status === 'completed').length;

    const categoryCount: Record<string, number> = {};
    activities.forEach(a => {
      categoryCount[a.category] = (categoryCount[a.category] || 0) + 1;
    });

    const sortedCategories = Object.entries(categoryCount).sort((a, b) => b[1] - a[1]);

    return {
      total,
      completed,
      rate,
      week: {
        total: thisWeekActs.length,
        completed: weekCompletedMattia + weekCompletedAlessia + weekCompletedBoth,
        mattia: weekCompletedMattia,
        alessia: weekCompletedAlessia,
        both: weekCompletedBoth,
      },
      month: {
        total: thisMonthActs.length,
        completed: monthCompletedMattia + monthCompletedAlessia + monthCompletedBoth,
        mattia: monthCompletedMattia,
        alessia: monthCompletedAlessia,
        both: monthCompletedBoth,
      },
      categories: sortedCategories,
    };
  }, [activities]);

  return (
    <div className="space-y-5">
      {/* Banner Sinergia di Coppia & Streak */}
      <div className="rounded-3xl p-6 bg-gradient-to-tr from-blue-600 via-purple-600 to-rose-500 text-white shadow-xl shadow-purple-500/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-15">
          <Heart className="w-48 h-48 fill-white" />
        </div>
        
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold mb-2">
              <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Sintonia di Coppia al Top</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Mattia & Alessia Team
            </h2>
            <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-md">
              Avete completato {computedStats.completed} impegni insieme! Tasso di completamento globale del {computedStats.rate}%.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/15 backdrop-blur-md p-3.5 rounded-2xl border border-white/20">
            <Trophy className="w-8 h-8 text-amber-300" />
            <div>
              <p className="text-[11px] uppercase font-bold text-white/80">Completati Totali</p>
              <p className="text-2xl font-black">{computedStats.completed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Questa Settimana vs Questo Mese */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Questa Settimana */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Questa Settimana
            </h3>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              {computedStats.week.completed} completati
            </span>
          </div>

          <div className="space-y-3">
            {/* Mattia */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  Mattia
                </span>
                <span className="text-slate-700 dark:text-slate-300">{computedStats.week.mattia} task</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (computedStats.week.mattia / (computedStats.week.total || 1)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Alessia */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                <span className="flex items-center gap-1.5 text-rose-500 dark:text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  Alessia
                </span>
                <span className="text-slate-700 dark:text-slate-300">{computedStats.week.alessia} task</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-rose-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (computedStats.week.alessia / (computedStats.week.total || 1)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Insieme */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                <span className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  Insieme
                </span>
                <span className="text-slate-700 dark:text-slate-300">{computedStats.week.both} task</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (computedStats.week.both / (computedStats.week.total || 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Questo Mese */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Questo Mese
            </h3>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {computedStats.month.completed} completati
            </span>
          </div>

          <div className="space-y-3">
            {/* Mattia */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  Mattia
                </span>
                <span className="text-slate-700 dark:text-slate-300">{computedStats.month.mattia} task</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (computedStats.month.mattia / (computedStats.month.total || 1)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Alessia */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                <span className="flex items-center gap-1.5 text-rose-500 dark:text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  Alessia
                </span>
                <span className="text-slate-700 dark:text-slate-300">{computedStats.month.alessia} task</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-rose-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (computedStats.month.alessia / (computedStats.month.total || 1)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Insieme */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                <span className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  Insieme
                </span>
                <span className="text-slate-700 dark:text-slate-300">{computedStats.month.both} task</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (computedStats.month.both / (computedStats.month.total || 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ripartizione Categorie */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-card">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <PieChart className="w-5 h-5 text-purple-600" />
          Ripartizione Attività per Categoria
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {computedStats.categories.map(([catKey, count]) => {
            const cat = CATEGORIES[catKey as keyof typeof CATEGORIES] || CATEGORIES.other;
            return (
              <div 
                key={catKey}
                className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span 
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: cat.color }} 
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                    {cat.label}
                  </span>
                </div>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md shadow-xs ml-1">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
