import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import type { Firestore, Unsubscribe } from 'firebase/firestore';
import type { Activity } from '../types';

class FirebaseService {
  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private unsubscribeSnapshot: Unsubscribe | null = null;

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

      this.db = getFirestore(this.app);
      return true;
    } catch (err) {
      console.error('Inizializzazione Firebase fallita:', err);
      return false;
    }
  }

  public isConfigured(): boolean {
    return this.db !== null;
  }

  public subscribeToCoupleActivities(
    coupleCode: string,
    onActivitiesUpdate: (activities: Activity[]) => void
  ): boolean {
    if (!this.db) return false;

    try {
      if (this.unsubscribeSnapshot) {
        this.unsubscribeSnapshot();
      }

      const activitiesCol = collection(this.db, 'couples', coupleCode, 'activities');
      this.unsubscribeSnapshot = onSnapshot(activitiesCol, (snapshot) => {
        const activities: Activity[] = [];
        snapshot.forEach((d) => {
          activities.push(d.data() as Activity);
        });
        onActivitiesUpdate(activities);
      }, (err) => {
        console.warn('Errore listener Firestore:', err);
      });

      return true;
    } catch (e) {
      console.error('Errore subscribe Firestore:', e);
      return false;
    }
  }

  public async syncActivity(coupleCode: string, activity: Activity): Promise<void> {
    if (!this.db) return;
    try {
      const docRef = doc(this.db, 'couples', coupleCode, 'activities', activity.id);
      await setDoc(docRef, activity, { merge: true });
    } catch (e) {
      console.error('Errore salvataggio Firebase:', e);
    }
  }

  public async removeActivity(coupleCode: string, activityId: string): Promise<void> {
    if (!this.db) return;
    try {
      const docRef = doc(this.db, 'couples', coupleCode, 'activities', activityId);
      await deleteDoc(docRef);
    } catch (e) {
      console.error('Errore eliminazione Firebase:', e);
    }
  }

  public disconnect(): void {
    if (this.unsubscribeSnapshot) {
      this.unsubscribeSnapshot();
      this.unsubscribeSnapshot = null;
    }
  }
}

export const firebaseService = new FirebaseService();
