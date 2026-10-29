import { ClassSession } from '../types';
import {
  getStoredClassNotificationsEnabled,
  getStoredClassNotificationMinutes,
  getStoredClassNotificationSoundEnabled,
  getStoredNotifiedClasses,
  saveStoredNotifiedClasses
} from './storage';
import { getMinutesUntilClass } from '../utils/timeUtils';

export interface InAppClassAlert {
  id: string;
  classId: string;
  subject: string;
  subjectCode?: string;
  classroom: string;
  faculty: string;
  startTime: string;
  endTime: string;
  minutesRemaining: number;
  timestamp: number;
}

type InAppAlertListener = (alert: InAppClassAlert) => void;

class NotificationService {
  private inAppListeners: Set<InAppAlertListener> = new Set();
  private audioCtx: AudioContext | null = null;

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  /**
   * Returns true if running in an iOS/iPadOS browser tab where Apple requires
   * "Add to Home Screen" (Standalone mode, iOS 16.4+) before exposing Web Push Notifications.
   */
  public isIOSRequiringHomeScreenForPush(): boolean {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    return isIOS && !isStandalone && !('Notification' in window);
  }

  public getPermission(): NotificationPermission {
    if (!this.isSupported()) return 'denied';
    return Notification.permission;
  }

  public async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported()) return 'denied';
    try {
      const perm = await Notification.requestPermission();
      return perm;
    } catch (err) {
      console.warn('Error requesting notification permission:', err);
      return 'denied';
    }
  }

  public subscribeInApp(listener: InAppAlertListener): () => void {
    this.inAppListeners.add(listener);
    return () => {
      this.inAppListeners.delete(listener);
    };
  }

  /**
   * Synthesizes a subtle, pleasant 2-tone college bell chime using HTML5 Web Audio API.
   * No external mp3 file required.
   */
  public playChime(): void {
    if (typeof window === 'undefined') return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      // Note 1: E5 (659.25 Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      // Note 2: A5 (880 Hz) - slightly higher confirmation chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.15);
      gain2.gain.setValueAtTime(0.15, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.65);
    } catch (e) {
      // Audio playback might be restricted if user hasn't interacted with page yet
    }
  }

  public vibrate(): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([180, 80, 220]);
      } catch {}
    }
  }

  /**
   * Dispatches a class reminder via System Push Notification and/or In-App Alert banner.
   */
  public async triggerClassNotification(
    session: ClassSession,
    minutesRemaining: number
  ): Promise<boolean> {
    const isSoundEnabled = getStoredClassNotificationSoundEnabled();
    if (isSoundEnabled) {
      this.playChime();
    }
    this.vibrate();

    // 1. Dispatch In-App Banner for active viewport sessions
    const displaySubject = session.fullSubjectName || session.subject;
    const alertData: InAppClassAlert = {
      id: `alert-${session.id}-${Date.now()}`,
      classId: session.id,
      subject: displaySubject,
      subjectCode: session.subjectCode,
      classroom: session.classroom,
      faculty: session.faculty,
      startTime: session.startTime,
      endTime: session.endTime,
      minutesRemaining,
      timestamp: Date.now()
    };

    this.inAppListeners.forEach((listener) => {
      try {
        listener(alertData);
      } catch {}
    });

    // 2. Dispatch System / OS Push Notification
    if (this.isSupported() && Notification.permission === 'granted') {
      const title = `🔔 Class in ${minutesRemaining} mins: ${displaySubject}`;
      const options: any = {
        body: `Starts at ${session.startTime} in ${session.classroom} · Faculty: ${session.faculty}`,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `class-${session.id}`,
        renotify: true,
        data: {
          classId: session.id,
          startTime: session.startTime,
          classroom: session.classroom
        }
      };

      try {
        // Prefer service worker showNotification if available (works even in background)
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration();
          if (registration && 'showNotification' in registration) {
            await registration.showNotification(title, options);
            return true;
          }
        }

        // Fallback to window Notification
        new Notification(title, options);
        return true;
      } catch (err) {
        console.warn('System notification dispatch notice:', err);
      }
    }

    return true;
  }

  /**
   * Runs the check for today's classes and triggers reminder 20 minutes before each class starts.
   */
  public checkAndTriggerReminders(
    todayClasses: ClassSession[],
    currentTimeStr: string,
    dateString: string
  ): void {
    const isEnabled = getStoredClassNotificationsEnabled();
    if (!isEnabled || !todayClasses || todayClasses.length === 0) return;

    const reminderThresholdMinutes = getStoredClassNotificationMinutes() || 20;
    const notifiedMap = getStoredNotifiedClasses();
    let hasNewNotification = false;

    for (const cls of todayClasses) {
      const minutesRemaining = getMinutesUntilClass(cls.startTime, currentTimeStr);

      // Trigger if class starts within the threshold (e.g. <= 20 mins) and has NOT started yet (>= 0 mins)
      if (minutesRemaining <= reminderThresholdMinutes && minutesRemaining >= 0) {
        const notificationKey = `${dateString}_${cls.id}_${cls.startTime}`;

        if (!notifiedMap[notificationKey]) {
          // Send notification!
          this.triggerClassNotification(cls, Math.max(1, minutesRemaining));
          notifiedMap[notificationKey] = Date.now();
          hasNewNotification = true;
        }
      }
    }

    if (hasNewNotification) {
      // Clean up records older than 3 days to keep storage lean
      const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000;
      const cleaned: Record<string, number> = {};
      Object.entries(notifiedMap).forEach(([k, ts]) => {
        if (ts > threeDaysAgo) {
          cleaned[k] = ts;
        }
      });
      saveStoredNotifiedClasses(cleaned);
    }
  }

  /**
   * Sends an immediate test notification so the user can verify sound, vibration & push prompt.
   */
  public async sendTestNotification(): Promise<boolean> {
    const sampleClass: ClassSession = {
      id: 'test-class-sample',
      division: 'E',
      day: 'Today',
      startTime: '11:30',
      endTime: '13:00',
      subject: 'Marketing Management II',
      subjectCode: 'MKTG502',
      classroom: 'L05',
      faculty: 'Prof. Sunita Rao',
      sessionType: 'Core Lecture'
    };

    return this.triggerClassNotification(sampleClass, 20);
  }
}

export const notificationService = new NotificationService();
