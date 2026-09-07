import type { Activity, CoupleSettings } from '../types';
import { INITIAL_ACTIVITIES, INITIAL_SETTINGS } from '../utils/initialData';
import { firebaseService } from './firebaseService';
import { DEFAULT_FIREBASE_CONFIG } from './firebaseConfig';

const ACTIVITIES_STORAGE_KEY = 'plouple_activities_v1';
const SETTINGS_STORAGE_KEY = 'plouple_settings_v1';

export class StorageService {
  private static instance: StorageService;
  private listeners: Array<() => void> = [];
  private currentSubscribedCode: string | null = null;

  private constructor() {
    this.initFirebaseIfConfigured();
  }

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  public getSettings(): CoupleSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed: CoupleSettings = { ...INITIAL_SETTINGS, ...JSON.parse(stored) };
        // Migra vecchi codici coppia o codici vuoti verso il codice condiviso standard
        if (!parsed.coupleCode || parsed.coupleCode === 'mattia-alessia') {
          parsed.coupleCode = 'mattia-alessia-2026';
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch (e) {
      console.error('Errore lettura settings:', e);
    }
    return INITIAL_SETTINGS;
  }

  public saveSettings(settings: CoupleSettings): void {
    try {
      const oldCode = this.getEffectiveCoupleCode();
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      const newCode = this.getEffectiveCoupleCode();

      // Se il codice spazio di coppia è cambiato, riconnetti il listener cloud
      if (oldCode !== newCode || !this.currentSubscribedCode) {
        this.initFirebaseIfConfigured();
      }
      this.notify();
    } catch (e) {
      console.error('Errore salvataggio settings:', e);
    }
  }

  public getActivities(): Activity[] {
    try {
      const stored = localStorage.getItem(ACTIVITIES_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Errore lettura attività:', e);
    }
    this.saveActivitiesLocally(INITIAL_ACTIVITIES);
    return INITIAL_ACTIVITIES;
  }

  private saveActivitiesLocally(activities: Activity[]): void {
    try {
      localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(activities));
      this.notify();
    } catch (e) {
      console.error('Errore scrittura attività:', e);
    }
  }

  public async saveActivity(activity: Activity): Promise<void> {
    const activities = this.getActivities();
    const index = activities.findIndex(a => a.id === activity.id);
    const updatedAct: Activity = {
      ...activity,
      updatedAt: new Date().toISOString()
    };

    let updatedList: Activity[];
    if (index >= 0) {
      updatedList = [...activities];
      updatedList[index] = updatedAct;
    } else {
      updatedList = [updatedAct, ...activities];
    }

    this.saveActivitiesLocally(updatedList);

    const effectiveCode = this.getEffectiveCoupleCode();
    if (firebaseService.isConfigured() && effectiveCode) {
      await firebaseService.syncActivity(effectiveCode, updatedAct);
    }
  }

  public async deleteActivity(activityId: string): Promise<void> {
    const activities = this.getActivities();
    const updated = activities.filter(a => a.id !== activityId);
    this.saveActivitiesLocally(updated);

    const effectiveCode = this.getEffectiveCoupleCode();
    if (firebaseService.isConfigured() && effectiveCode) {
      await firebaseService.removeActivity(effectiveCode, activityId);
    }
  }

  public async toggleActivityStatus(activityId: string): Promise<Activity | null> {
    const activities = this.getActivities();
    const act = activities.find(a => a.id === activityId);
    if (!act) return null;

    const newStatus = act.status === 'completed' ? 'todo' : 'completed';
    const updatedAct: Activity = {
      ...act,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };

    await this.saveActivity(updatedAct);
    return updatedAct;
  }

  public async toggleSubtask(activityId: string, subtaskId: string): Promise<void> {
    const activities = this.getActivities();
    const act = activities.find(a => a.id === activityId);
    if (!act) return;

    const updatedSubtasks = act.subtasks.map(st => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    const allCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every(st => st.completed);

    const updatedAct: Activity = {
      ...act,
      subtasks: updatedSubtasks,
      status: allCompleted ? 'completed' : act.status,
      completedAt: allCompleted && act.status !== 'completed' ? new Date().toISOString() : act.completedAt,
      updatedAt: new Date().toISOString(),
    };

    await this.saveActivity(updatedAct);
  }

  public async forceCloudSync(): Promise<boolean> {
    const effectiveCode = this.getEffectiveCoupleCode();
    if (!firebaseService.isConfigured() || !effectiveCode) return false;
    const local = this.getActivities();
    return await firebaseService.batchSyncActivities(effectiveCode, local);
  }

  public exportDataJson(): string {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      activities: this.getActivities(),
    };
    return JSON.stringify(data, null, 2);
  }

  public importDataJson(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (Array.isArray(data.activities)) {
        this.saveActivitiesLocally(data.activities);
        if (data.settings) {
          this.saveSettings({ ...this.getSettings(), ...data.settings });
        }
        this.forceCloudSync();
        return true;
      }
      return false;
    } catch (e) {
      console.error('Errore import JSON:', e);
      return false;
    }
  }

  public resetToDefault(): void {
    localStorage.removeItem(ACTIVITIES_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    this.saveActivitiesLocally(INITIAL_ACTIVITIES);
    this.saveSettings(INITIAL_SETTINGS);
    this.forceCloudSync();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach(l => l());
  }

  private getEnvFirebaseConfig(): Record<string, string> | null {
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
    if (apiKey && projectId) {
      return {
        apiKey,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
        projectId,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
      };
    }
    return null;
  }

  public getEffectiveCoupleCode(): string {
    const settings = this.getSettings();
    return settings.coupleCode || import.meta.env.VITE_COUPLE_CODE || 'mattia-alessia-2026';
  }

  private initFirebaseIfConfigured(): void {
    const settings = this.getSettings();
    const envConfig = this.getEnvFirebaseConfig();
    const configToUse = (settings.firebaseConfig && settings.firebaseConfig.apiKey) 
      ? (settings.firebaseConfig as unknown as Record<string, string>) 
      : (envConfig || DEFAULT_FIREBASE_CONFIG);

    const coupleCodeToUse = this.getEffectiveCoupleCode();

    if (configToUse && configToUse.apiKey) {
      const initialized = firebaseService.initialize(configToUse);
      if (initialized && coupleCodeToUse) {
        this.currentSubscribedCode = coupleCodeToUse;
        firebaseService.subscribeToCoupleActivities(coupleCodeToUse, async (remoteActivities, isInitialEmpty) => {
          if (isInitialEmpty) {
            // Se il database cloud è vuoto al primo avvio, effettua il seed con le attività locali
            const localActs = this.getActivities();
            if (localActs.length > 0) {
              await firebaseService.batchSyncActivities(coupleCodeToUse, localActs);
            }
          } else {
            // Ricevute attività aggiornate dal cloud (modificate da Mattia o Alessia)
            this.saveActivitiesLocally(remoteActivities);
          }
        });
      }
    }
  }
}

export const storageService = StorageService.getInstance();
