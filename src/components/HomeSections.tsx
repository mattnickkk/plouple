import React, { useState } from 'react';
import type { Activity, Assignee } from '../types';
import { ASSIGNEE_CONFIG } from '../utils/constants';
import { ActivityCard } from './ActivityCard';
import { 
  Plus, 
  CheckCircle2, 
  Sparkles, 
  CheckCheck
} from 'lucide-react';

interface HomeSectionsProps {
  mattiaActivities: Activity[];
  alessiaActivities: Activity[];
  coupleActivities: Activity[];
  stats: {
    mattia: { total: number; completed: number; pending: number; percent: number };
    alessia: { total: number; completed: number; pending: number; percent: number };
    couple: { total: number; completed: number; pending: number; percent: number };
  };
  onToggleStatus: (id: string) => void;
  onToggleSubtask: (activityId: string, subtaskId: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (id: string) => void;
  onQuickAdd: (assignee: Assignee) => void;
}

export const HomeSections: React.FC<HomeSectionsProps> = ({
  mattiaActivities,
  alessiaActivities,
  coupleActivities,
  stats,
  onToggleStatus,
  onToggleSubtask,
  onEditActivity,
  onDeleteActivity,
  onQuickAdd,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | Assignee>('all');
  const [showCompletedMap, setShowCompletedMap] = useState<Record<Assignee, boolean>>({
    mattia: false,
    alessia: false,
    both: false,
  });

  const toggleShowCompleted = (assignee: Assignee) => {
    setShowCompletedMap(prev => ({ ...prev, [assignee]: !prev[assignee] }));
  };

  const renderSection = (
    assignee: Assignee,
    activities: Activity[],
    sectionStats: { total: number; completed: number; pending: number; percent: number }
  ) => {
    const config = ASSIGNEE_CONFIG[assignee];
    const showCompleted = showCompletedMap[assignee];

    const pendingList = activities.filter(a => a.status !== 'completed');
    const completedList = activities.filter(a => a.status === 'completed');

    return (
      <div 
        key={assignee} 
        className={`flex-1 rounded-3xl bg-white dark:bg-slate-900 border ${config.borderClass} shadow-card overflow-hidden flex flex-col transition-all`}
      >
        {/* Header della sezione con gradiente e avatar */}
        <div className={`p-4 bg-gradient-to-r ${config.cardHeaderBg} text-white relative`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-lg border border-white/30 shadow-inner">
                {config.avatarInitial}
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight">{config.name}</h2>
                <p className="text-xs text-white/80 font-medium">{config.subtitle}</p>
              </div>
            </div>

            {/* Pulsante rapido "Aggiungi" per questa sezione */}
            <button
              onClick={() => onQuickAdd(assignee)}
              className="px-3 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-md hover:bg-white/95 active:scale-95 transition-all flex items-center gap-1.5"
              title={`Aggiungi attività per ${config.name}`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Aggiungi</span>
            </button>
          </div>

          {/* Barra progresso e contatori */}
          <div className="mt-3.5 pt-3 border-t border-white/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-white/90" />
              <span>
                {sectionStats.completed} di {sectionStats.total} completate
              </span>
            </div>
            <span className="font-extrabold px-2 py-0.5 rounded-full bg-white/25 text-[11px]">
              {sectionStats.percent}%
            </span>
          </div>

          <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${sectionStats.percent}%` }}
            />
          </div>
        </div>

        {/* Corpo della sezione: lista attività */}
        <div className="p-3.5 sm:p-4 flex-1 flex flex-col space-y-3">
          {pendingList.length === 0 ? (
            <div className="py-8 px-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
              <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Nessuna attività in sospeso!
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Tutto fatto per {config.name}. Ottimo lavoro!
              </p>
              <button
                onClick={() => onQuickAdd(assignee)}
                className="mt-3 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
              >
                + Pianifica un nuovo impegno
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingList.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  onToggleStatus={onToggleStatus}
                  onToggleSubtask={onToggleSubtask}
                  onEdit={onEditActivity}
                  onDelete={onDeleteActivity}
                />
              ))}
            </div>
          )}

          {/* Toggle Attività Completate */}
          {completedList.length > 0 && (
            <div className="pt-2">
              <button
                onClick={() => toggleShowCompleted(assignee)}
                className="w-full flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 py-1.5 px-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Completate ({completedList.length})
                </span>
                <span className="text-[11px] font-semibold">
                  {showCompleted ? 'Nascondi' : 'Mostra'}
                </span>
              </button>

              {showCompleted && (
                <div className="mt-2.5 space-y-2">
                  {completedList.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      onToggleStatus={onToggleStatus}
                      onToggleSubtask={onToggleSubtask}
                      onEdit={onEditActivity}
                      onDelete={onDeleteActivity}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Selettore Filtro Sezione per Mobile */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Tutte (3 Colonne)
          </button>
          <button
            onClick={() => setActiveTab('mattia')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'mattia'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-blue-600'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            Mattia ({stats.mattia.pending})
          </button>
          <button
            onClick={() => setActiveTab('alessia')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'alessia'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-rose-500'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-300" />
            Alessia ({stats.alessia.pending})
          </button>
          <button
            onClick={() => setActiveTab('both')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'both'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-purple-600'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            Insieme ({stats.couple.pending})
          </button>
        </div>
      </div>

      {/* Grid delle 3 Sezioni Visive Distinte */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {(activeTab === 'all' || activeTab === 'mattia') && 
          renderSection('mattia', mattiaActivities, stats.mattia)
        }
        {(activeTab === 'all' || activeTab === 'alessia') && 
          renderSection('alessia', alessiaActivities, stats.alessia)
        }
        {(activeTab === 'all' || activeTab === 'both') && 
          renderSection('both', coupleActivities, stats.couple)
        }
      </div>
    </div>
  );
};
