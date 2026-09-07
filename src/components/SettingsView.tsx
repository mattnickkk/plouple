import React, { useState, useEffect } from 'react';
import type { CoupleSettings } from '../types';
import { notificationService } from '../services/notificationService';
import { storageService } from '../services/storageService';
import { firebaseService } from '../services/firebaseService';
import type { SyncStatus } from '../services/firebaseService';
import { 
  Users, 
  Bell, 
  Download, 
  Upload, 
  RotateCcw, 
  Check, 
  ShieldCheck,
  Key,
  CloudCheck,
  RefreshCw,
  Wifi
} from 'lucide-react';

interface SettingsViewProps {
  settings: CoupleSettings;
  onUpdateSettings: (settings: CoupleSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [coupleCode, setCoupleCode] = useState(settings.coupleCode || 'mattia-alessia-2026');
  const [partner1, setPartner1] = useState(settings.partner1Name);
  const [partner2, setPartner2] = useState(settings.partner2Name);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => firebaseService.getSyncStatus());
  const [isSyncingNow, setIsSyncingNow] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<NotificationPermission>(
    notificationService.getPermissionStatus()
  );

  useEffect(() => {
    const unsub = firebaseService.onStatusChange((status) => {
      setSyncStatus(status);
    });
    return () => unsub();
  }, []);

  const handleForceSync = async () => {
    setIsSyncingNow(true);
    setSyncFeedback(null);
    try {
      const ok = await storageService.forceCloudSync();
      if (ok) {
        setSyncFeedback('Tutte le attività sono state sincronizzate sul cloud!');
      } else {
        setSyncFeedback('Errore di connessione. Verifica la connessione internet.');
      }
    } catch {
      setSyncFeedback('Errore durante la sincronizzazione.');
    } finally {
      setIsSyncingNow(false);
      setTimeout(() => setSyncFeedback(null), 3500);
    }
  };

  const handleSaveProfiles = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      partner1Name: partner1.trim() || 'Mattia',
      partner2Name: partner2.trim() || 'Alessia',
      coupleCode: coupleCode.trim().toLowerCase() || 'mattia-alessia-2026',
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleRequestNotifications = async () => {
    const granted = await notificationService.requestPermission();
    setNotificationStatus(notificationService.getPermissionStatus());
    if (granted) {
      notificationService.testNotification();
      onUpdateSettings({ ...settings, notificationsEnabled: true });
    }
  };

  const handleExportData = () => {
    const jsonStr = storageService.exportDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plouple-backup-${settings.coupleCode}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = storageService.importDataJson(content);
      if (success) {
        alert('Dati ripristinati con successo! L\'app verrà ricaricata.');
        window.location.reload();
      } else {
        alert('File di backup non valido o corrotto.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm('Sei sicuro di voler resettare l\'app con i dati dimostrativi di fabbrica? I dati attuali non salvati andranno persi.')) {
      storageService.resetToDefault();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* 1. PROFILI & CODICE SPAZIO CONDIVISO */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Spazio di Coppia & Nomi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalizza i nomi e il codice per collegarvi insieme
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfiles} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Partner 1 (Blu)
              </label>
              <input
                type="text"
                value={partner1}
                onChange={(e) => setPartner1(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Partner 2 (Rosa)
              </label>
              <input
                type="text"
                value={partner2}
                onChange={(e) => setPartner2(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-purple-600" />
              Codice Spazio Condiviso
            </label>
            <input
              type="text"
              value={coupleCode}
              onChange={(e) => setCoupleCode(e.target.value)}
              placeholder="es. mattia-alessia-2026"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              Condividi questo codice con il tuo partner per sincronizzare le attività sullo stesso canale.
            </p>
          </div>

          {/* Box Stato Sincronizzazione Live & Sync manuale */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {syncStatus === 'connected' && (
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <CloudCheck className="w-4 h-4" />
                </div>
              )}
              {syncStatus === 'syncing' && (
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                </div>
              )}
              {(syncStatus === 'offline' || syncStatus === 'error') && (
                <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                  <Wifi className="w-4 h-4" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Cloud Condiviso:</span>
                  {syncStatus === 'connected' && <span className="text-emerald-600 dark:text-emerald-400 font-bold">Attivo e Connesso</span>}
                  {syncStatus === 'syncing' && <span className="text-blue-600 dark:text-blue-400 font-bold">In sincronizzazione...</span>}
                  {syncStatus === 'offline' && <span className="text-slate-500 font-bold">Offline</span>}
                  {syncStatus === 'error' && <span className="text-amber-600 font-bold">Riconnessione in corso...</span>}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Canale: <span className="font-mono font-semibold text-purple-600 dark:text-purple-400">{settings.coupleCode || 'mattia-alessia-2026'}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleForceSync}
              disabled={isSyncingNow}
              className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNow ? 'animate-spin text-purple-600' : ''}`} />
              <span>{isSyncingNow ? 'Sincronizzo...' : 'Sincronizza subito'}</span>
            </button>
          </div>

          {syncFeedback && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
              ✓ {syncFeedback}
            </p>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Salva Modifiche
            </button>
            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-4 h-4" /> Salvato!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* 2. NOTIFICHE PUSH & PROMEMORIA */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Notifiche & Promemoria
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ricevi avvisi per gli impegni in scadenza su questo smartphone
              </p>
            </div>
          </div>

          {notificationStatus === 'granted' ? (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Attive
            </span>
          ) : (
            <button
              onClick={handleRequestNotifications}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors"
            >
              Attiva Notifiche
            </button>
          )}
        </div>

        {notificationStatus === 'granted' && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Verifica il funzionamento con una notifica di prova
            </span>
            <button
              onClick={() => notificationService.testNotification()}
              className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
            >
              Invia notifica test 💌
            </button>
          </div>
        )}
      </div>

      {/* 3. BACKUP, CONDIVISIONE & RESET */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Backup & Ripristino Dati
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Esporta o importa tutti gli impegni in formato file JSON
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExportData}
            className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3 transition-colors"
          >
            <Download className="w-4 h-4 text-purple-600" />
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-white">Esporta Backup</p>
              <p className="text-[11px] text-slate-400">Scarica file .json con tutti i dati</p>
            </div>
          </button>

          <label className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3 transition-colors cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-600" />
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-white">Importa Backup</p>
              <p className="text-[11px] text-slate-400">Ripristina da un file .json precedente</p>
            </div>
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400">Ripristina Dati Iniziali</p>
            <p className="text-[11px] text-slate-400">Torna agli impegni demo iniziali di Mattia e Alessia</p>
          </div>
          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
