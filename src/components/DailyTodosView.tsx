import React, { useState } from 'react';
import type { Assignee, CoupleSettings, DailyTodo } from '../types';
import { ASSIGNEE_CONFIG } from '../utils/constants';
import { useTodos } from '../hooks/useTodos';
import { 
  Check, 
  Trash2, 
  Plus, 
  Sparkles, 
  ListTodo,
  Calendar,
  RotateCcw
} from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

interface DailyTodosViewProps {
  settings: CoupleSettings;
}

export const DailyTodosView: React.FC<DailyTodosViewProps> = ({ settings }) => {
  const {
    mattiaTodos,
    alessiaTodos,
    coupleTodos,
    counts,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
  } = useTodos();

  const [filterAssignee, setFilterAssignee] = useState<Assignee | 'all'>('all');
  const [newTodoText, setNewTodoText] = useState('');
  const [targetAssignee, setTargetAssignee] = useState<Assignee>(settings.currentUser || 'both');

  const handleAdd = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTodoText.trim()) return;
    await addTodo(newTodoText, targetAssignee);
    setNewTodoText('');
  };

  const sections: Array<{
    assignee: Assignee;
    title: string;
    todos: DailyTodo[];
  }> = [
    { assignee: 'mattia', title: `To Do di ${settings.partner1Name || 'Mattia'}`, todos: mattiaTodos },
    { assignee: 'alessia', title: `To Do di ${settings.partner2Name || 'Alessia'}`, todos: alessiaTodos },
    { assignee: 'both', title: 'To Do Insieme', todos: coupleTodos },
  ];

  const filteredSections = filterAssignee === 'all' 
    ? sections 
    : sections.filter(s => s.assignee === filterAssignee);

  const completionPercent = counts.total > 0 
    ? Math.round((counts.completed / counts.total) * 100) 
    : 100;

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 text-white shadow-xl shadow-purple-500/20 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span className="capitalize">{format(new Date(), 'EEEE d MMMM', { locale: it })}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
              <ListTodo className="w-6 h-6" />
              To Do Giornaliera
            </h1>
            <p className="text-xs sm:text-sm text-white/85 font-medium mt-1">
              Piccole task e commissioni veloci per {settings.partner1Name || 'Mattia'} & {settings.partner2Name || 'Alessia'}
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 sm:px-4 flex items-center justify-between sm:justify-center gap-4 border border-white/20">
            <div className="text-center">
              <p className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">Da fare</p>
              <p className="text-xl font-extrabold">{counts.pending}</p>
            </div>
            <div className="w-px h-8 bg-white/25" />
            <div className="text-center">
              <p className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">Fatte</p>
              <p className="text-xl font-extrabold text-emerald-300">{counts.completed}</p>
            </div>
            <div className="w-px h-8 bg-white/25" />
            <div className="text-center">
              <p className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">Progresso</p>
              <p className="text-xl font-extrabold">{completionPercent}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Barra Inserimento Rapido */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-card">
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="Aggiungi una to-do veloce (es. comprare pane, buttare spazzatura, call...)"
              className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!newTodoText.trim()}
              className="px-4 sm:px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 hover:opacity-95 active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-white font-bold text-xs shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition-all flex-shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Aggiungi</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Assegna a:
              </span>
              {(['mattia', 'alessia', 'both'] as Assignee[]).map((type) => {
                const cfg = ASSIGNEE_CONFIG[type];
                const isSelected = targetAssignee === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTargetAssignee(type)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                      isSelected
                        ? `${cfg.badgeBg} border-transparent shadow-xs scale-102`
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: isSelected ? '#ffffff' : cfg.accentColor }} 
                    />
                    <span>{type === 'mattia' ? settings.partner1Name || 'Mattia' : type === 'alessia' ? settings.partner2Name || 'Alessia' : 'Noi Due'}</span>
                  </button>
                );
              })}
            </div>

            {counts.completed > 0 && (
              <button
                type="button"
                onClick={() => clearCompleted()}
                className="text-xs font-semibold text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 flex items-center gap-1 transition-colors"
                title="Rimuovi tutti i to-do completati"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pulisci completati</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Switcher Filtro Visualizzazione */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/60 max-w-md">
        <button
          onClick={() => setFilterAssignee('all')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filterAssignee === 'all'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          Tutti ({counts.pending})
        </button>
        <button
          onClick={() => setFilterAssignee('mattia')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filterAssignee === 'mattia'
              ? 'bg-blue-500 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          {settings.partner1Name || 'Mattia'} ({counts.mattiaPending})
        </button>
        <button
          onClick={() => setFilterAssignee('alessia')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filterAssignee === 'alessia'
              ? 'bg-rose-500 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          {settings.partner2Name || 'Alessia'} ({counts.alessiaPending})
        </button>
        <button
          onClick={() => setFilterAssignee('both')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filterAssignee === 'both'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          Noi Due ({counts.couplePending})
        </button>
      </div>

      {/* Griglia Sezioni To Do */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {filteredSections.map(({ assignee, title, todos }) => {
          const cfg = ASSIGNEE_CONFIG[assignee];
          const pendingTodos = todos.filter(t => !t.completed);
          const completedTodos = todos.filter(t => t.completed);

          return (
            <div
              key={assignee}
              className={`rounded-3xl bg-white dark:bg-slate-900 border ${cfg.borderClass} shadow-card overflow-hidden flex flex-col`}
            >
              {/* Header Sezione */}
              <div className={`p-4 bg-gradient-to-r ${cfg.cardHeaderBg} text-white flex items-center justify-between`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-xs border border-white/30">
                    {cfg.avatarInitial}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold tracking-tight">{title}</h2>
                    <p className="text-[11px] text-white/80 font-medium">
                      {pendingTodos.length} da fare {completedTodos.length > 0 && `• ${completedTodos.length} fatte`}
                    </p>
                  </div>
                </div>

                {completedTodos.length > 0 && (
                  <button
                    onClick={() => clearCompleted(assignee)}
                    className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors"
                    title="Pulisci completati di questa lista"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Lista Items */}
              <div className="p-3.5 space-y-2">
                {todos.length === 0 ? (
                  <div className="py-8 px-4 text-center">
                    <Sparkles className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-1.5" />
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                      Nessuna to-do attiva per {assignee === 'mattia' ? settings.partner1Name || 'Mattia' : assignee === 'alessia' ? settings.partner2Name || 'Alessia' : 'Noi Due'}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Da fare */}
                    {pendingTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className="group flex items-center justify-between p-2.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 transition-all gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleTodo(todo.id)}
                          className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-emerald-500 flex items-center justify-center flex-shrink-0 transition-colors"
                          title="Segna come completato"
                        >
                          <Check className="w-3 h-3 text-transparent group-hover:text-emerald-500/40" />
                        </button>

                        <span className="flex-1 text-xs font-medium text-slate-800 dark:text-slate-200 break-words leading-relaxed text-left">
                          {todo.text}
                        </span>

                        <button
                          type="button"
                          onClick={() => deleteTodo(todo.id)}
                          className="opacity-60 hover:opacity-100 text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors flex-shrink-0"
                          title="Elimina"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {/* Completate */}
                    {completedTodos.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                          Completate ({completedTodos.length})
                        </p>
                        {completedTodos.map((todo) => (
                          <div
                            key={todo.id}
                            className="group flex items-center justify-between p-2 rounded-xl bg-slate-50/40 dark:bg-slate-900/40 border border-slate-100/60 dark:border-slate-800/40 opacity-70 hover:opacity-100 transition-all gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => toggleTodo(todo.id)}
                              className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 transition-transform active:scale-90"
                              title="Riattiva to-do"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </button>

                            <span className="flex-1 text-xs line-through text-slate-400 dark:text-slate-500 break-words text-left">
                              {todo.text}
                            </span>

                            <button
                              type="button"
                              onClick={() => deleteTodo(todo.id)}
                              className="opacity-40 hover:opacity-100 text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors flex-shrink-0"
                              title="Elimina"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
