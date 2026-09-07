import React, { useState } from 'react';
import type { CoupleSettings } from '../types';
import { notificationService } from '../services/notificationService';
import { storageService } from '../services/storageService';
import { 
  Users, 
  Bell, 
  Cloud, 
  Download, 
  Upload, 
  RotateCcw, 
  Check, 
  ShieldCheck,
  Key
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
  const [showFirebaseModal, setShowFirebaseModal] = useState(false);
  const [firebaseJson, setFirebaseJson] = useState(
    settings.firebaseConfig ? JSON.stringify(settings.firebaseConfig, null, 2) : ''
  );
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState<NotificationPermission>(
    notificationService.getPermissionStatus()
  );

  const handleSaveProfiles = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      partner1Name: partner1.trim() || 'Mattia',
      partner2Name: partner2.trim() || 'Alessia',
      coupleCode: coupleCode.trim().toLowerCase() || 'mattia-alessia',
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

  const handleSaveFirebase = () => {
    try {
      if (!firebaseJson.trim()) {
        onUpdateSettings({ ...settings, firebaseConfig: undefined });
        setShowFirebaseModal(false);
        return;
      }
      const parsed = JSON.parse(firebaseJson);
      onUpdateSettings({ ...settings, firebaseConfig: parsed });
      setShowFirebaseModal(false);
      alert('Configurazione Firebase salvata! Il database cloud è attivo.');
      window.location.reload();
    } catch {
      alert('JSON di Firebase non valido. Incolla l\'oggetto firebaseConfig completo della console Firebase.');
    }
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

      {/* 3. SINCRONIZZAZIONE FIREBASE FIRESTORE CLOUD */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Database Realtime (Firebase Cloud)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sincronizza in tempo reale tra i due telefoni con Firestore
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowFirebaseModal(!showFirebaseModal)}
            className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold hover:bg-blue-100 transition-colors"
          >
            {settings.firebaseConfig ? 'Modifica Config' : 'Configura Cloud'}
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          L'app funziona già al 100% offline con memoria locale. Per sincronizzare live i dati tra due diversi telefoni ovunque voi siate, basta incollare la configurazione di un progetto Firebase (gratuito).
        </p>

        {showFirebaseModal && (
          <div className="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Incolla JSON configurazione Firebase (firebaseConfig)
            </label>
            <textarea
              rows={5}
              value={firebaseJson}
              onChange={(e) => setFirebaseJson(e.target.value)}
              placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "...",\n  "projectId": "...",\n  "appId": "..."\n}`}
              className="w-full px-3 py-2 rounded-xl font-mono text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowFirebaseModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={handleSaveFirebase}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold shadow-sm"
              >
                Salva & Attiva Cloud
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. BACKUP, CONDIVISIONE & RESET */}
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
