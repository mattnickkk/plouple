import React, { useState, useEffect } from 'react';
import type { 
  Activity, 
  Assignee, 
  ActivityCategory, 
  ActivityPriority, 
  RecurrenceFrequency,
  SubTask 
} from '../types';
import { ASSIGNEE_CONFIG, CATEGORIES } from '../utils/constants';
import { 
  X, 
  ListPlus, 
  Trash2, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { format } from 'date-fns';

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: Activity) => void;
  initialActivity?: Activity | null;
  defaultAssignee?: Assignee;
  defaultDate?: string;
}

export const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialActivity,
  defaultAssignee = 'both',
  defaultDate,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate || format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState('19:00');
  const [endTime, setEndTime] = useState('');
  const [isAllDay, setIsAllDay] = useState(false);
  const [assignee, setAssignee] = useState<Assignee>(defaultAssignee);
  const [category, setCategory] = useState<ActivityCategory>('home');
  const [priority, setPriority] = useState<ActivityPriority>('medium');
  const [recurrence, setRecurrence] = useState<RecurrenceFrequency>('none');
  const [reminderMinutes, setReminderMinutes] = useState<number>(15);
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialActivity) {
      setTitle(initialActivity.title);
      setDescription(initialActivity.description || '');
      setDate(initialActivity.date);
      setTime(initialActivity.time || '19:00');
      setEndTime(initialActivity.endTime || '');
      setIsAllDay(initialActivity.isAllDay);
      setAssignee(initialActivity.assignee);
      setCategory(initialActivity.category);
      setPriority(initialActivity.priority);
      setRecurrence(initialActivity.recurrence);
      setReminderMinutes(initialActivity.reminderMinutes ?? 15);
      setSubtasks(initialActivity.subtasks || []);
    } else {
      setTitle('');
      setDescription('');
      setDate(defaultDate || format(new Date(), 'yyyy-MM-dd'));
      setTime('19:00');
      setEndTime('');
      setIsAllDay(false);
      setAssignee(defaultAssignee);
      setCategory('home');
      setPriority('medium');
      setRecurrence('none');
      setReminderMinutes(15);
      setSubtasks([]);
    }
    setError('');
  }, [initialActivity, defaultAssignee, defaultDate, isOpen]);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const newTask: SubTask = {
      id: `st-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    setSubtasks([...subtasks, newTask]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(s => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Inserisci un titolo per l\'attività');
      return;
    }

    const activityToSave: Activity = {
      id: initialActivity ? initialActivity.id : `act-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      date,
      time: isAllDay ? undefined : time,
      endTime: isAllDay || !endTime ? undefined : endTime,
      isAllDay,
      assignee,
      category,
      status: initialActivity ? initialActivity.status : 'todo',
      priority,
      recurrence,
      subtasks,
      reminderMinutes,
      createdAt: initialActivity ? initialActivity.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: initialActivity?.completedAt,
    };

    onSave(activityToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-xl max-h-[92vh] sm:max-h-[85vh] bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-slide-up"
      >
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {initialActivity ? 'Modifica Impegno' : 'Nuovo Impegno'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coordinamento condiviso per Mattia e Alessia
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Chiudi modale"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body Scrollable */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. SELEZIONE ASSEGNATARIO (Mattia / Alessia / Insieme) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              A chi appartiene questo impegno?
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {(['mattia', 'alessia', 'both'] as Assignee[]).map((type) => {
                const cfg = ASSIGNEE_CONFIG[type];
                const isSelected = assignee === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAssignee(type)}
                    className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 ${
                      isSelected
                        ? `border-slate-900 dark:border-white shadow-md ${
                            type === 'mattia' 
                              ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                              : type === 'alessia'
                              ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                              : 'bg-purple-50 text-purple-900 dark:bg-purple-950/60 dark:text-purple-200'
                          }`
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span 
                      className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white"
                      style={{ backgroundColor: cfg.accentColor }}
                    >
                      {cfg.avatarInitial}
                    </span>
                    <span className="text-xs font-bold">{cfg.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. TITOLO & DESCRIZIONE */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Titolo attività *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Spesa settimanale, Cena al ristorante, Call..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Note & Dettagli (opzionale)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Dettagli, indirizzo, note per l'altro..."
                rows={2}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* 3. DATA E ORA */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Data
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Orario
                  </label>
                  <label className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAllDay}
                      onChange={(e) => setIsAllDay(e.target.checked)}
                      className="rounded text-purple-600 focus:ring-purple-500"
                    />
                    Tutto il giorno
                  </label>
                </div>

                {!isAllDay ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                    <span className="text-slate-400 text-xs">fino a</span>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      placeholder="Fine"
                      className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400 text-center font-medium">
                    Nessun orario specifico
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. CATEGORIA */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Categoria
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CATEGORIES) as ActivityCategory[]).map((catKey) => {
                const cat = CATEGORIES[catKey];
                const isSelected = category === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setCategory(catKey)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? `${cat.bgLight} ring-2 ring-purple-500 shadow-sm font-bold`
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: cat.color }} 
                    />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. RICORRENZA, PRIORITÀ & PROMEMORIA */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Ricorrenza
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceFrequency)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option value="none">Singola (Nessuna)</option>
                <option value="daily">Ogni giorno</option>
                <option value="weekly">Ogni settimana</option>
                <option value="monthly">Ogni mese</option>
                <option value="yearly">Ogni anno</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Priorità
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ActivityPriority)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option value="low">Bassa</option>
                <option value="medium">Media</option>
                <option value="high">Alta (Urgente)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Promemoria Notifica
              </label>
              <select
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option value={0}>All'orario dell'evento</option>
                <option value={15}>15 minuti prima</option>
                <option value={30}>30 minuti prima</option>
                <option value={60}>1 ora prima</option>
                <option value={1440}>1 giorno prima</option>
              </select>
            </div>
          </div>

          {/* 6. SOTTO-TASK / CHECKLIST */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Sotto-task & Checklist (opzionale)
            </label>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Aggiungi voce alla lista (es. Comprare pane)..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors flex items-center gap-1"
              >
                <ListPlus className="w-4 h-4" />
                <span>Aggiungi</span>
              </button>
            </div>

            {subtasks.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {subtasks.map((st) => (
                  <div 
                    key={st.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs"
                  >
                    <span className="text-slate-800 dark:text-slate-200 truncate pr-2">
                      {st.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                      title="Rimuovi sotto-task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 text-white font-bold text-xs shadow-md shadow-purple-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{initialActivity ? 'Salva Modifiche' : 'Crea Impegno'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
