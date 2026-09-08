import type { Activity, CoupleSettings, DailyTodo, Assignee } from '../types';
import { INITIAL_SETTINGS } from '../utils/initialData';
import { firebaseService } from './firebaseService';
import { DEFAULT_FIREBASE_CONFIG } from './firebaseConfig';

export function isLegacyMockId(id: string): boolean {
  return /^(mat|ale|both)-\d+$/.test(id);
}

const ACTIVITIES_STORAGE_KEY = 'plouple_activities_v1';
const SETTINGS_STORAGE_KEY = 'plouple_settings_v1';
const TODOS_STORAGE_KEY = 'plouple_todos_v1';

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

      // Sincronizza anche i profili sul documento cloud Firestore se configurato
      if (firebaseService.isConfigured() && newCode) {
        firebaseService.syncCoupleSettings(newCode, {
          coupleName: settings.coupleName,
          partner1Name: settings.partner1Name,
          partner2Name: settings.partner2Name,
        });
      }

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
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Rimuove immediatamente qualsiasi vecchio residuo di dati prova/demo
          const cleanActivities = parsed.filter(a => a && a.id && !isLegacyMockId(a.id));
          if (cleanActivities.length !== parsed.length) {
            this.saveActivitiesLocally(cleanActivities);
          }
          return cleanActivities;
        }
      }
    } catch (e) {
      console.error('Errore lettura attività:', e);
    }
    // Nessun dato fittizio/prova: se vuoto, restituisce array vuoto
    return [];
  }

  private saveActivitiesLocally(activities: Activity[]): void {
    try {
      // Assicura che nessun vecchio ID demo venga mai salvato in memoria
      const filtered = activities.filter(a => a && a.id && !isLegacyMockId(a.id));
      localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(filtered));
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

  // --- GESTIONE TO-DO GIORNALIERI (TASK MINORI) ---

  public getTodos(): DailyTodo[] {
    try {
      const stored = localStorage.getItem(TODOS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Errore lettura todos:', e);
    }
    return [];
  }

  private saveTodosLocally(todos: DailyTodo[]): void {
    try {
      localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos));
      this.notify();
    } catch (e) {
      console.error('Errore scrittura todos:', e);
    }
  }

  public async saveTodo(todo: DailyTodo): Promise<void> {
    const todos = this.getTodos();
    const index = todos.findIndex(t => t.id === todo.id);
    let updated: DailyTodo[];
    if (index >= 0) {
      updated = [...todos];
      updated[index] = todo;
    } else {
      updated = [todo, ...todos];
    }
    this.saveTodosLocally(updated);

    if (firebaseService.isConfigured()) {
      const coupleCode = this.getEffectiveCoupleCode();
      if (coupleCode) {
        firebaseService.syncTodo(coupleCode, todo);
      }
    }
  }

  public async toggleTodo(id: string): Promise<DailyTodo | null> {
    const todos = this.getTodos();
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) return null;

    const current = todos[index];
    const completed = !current.completed;
    const updatedTodo: DailyTodo = {
      ...current,
      completed,
      completedAt: completed ? new Date().toISOString() : undefined,
    };

    const updated = [...todos];
    updated[index] = updatedTodo;
    this.saveTodosLocally(updated);

    if (firebaseService.isConfigured()) {
      const coupleCode = this.getEffectiveCoupleCode();
      if (coupleCode) {
        firebaseService.syncTodo(coupleCode, updatedTodo);
      }
    }

    return updatedTodo;
  }

  public async deleteTodo(id: string): Promise<void> {
    const todos = this.getTodos();
    const updated = todos.filter(t => t.id !== id);
    this.saveTodosLocally(updated);

    if (firebaseService.isConfigured()) {
      const coupleCode = this.getEffectiveCoupleCode();
      if (coupleCode) {
        firebaseService.removeTodo(coupleCode, id);
      }
    }
  }

  public async clearCompletedTodos(assignee?: Assignee): Promise<void> {
    const todos = this.getTodos();
    const toRemove = todos.filter(t => t.completed && (!assignee || t.assignee === assignee));
    const remaining = todos.filter(t => !t.completed || (assignee && t.assignee !== assignee));
    this.saveTodosLocally(remaining);

    if (firebaseService.isConfigured()) {
      const coupleCode = this.getEffectiveCoupleCode();
      if (coupleCode) {
        for (const t of toRemove) {
          firebaseService.removeTodo(coupleCode, t.id);
        }
      }
    }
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
      todos: this.getTodos(),
    };
    return JSON.stringify(data, null, 2);
  }

  public importDataJson(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (Array.isArray(data.activities)) {
        const cleanActs = data.activities.filter((a: Activity) => a && a.id && !isLegacyMockId(a.id));
        this.saveActivitiesLocally(cleanActs);
        if (Array.isArray(data.todos)) {
          this.saveTodosLocally(data.todos);
        }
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
    localStorage.removeItem(TODOS_STORAGE_KEY);
    this.saveActivitiesLocally([]);
    this.saveTodosLocally([]);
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

        // 1. Sincronizzazione impostazioni condivise (nomi partner, nome coppia)
        firebaseService.subscribeToCoupleSettings(coupleCodeToUse, (cloudSettings) => {
          const current = this.getSettings();
          let changed = false;
          const updated = { ...current };

          if (cloudSettings.coupleName && cloudSettings.coupleName !== current.coupleName) {
            updated.coupleName = cloudSettings.coupleName;
            changed = true;
          }
          if (cloudSettings.partner1Name && cloudSettings.partner1Name !== current.partner1Name) {
            updated.partner1Name = cloudSettings.partner1Name;
            changed = true;
          }
          if (cloudSettings.partner2Name && cloudSettings.partner2Name !== current.partner2Name) {
            updated.partner2Name = cloudSettings.partner2Name;
            changed = true;
          }

          if (changed) {
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
            this.notify();
          }
        });

        // 2. Sincronizzazione attività reali
        firebaseService.subscribeToCoupleActivities(coupleCodeToUse, async (remoteActivities, isInitialEmpty) => {
          if (isInitialEmpty) {
            // Se il database cloud è vuoto al primo avvio, effettua il sync con sole attività reali locali
            const localActs = this.getActivities().filter(a => !isLegacyMockId(a.id));
            if (localActs.length > 0) {
              await firebaseService.batchSyncActivities(coupleCodeToUse, localActs);
            }
          } else {
            // Ricevute attività aggiornate dal cloud (modificate da Mattia o Alessia)
            const cleanRemote = remoteActivities.filter(a => a && a.id && !isLegacyMockId(a.id));
            this.saveActivitiesLocally(cleanRemote);
          }
        });

        // 3. Sincronizzazione to-do giornalieri (commissioni minori di coppia)
        firebaseService.subscribeToCoupleTodos(coupleCodeToUse, (remoteTodos) => {
          this.saveTodosLocally(remoteTodos || []);
        });
      }
    }
  }
}

export const storageService = StorageService.getInstance();

