import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  writeBatch,
  onSnapshot 
} from 'firebase/firestore';
import type { Firestore, Unsubscribe } from 'firebase/firestore';
import type { Activity, DailyTodo } from '../types';

export type SyncStatus = 'connected' | 'syncing' | 'offline' | 'error';

/**
 * Sanitizza un oggetto per Firestore rimuovendo tutti i valori `undefined`
 * che causerebbero l'errore "Unsupported field value: undefined" in setDoc/writeBatch.
 */
function sanitizeForFirestore<T>(data: T): Record<string, unknown> {
  return JSON.parse(JSON.stringify(data));
}

class FirebaseService {
  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private unsubscribeSnapshot: Unsubscribe | null = null;
  private unsubscribeSettingsSnapshot: Unsubscribe | null = null;
  private unsubscribeTodosSnapshot: Unsubscribe | null = null;
  private syncStatus: SyncStatus = 'offline';
  private statusListeners: Array<(status: SyncStatus) => void> = [];

  public initialize(config: Record<string, string>): boolean {
    try {
      if (!config.apiKey || !config.projectId) {
        return false;
      }

      if (getApps().length === 0) {
        this.app = initializeApp(config);
      } else {
        this.app = getApps()[0];
      }

      // Abilita la persistenza offline in IndexedDB multi-tab per garantire che
      // i dati reali non vadano mai persi anche dopo push del codice o riavvii del browser
      try {
        this.db = initializeFirestore(this.app, {
          localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
        });
      } catch {
        // Fallback su getFirestore se già inizializzato o se IndexedDB non è supportato
        this.db = getFirestore(this.app);
      }

      this.setStatus('syncing');
      return true;
    } catch (err) {
      console.error('Inizializzazione Firebase fallita:', err);
      this.setStatus('error');
      return false;
    }
  }

  public isConfigured(): boolean {
    return this.db !== null;
  }

  public getSyncStatus(): SyncStatus {
    return this.syncStatus;
  }

  public onStatusChange(callback: (status: SyncStatus) => void): () => void {
    this.statusListeners.push(callback);
    callback(this.syncStatus);
    return () => {
      this.statusListeners = this.statusListeners.filter(cb => cb !== callback);
    };
  }

  private setStatus(status: SyncStatus): void {
    this.syncStatus = status;
    this.statusListeners.forEach(cb => cb(status));
  }

  public subscribeToCoupleActivities(
    coupleCode: string,
    onActivitiesUpdate: (activities: Activity[], isInitialEmpty: boolean) => void
  ): boolean {
    if (!this.db) {
      this.setStatus('offline');
      return false;
    }

    try {
      if (this.unsubscribeSnapshot) {
        this.unsubscribeSnapshot();
      }

      const activitiesCol = collection(this.db, 'couples', coupleCode, 'activities');
      let isFirstEmission = true;

      this.unsubscribeSnapshot = onSnapshot(activitiesCol, (snapshot) => {
        const activities: Activity[] = [];
        snapshot.forEach((d) => {
          activities.push(d.data() as Activity);
        });

        const isInitialEmpty = isFirstEmission && snapshot.empty;
        isFirstEmission = false;

        this.setStatus('connected');
        onActivitiesUpdate(activities, isInitialEmpty);
      }, (err) => {
        console.error('Errore listener Firestore:', err);
        this.setStatus('error');
      });

      return true;
    } catch (e) {
      console.error('Errore subscribe Firestore:', e);
      this.setStatus('error');
      return false;
    }
  }

  public async syncActivity(coupleCode: string, activity: Activity): Promise<boolean> {
    if (!this.db) return false;
    try {
      this.setStatus('syncing');
      const docRef = doc(this.db, 'couples', coupleCode, 'activities', activity.id);
      const cleanData = sanitizeForFirestore(activity);
      await setDoc(docRef, cleanData);
      this.setStatus('connected');
      return true;
    } catch (e) {
      console.error('Errore salvataggio Firebase:', e);
      this.setStatus('error');
      return false;
    }
  }

  public async batchSyncActivities(coupleCode: string, activities: Activity[]): Promise<boolean> {
    if (!this.db || activities.length === 0) return false;
    try {
      this.setStatus('syncing');
      const batch = writeBatch(this.db);
      activities.forEach((act) => {
        const docRef = doc(this.db!, 'couples', coupleCode, 'activities', act.id);
        const cleanData = sanitizeForFirestore(act);
        batch.set(docRef, cleanData);
      });
      await batch.commit();
      this.setStatus('connected');
      return true;
    } catch (e) {
      console.error('Errore batch sync Firebase:', e);
      this.setStatus('error');
      return false;
    }
  }

  public async removeActivity(coupleCode: string, activityId: string): Promise<boolean> {
    if (!this.db) return false;
    try {
      this.setStatus('syncing');
      const docRef = doc(this.db, 'couples', coupleCode, 'activities', activityId);
      await deleteDoc(docRef);
      this.setStatus('connected');
      return true;
    } catch (e) {
      console.error('Errore eliminazione Firebase:', e);
      this.setStatus('error');
      return false;
    }
  }

  public subscribeToCoupleSettings(
    coupleCode: string,
    onSettingsUpdate: (data: { coupleName?: string; partner1Name?: string; partner2Name?: string }) => void
  ): boolean {
    if (!this.db) return false;
    try {
      if (this.unsubscribeSettingsSnapshot) {
        this.unsubscribeSettingsSnapshot();
      }

      const docRef = doc(this.db, 'couples', coupleCode);
      this.unsubscribeSettingsSnapshot = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          onSettingsUpdate({
            coupleName: data.coupleName,
            partner1Name: data.partner1Name,
            partner2Name: data.partner2Name,
          });
        }
      }, (err) => {
        console.warn('Errore listener Firestore impostazioni di coppia:', err);
      });

      return true;
    } catch (e) {
      console.warn('Errore subscribe couple settings:', e);
      return false;
    }
  }

  public async syncCoupleSettings(
    coupleCode: string,
    settingsData: { coupleName?: string; partner1Name?: string; partner2Name?: string }
  ): Promise<boolean> {
    if (!this.db) return false;
    try {
      const docRef = doc(this.db, 'couples', coupleCode);
      const cleanData = sanitizeForFirestore({
        ...settingsData,
        coupleCode,
        updatedAt: new Date().toISOString(),
      });
      await setDoc(docRef, cleanData, { merge: true });
      return true;
    } catch (e) {
      console.warn('Errore salvataggio impostazioni di coppia su Firestore:', e);
      return false;
    }
  }

  public subscribeToCoupleTodos(
    coupleCode: string,
    onTodosUpdate: (todos: DailyTodo[]) => void
  ): boolean {
    if (!this.db) {
      return false;
    }

    try {
      if (this.unsubscribeTodosSnapshot) {
        this.unsubscribeTodosSnapshot();
      }

      const todosCol = collection(this.db, 'couples', coupleCode, 'todos');
      this.unsubscribeTodosSnapshot = onSnapshot(todosCol, (snapshot) => {
        const todos: DailyTodo[] = [];
        snapshot.forEach((d) => {
          todos.push(d.data() as DailyTodo);
        });
        onTodosUpdate(todos);
      }, (err) => {
        console.error('Errore listener Firestore todos:', err);
      });

      return true;
    } catch (e) {
      console.error('Errore subscribe Firestore todos:', e);
      return false;
    }
  }

  public async syncTodo(coupleCode: string, todo: DailyTodo): Promise<boolean> {
    if (!this.db) return false;
    try {
      const docRef = doc(this.db, 'couples', coupleCode, 'todos', todo.id);
      const cleanData = sanitizeForFirestore(todo);
      await setDoc(docRef, cleanData);
      return true;
    } catch (e) {
      console.error('Errore salvataggio Todo Firebase:', e);
      return false;
    }
  }

  public async removeTodo(coupleCode: string, todoId: string): Promise<boolean> {
    if (!this.db) return false;
    try {
      const docRef = doc(this.db, 'couples', coupleCode, 'todos', todoId);
      await deleteDoc(docRef);
      return true;
    } catch (e) {
      console.error('Errore eliminazione Todo Firebase:', e);
      return false;
    }
  }

  public disconnect(): void {
    if (this.unsubscribeSnapshot) {
      this.unsubscribeSnapshot();
      this.unsubscribeSnapshot = null;
    }
    if (this.unsubscribeSettingsSnapshot) {
      this.unsubscribeSettingsSnapshot();
      this.unsubscribeSettingsSnapshot = null;
    }
    if (this.unsubscribeTodosSnapshot) {
      this.unsubscribeTodosSnapshot();
      this.unsubscribeTodosSnapshot = null;
    }
    this.setStatus('offline');
  }
}

export const firebaseService = new FirebaseService();
