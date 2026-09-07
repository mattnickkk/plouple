import type { Activity } from '../types';

class NotificationService {
  public isSupported(): boolean {
    return 'Notification' in window;
  }

  public getPermissionStatus(): NotificationPermission {
    if (!this.isSupported()) return 'denied';
    return Notification.permission;
  }

  public async requestPermission(): Promise<boolean> {
    if (!this.isSupported()) {
      alert('Le notifiche push non sono supportate su questo browser.');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Errore richiesta permessi notifica:', error);
      return false;
    }
  }

  public async sendNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (!this.isSupported()) return;

    if (Notification.permission === 'granted') {
      try {
        // Se il service worker è attivo, usiamo showNotification per la vera UX PWA
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready;
          if (registration && registration.showNotification) {
            await registration.showNotification(title, {
              icon: '/pwa-192x192.png',
              badge: '/favicon.svg',
              ...options,
            });
            return;
          }
        }

        // Fallback su Notification standard
        new Notification(title, {
          icon: '/pwa-192x192.png',
          ...options,
        });
      } catch (err) {
        console.warn('Errore invio notifica:', err);
      }
    }
  }

  public testNotification(): void {
    this.sendNotification('Plouple — Notifica di Coppia 💖', {
      body: 'Le notifiche push sono attive e sincronizzate tra Mattia e Alessia!',
      tag: 'plouple-test',
    });
  }

  public notifyActivityDue(activity: Activity): void {
    const owner = activity.assignee === 'mattia' ? 'Mattia' : activity.assignee === 'alessia' ? 'Alessia' : 'Insieme';
    this.sendNotification(`Promemoria: ${activity.title}`, {
      body: `(${owner}) alle ${activity.time || 'oggi'} • ${activity.description || 'Controlla i dettagli su Plouple'}`,
      tag: `activity-${activity.id}`,
    });
  }
}

export const notificationService = new NotificationService();
