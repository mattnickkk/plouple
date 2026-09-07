import { useState, useEffect } from 'react';
import type { ViewTab, Activity, Assignee, CoupleSettings } from './types';
import { useActivities } from './hooks/useActivities';
import { storageService } from './services/storageService';
import { notificationService } from './services/notificationService';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { HomeSections } from './components/HomeSections';
import { CalendarView } from './components/CalendarView';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { ActivityModal } from './components/ActivityModal';
import { FiltersModal } from './components/FiltersModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ActivityCard } from './components/ActivityCard';
import { FilterX } from 'lucide-react';

export function App() {
  const [currentTab, setCurrentTab] = useState<ViewTab>('home');
  const [settings, setSettings] = useState<CoupleSettings>(() => storageService.getSettings());

  // Gestione modali
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [modalDefaultAssignee, setModalDefaultAssignee] = useState<Assignee>('both');
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);

  // Hook Attività
  const {
    activities,
    filteredActivities,
    mattiaActivities,
    alessiaActivities,
    coupleActivities,
    stats,
    filters,
    setFilters,
    addOrUpdateActivity,
    removeActivity,
    toggleStatus,
    toggleSubtask,
  } = useActivities();

  // Applica classe dark mode e sincronizza lo status bar del telefono (chiaro/scuro)
  useEffect(() => {
    const root = document.documentElement;
    const isDark = settings.isDarkMode;
    const themeBg = isDark ? '#0f172a' : '#ffffff';

    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      root.style.backgroundColor = '#0f172a';
      document.body.style.backgroundColor = '#0f172a';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      root.style.backgroundColor = '#ffffff';
      document.body.style.backgroundColor = '#ffffff';
    }

    // Aggiorna dinamicamente meta theme-color per colorare la barra superiore di iOS e Android
    const themeMetas = document.querySelectorAll('meta[name="theme-color"]');
    themeMetas.forEach((meta) => {
      meta.removeAttribute('media');
      meta.setAttribute('content', themeBg);
    });

    const statusBarMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (statusBarMeta) {
      statusBarMeta.setAttribute('content', isDark ? 'black-translucent' : 'default');
    }
  }, [settings.isDarkMode]);

  // Controllo periodico per promemoria impegni imminenti
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHourMin = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const currentDateStr = now.toISOString().slice(0, 10);

      activities.forEach((act) => {
        if (act.status !== 'completed' && act.date === currentDateStr && act.time === currentHourMin) {
          notificationService.notifyActivityDue(act);
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [activities]);

  const handleUpdateSettings = (newSettings: CoupleSettings) => {
    setSettings(newSettings);
    storageService.saveSettings(newSettings);
  };

  const handleOpenNewActivity = (assignee?: Assignee, dateStr?: string) => {
    setEditingActivity(null);
    setModalDefaultAssignee(assignee || settings.currentUser || 'both');
    setModalDefaultDate(dateStr);
    setIsActivityModalOpen(true);
  };

  const handleEditActivity = (activity: Activity) => {
    setEditingActivity(activity);
    setModalDefaultAssignee(activity.assignee);
    setModalDefaultDate(activity.date);
    setIsActivityModalOpen(true);
  };

  const hasActiveFilters = Boolean(
    (filters.searchQuery && filters.searchQuery.trim() !== '') ||
    (filters.assignee && filters.assignee !== 'all') ||
    (filters.category && filters.category !== 'all') ||
    (filters.status && filters.status !== 'all')
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Header / Navbar superiore */}
      <Navbar
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenSearch={() => setIsFiltersModalOpen(true)}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Contenuto Principale con Spazio per Bottom Bar */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-4 main-bottom-space">
        {/* Banner Installazione PWA per smartphone */}
        <PWAInstallBanner />

        {/* Notifica filtri attivi */}
        {hasActiveFilters && (
          <div className="mb-4 p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-purple-800 dark:text-purple-300 truncate">
              Filtri attivi: {filteredActivities.length} impegni trovati
            </span>
            <button
              onClick={() => setFilters({ searchQuery: '', assignee: 'all', category: 'all', status: 'all' })}
              className="text-purple-700 dark:text-purple-300 font-bold flex items-center gap-1 hover:underline flex-shrink-0"
            >
              <FilterX className="w-3.5 h-3.5" />
              Azzera filtri
            </button>
          </div>
        )}

        {/* Viste principali condizionali */}
        {hasActiveFilters ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Risultati di ricerca e filtri</h2>
            {filteredActivities.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-500">
                  Nessun impegno corrisponde ai criteri cercati.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredActivities.map((act) => (
                  <ActivityCard
                    key={act.id}
                    activity={act}
                    onToggleStatus={toggleStatus}
                    onToggleSubtask={toggleSubtask}
                    onEdit={handleEditActivity}
                    onDelete={removeActivity}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 1. HOME: LE 3 SEZIONI DISTINTE */}
            {currentTab === 'home' && (
              <HomeSections
                mattiaActivities={mattiaActivities}
                alessiaActivities={alessiaActivities}
                coupleActivities={coupleActivities}
                stats={stats}
                onToggleStatus={toggleStatus}
                onToggleSubtask={toggleSubtask}
                onEditActivity={handleEditActivity}
                onDeleteActivity={removeActivity}
                onQuickAdd={(assignee) => handleOpenNewActivity(assignee)}
              />
            )}

            {/* 2. CALENDARIO: MESE / SETTIMANA / GIORNO */}
            {currentTab === 'calendar' && (
              <CalendarView
                activities={activities}
                onToggleStatus={toggleStatus}
                onToggleSubtask={toggleSubtask}
                onEditActivity={handleEditActivity}
                onDeleteActivity={removeActivity}
                onAddActivityOnDate={(dateStr) => handleOpenNewActivity(undefined, dateStr)}
              />
            )}

            {/* 3. STATISTICHE DI COPPIA */}
            {currentTab === 'stats' && (
              <StatsView activities={activities} />
            )}

            {/* 4. IMPOSTAZIONI, CODICE E SYNC */}
            {currentTab === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
              />
            )}
          </>
        )}
      </main>

      {/* Barra di Navigazione Mobile Inferiore */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (hasActiveFilters) {
            setFilters({ searchQuery: '', assignee: 'all', category: 'all', status: 'all' });
          }
          setCurrentTab(tab);
        }}
        onOpenNewActivity={() => handleOpenNewActivity()}
      />

      {/* Modale Creazione / Modifica Impegno */}
      <ActivityModal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        onSave={addOrUpdateActivity}
        initialActivity={editingActivity}
        defaultAssignee={modalDefaultAssignee}
        defaultDate={modalDefaultDate}
      />

      {/* Modale Filtri & Ricerca */}
      <FiltersModal
        isOpen={isFiltersModalOpen}
        onClose={() => setIsFiltersModalOpen(false)}
        filters={filters}
        onUpdateFilters={setFilters}
      />
    </div>
  );
}

export default App;
