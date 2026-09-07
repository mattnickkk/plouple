import type { Activity, CoupleSettings } from '../types';
import { INITIAL_ACTIVITIES, INITIAL_SETTINGS } from '../utils/initialData';
import { firebaseService } from './firebaseService';
import { DEFAULT_FIREBASE_CONFIG } from './firebaseConfig';

const ACTIVITIES_STORAGE_KEY = 'plouple_activities_v1';
const SETTINGS_STORAGE_KEY = 'plouple_settings_v1';

export class StorageService {
  private static instance: StorageService;
  private listeners: Array<() => void> = [];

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
        return { ...INITIAL_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Errore lettura settings:', e);
    }
    return INITIAL_SETTINGS;
  }

  public saveSettings(settings: CoupleSettings): void {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      if (settings.firebaseConfig) {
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
    let updated: Activity[];

    if (index >= 0) {
      updated = [...activities];
      updated[index] = { ...activity, updatedAt: new Date().toISOString() };
    } else {
      updated = [activity, ...activities];
    }

    this.saveActivitiesLocally(updated);

    const effectiveCode = this.getEffectiveCoupleCode();
    if (firebaseService.isConfigured() && effectiveCode) {
      await firebaseService.syncActivity(effectiveCode, activity);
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

  private getEffectiveCoupleCode(): string {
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
      const success = firebaseService.initialize(configToUse);
      if (success && coupleCodeToUse) {
        firebaseService.subscribeToCoupleActivities(coupleCodeToUse, (remoteActivities) => {
          if (remoteActivities && remoteActivities.length > 0) {
            this.saveActivitiesLocally(remoteActivities);
          }
        });
      }
    }
  }
}

export const storageService = StorageService.getInstance();
