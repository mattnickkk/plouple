import React from 'react';
import type { Assignee, ActivityCategory, ActivityStatus } from '../types';
import type { ActivityFilterOptions } from '../hooks/useActivities';
import { ASSIGNEE_CONFIG, CATEGORIES } from '../utils/constants';
import { X, Search, RotateCcw } from 'lucide-react';

interface FiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: ActivityFilterOptions;
  onUpdateFilters: (filters: ActivityFilterOptions) => void;
}

export const FiltersModal: React.FC<FiltersModalProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilters,
}) => {
  if (!isOpen) return null;

  const handleReset = () => {
    onUpdateFilters({
      searchQuery: '',
      assignee: 'all',
      category: 'all',
      status: 'all',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-purple-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Cerca & Filtra Impegni
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Cerca testo */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Cerca parola chiave
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={filters.searchQuery || ''}
                onChange={(e) => onUpdateFilters({ ...filters, searchQuery: e.target.value })}
                placeholder="Titolo, spesa, ristorante, palestra..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Assegnatario */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Assegnato a
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => onUpdateFilters({ ...filters, assignee: 'all' })}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                  filters.assignee === 'all'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Tutti
              </button>
              {(['mattia', 'alessia', 'both'] as Assignee[]).map((type) => {
                const cfg = ASSIGNEE_CONFIG[type];
                const isSelected = filters.assignee === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onUpdateFilters({ ...filters, assignee: type })}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all truncate ${
                      isSelected
                        ? `${cfg.badgeBg} border-transparent shadow-xs`
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stato */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Stato Impegno
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs font-bold">
              {[
                { id: 'all', label: 'Tutti' },
                { id: 'todo', label: 'Da fare' },
                { id: 'completed', label: 'Completati' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, status: s.id as ActivityStatus | 'all' })}
                  className={`py-1.5 px-2 rounded-xl border transition-all ${
                    (filters.status || 'all') === s.id
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Categoria
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onUpdateFilters({ ...filters, category: 'all' })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                  filters.category === 'all'
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent'
                }`}
              >
                Tutte
              </button>
              {(Object.keys(CATEGORIES) as ActivityCategory[]).map((catKey) => {
                const cat = CATEGORIES[catKey];
                const isSelected = filters.category === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => onUpdateFilters({ ...filters, category: catKey })}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all flex items-center gap-1 ${
                      isSelected
                        ? `${cat.bgLight} font-bold ring-2 ring-purple-500`
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            onClick={handleReset}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Azzera Filtri
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20"
          >
            Mostra Risultati
          </button>
        </div>
      </div>
    </div>
  );
};
