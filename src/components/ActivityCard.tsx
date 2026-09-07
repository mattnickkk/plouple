import { useState } from 'react';
import type { Activity } from '../types';
import { ASSIGNEE_CONFIG, CATEGORIES } from '../utils/constants';
import { formatDateFriendly, isActivityPastDue } from '../utils/dateUtils';
import { 
  Check, 
  Clock, 
  Calendar, 
  Repeat, 
  ChevronDown, 
  ChevronUp, 
  MoreVertical, 
  Edit3, 
  Trash2,
  AlertCircle,
  ListTodo
} from 'lucide-react';

interface ActivityCardProps {
  activity: Activity;
  onToggleStatus: (id: string) => void;
  onToggleSubtask: (activityId: string, subtaskId: string) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (id: string) => void;
  compact?: boolean;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({
  activity,
  onToggleStatus,
  onToggleSubtask,
  onEdit,
  onDelete,
  compact = false
}) => {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const assigneeCfg = ASSIGNEE_CONFIG[activity.assignee];
  const categoryCfg = CATEGORIES[activity.category] || CATEGORIES.other;
  const isPastDue = isActivityPastDue(activity);
  const isDone = activity.status === 'completed';

  const subtasksTotal = activity.subtasks.length;
  const subtasksCompleted = activity.subtasks.filter(s => s.completed).length;

  return (
    <div 
      className={`group relative rounded-2xl border transition-all duration-200 ${
        isDone
          ? 'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-80'
          : 'bg-white dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 shadow-card hover:shadow-card-hover'
      }`}
      style={{
        borderLeftWidth: '5px',
        borderLeftColor: assigneeCfg.accentColor
      }}
    >
      <div className="p-3.5 sm:p-4">
        <div className="flex items-start gap-3">
          {/* Checkbox rotondo con animazione */}
          <button
            onClick={() => onToggleStatus(activity.id)}
            className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              isDone
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 text-transparent hover:text-emerald-500/50'
            }`}
            title={isDone ? 'Segna come non completata' : 'Segna come completata'}
          >
            <Check className={`w-3.5 h-3.5 stroke-[3] transition-transform ${isDone ? 'scale-100' : 'scale-75'}`} />
          </button>

          {/* Dettagli principali */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 
                className={`text-sm sm:text-base font-semibold leading-snug tracking-tight truncate ${
                  isDone 
                    ? 'line-through text-slate-400 dark:text-slate-500 font-normal' 
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {activity.title}
              </h3>

              {/* Menu a 3 puntini */}
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Opzioni attività"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showMenu && (
                  <div 
                    className="absolute right-0 top-7 z-20 w-36 py-1 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
                    onMouseLeave={() => setShowMenu(false)}
                  >
                    <button
                      onClick={() => { setShowMenu(false); onEdit(activity); }}
                      className="w-full px-3 py-2 text-left flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-500" /> Modifica
                    </button>
                    <button
                      onClick={() => { setShowMenu(false); onDelete(activity.id); }}
                      className="w-full px-3 py-2 text-left flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Elimina
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Descrizione opzionale */}
            {activity.description && !compact && (
              <p className={`text-xs mt-1 line-clamp-2 ${isDone ? 'text-slate-400 dark:text-slate-500' : 'text-slate-600 dark:text-slate-300'}`}>
                {activity.description}
              </p>
            )}

            {/* Chip e Metadati: Data, Categoria, Assegnatario, Priorità */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {/* Badge Assegnatario */}
              <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md ${assigneeCfg.badgeBg}`}>
                {assigneeCfg.label}
              </span>

              {/* Data & Ora */}
              <span 
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                  isPastDue
                    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900'
                    : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                }`}
              >
                {activity.time ? <Clock className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                {formatDateFriendly(activity.date, activity.time)}
                {isPastDue && <AlertCircle className="w-3 h-3 text-rose-500 ml-0.5" />}
              </span>

              {/* Categoria */}
              <span className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md border ${categoryCfg.bgLight}`}>
                {categoryCfg.label}
              </span>

              {/* Ricorrenza */}
              {activity.recurrence && activity.recurrence !== 'none' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800">
                  <Repeat className="w-2.5 h-2.5" />
                  {activity.recurrence === 'daily' && 'Ogni giorno'}
                  {activity.recurrence === 'weekly' && 'Ogni settimana'}
                  {activity.recurrence === 'monthly' && 'Ogni mese'}
                  {activity.recurrence === 'yearly' && 'Ogni anno'}
                </span>
              )}

              {/* Priorità Alta */}
              {activity.priority === 'high' && (
                <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300">
                  Alta Priorità
                </span>
              )}
            </div>

            {/* Subtasks / Checklist Bar */}
            {subtasksTotal > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => setShowSubtasks(!showSubtasks)}
                  className="w-full flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 font-medium"
                >
                  <span className="flex items-center gap-1.5">
                    <ListTodo className="w-3.5 h-3.5 text-purple-500" />
                    Sotto-task: {subtasksCompleted} su {subtasksTotal} completati
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    {Math.round((subtasksCompleted / subtasksTotal) * 100)}%
                    {showSubtasks ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </span>
                </button>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${(subtasksCompleted / subtasksTotal) * 100}%` }}
                  />
                </div>

                {/* Lista sotto-task espandibile */}
                {showSubtasks && (
                  <div className="mt-2.5 space-y-1.5 pl-1">
                    {activity.subtasks.map((st) => (
                      <label 
                        key={st.id} 
                        className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-1 rounded-md"
                      >
                        <input
                          type="checkbox"
                          checked={st.completed}
                          onChange={() => onToggleSubtask(activity.id, st.id)}
                          className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 dark:border-slate-600"
                        />
                        <span className={st.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                          {st.title}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
