import React, { useState } from 'react';
import type { Activity, Assignee, CalendarMode } from '../types';
import { 
  getMonthDaysMatrix, 
  getWeekDays, 
  format, 
  isSameMonth, 
  isSameDay, 
  isToday, 
  addMonths, 
  subMonths, 
  addDays, 
  subDays, 
  it,
  sortActivitiesByDateTime 
} from '../utils/dateUtils';
import { ActivityCard } from './ActivityCard';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Sparkles
} from 'lucide-react';

interface CalendarViewProps {
  activities: Activity[];
  onToggleStatus: (id: string) => void;
  onToggleSubtask: (activityId: string, subtaskId: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (id: string) => void;
  onAddActivityOnDate: (dateStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  activities,
  onToggleStatus,
  onToggleSubtask,
  onEditActivity,
  onDeleteActivity,
  onAddActivityOnDate,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [mode, setMode] = useState<CalendarMode>('month');
  const [filterAssignee, setFilterAssignee] = useState<Assignee | 'all'>('all');

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');

  // Navigazione
  const handlePrev = () => {
    if (mode === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (mode === 'week') {
      setCurrentDate(subDays(currentDate, 7));
      setSelectedDate(subDays(selectedDate, 7));
    } else {
      const prevDay = subDays(selectedDate, 1);
      setCurrentDate(prevDay);
      setSelectedDate(prevDay);
    }
  };

  const handleNext = () => {
    if (mode === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (mode === 'week') {
      setCurrentDate(addDays(currentDate, 7));
      setSelectedDate(addDays(selectedDate, 7));
    } else {
      const nextDay = addDays(selectedDate, 1);
      setCurrentDate(nextDay);
      setSelectedDate(nextDay);
    }
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  // Attività del giorno selezionato
  const dayActivities = sortActivitiesByDateTime(
    activities.filter(a => {
      const matchDate = a.date === selectedDateStr;
      const matchAssignee = filterAssignee === 'all' || a.assignee === filterAssignee;
      return matchDate && matchAssignee;
    })
  );

  // Mappa delle attività per data per indicatori visivi
  const activitiesByDateMap = activities.reduce((acc, act) => {
    if (filterAssignee !== 'all' && act.assignee !== filterAssignee) return acc;
    if (!acc[act.date]) acc[act.date] = [];
    acc[act.date].push(act);
    return acc;
  }, {} as Record<string, Activity[]>);

  const weekDaysHeader = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

  return (
    <div className="space-y-4">
      {/* Testata Calendario */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Titolo Mese e Anno */}
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-extrabold capitalize text-slate-900 dark:text-white">
              {format(mode === 'day' ? selectedDate : currentDate, 'MMMM yyyy', { locale: it })}
            </h2>
            <button
              onClick={handleToday}
              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
            >
              Oggi
            </button>
          </div>

          {/* Switcher Modalità */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-xs font-bold">
            <button
              onClick={() => setMode('month')}
              className={`px-3 py-1 rounded-xl transition-all ${
                mode === 'month' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Mese
            </button>
            <button
              onClick={() => setMode('week')}
              className={`px-3 py-1 rounded-xl transition-all ${
                mode === 'week' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Settimana
            </button>
            <button
              onClick={() => setMode('day')}
              className={`px-3 py-1 rounded-xl transition-all ${
                mode === 'day' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Giorno
            </button>
          </div>

          {/* Frecce Mese prec / succ */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
              aria-label="Precedente"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
              aria-label="Successivo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filtro Rapido Assegnatario */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 mr-1 uppercase">Mostra:</span>
          <button
            onClick={() => setFilterAssignee('all')}
            className={`px-2.5 py-1 rounded-lg font-bold border transition-all ${
              filterAssignee === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-sm'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Tutti
          </button>
          <button
            onClick={() => setFilterAssignee('mattia')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border transition-all ${
              filterAssignee === 'mattia'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-blue-50/50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Solo Mattia
          </button>
          <button
            onClick={() => setFilterAssignee('alessia')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border transition-all ${
              filterAssignee === 'alessia'
                ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                : 'bg-rose-50/50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            Solo Alessia
          </button>
          <button
            onClick={() => setFilterAssignee('both')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border transition-all ${
              filterAssignee === 'both'
                ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                : 'bg-purple-50/50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            Solo Insieme
          </button>
        </div>

        {/* 1. VISTA MENSILE */}
        {mode === 'month' && (
          <div>
            <div className="grid grid-cols-7 gap-1 text-center py-1">
              {weekDaysHeader.map((d, i) => (
                <div key={d} className={`text-[11px] font-extrabold uppercase ${i >= 5 ? 'text-rose-500' : 'text-slate-400'}`}>
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {getMonthDaysMatrix(currentDate).map((day) => {
                const dayStr = format(day, 'yyyy-MM-dd');
                const isSelected = isSameDay(day, selectedDate);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isCurrentDay = isToday(day);
                const dayActivitiesList = activitiesByDateMap[dayStr] || [];

                const hasMattia = dayActivitiesList.some(a => a.assignee === 'mattia');
                const hasAlessia = dayActivitiesList.some(a => a.assignee === 'alessia');
                const hasBoth = dayActivitiesList.some(a => a.assignee === 'both');

                return (
                  <button
                    key={dayStr}
                    onClick={() => setSelectedDate(day)}
                    className={`h-12 sm:h-14 rounded-2xl p-1 flex flex-col items-center justify-between border transition-all ${
                      isSelected
                        ? 'bg-purple-600 text-white font-bold border-purple-600 shadow-md scale-102 z-10'
                        : isCurrentDay
                        ? 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-bold border-purple-300 dark:border-purple-800'
                        : isCurrentMonth
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'text-slate-300 dark:text-slate-600 border-transparent'
                    }`}
                  >
                    <span className="text-xs sm:text-sm">
                      {format(day, 'd')}
                    </span>

                    <div className="flex items-center gap-0.5 pb-0.5">
                      {hasMattia && (
                        <span 
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-500'}`} 
                          title="Impegno Mattia"
                        />
                      )}
                      {hasAlessia && (
                        <span 
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-rose-500'}`} 
                          title="Impegno Alessia"
                        />
                      )}
                      {hasBoth && (
                        <span 
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-purple-500'}`} 
                          title="Impegno Insieme"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. VISTA SETTIMANALE */}
        {mode === 'week' && (
          <div className="grid grid-cols-7 gap-1.5">
            {getWeekDays(currentDate).map((day) => {
              const dayStr = format(day, 'yyyy-MM-dd');
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentDay = isToday(day);
              const dayActivitiesList = activitiesByDateMap[dayStr] || [];

              return (
                <button
                  key={dayStr}
                  onClick={() => setSelectedDate(day)}
                  className={`p-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-between min-h-[90px] ${
                    isSelected
                      ? 'bg-purple-600 text-white font-bold border-purple-600 shadow-md'
                      : isCurrentDay
                      ? 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-bold border-purple-300'
                      : 'bg-slate-50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span className="text-[11px] uppercase font-bold opacity-80">
                    {format(day, 'EEE', { locale: it })}
                  </span>
                  <span className="text-base font-extrabold my-1">
                    {format(day, 'd')}
                  </span>
                  
                  <div className="w-full">
                    {dayActivitiesList.length > 0 ? (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full block font-bold ${
                        isSelected ? 'bg-white/30 text-white' : 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-200'
                      }`}>
                        {dayActivitiesList.length} imp.
                      </span>
                    ) : (
                      <span className="text-[10px] opacity-40">-</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 3. VISTA GIORNALIERA HEADER */}
        {mode === 'day' && (
          <div className="p-3 bg-gradient-to-r from-blue-500 via-purple-600 to-rose-500 rounded-2xl text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              <div>
                <p className="text-xs uppercase font-bold text-white/80">Giorno Selezionato</p>
                <p className="text-sm font-extrabold capitalize">
                  {format(selectedDate, 'EEEE d MMMM yyyy', { locale: it })}
                </p>
              </div>
            </div>
            {isToday(selectedDate) && (
              <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-black backdrop-blur-md">
                OGGI
              </span>
            )}
          </div>
        )}
      </div>

      {/* Sezione Attività del Giorno Selezionato */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white capitalize flex items-center gap-2">
              <span>{format(selectedDate, 'EEEE d MMMM', { locale: it })}</span>
              {isToday(selectedDate) && (
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                  Oggi
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {dayActivities.length} {dayActivities.length === 1 ? 'impegno programmato' : 'impegni programmati'}
            </p>
          </div>

          <button
            onClick={() => onAddActivityOnDate(selectedDateStr)}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Nuovo Impegno</span>
          </button>
        </div>

        {dayActivities.length === 0 ? (
          <div className="py-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
            <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Nessun impegno per questa giornata!
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Tempo libero per voi due o momento perfetto per rilassarvi.
            </p>
            <button
              onClick={() => onAddActivityOnDate(selectedDateStr)}
              className="mt-3 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
            >
              + Aggiungi un impegno per {format(selectedDate, 'd MMMM', { locale: it })}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {dayActivities.map((activity) => (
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
    </div>
  );
};
