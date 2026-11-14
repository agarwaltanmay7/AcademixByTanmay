import { doc, getDoc, getDocFromServer, onSnapshot, setDoc, deleteDoc, Unsubscribe } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AcademicYear,
  AttendanceRecord,
  CloudUserAccount,
  StudentTask
} from '../types';
import { Division } from '../config/appConfig';
import {
  getOrCreateDeviceId,
  getStoredAttendance,
  getStoredDivision,
  getStoredGroup,
  getStoredStudentName,
  getStoredTasks,
  getStoredTheme,
  getStoredYear,
  saveStoredAttendance,
  saveStoredDivision,
  saveStoredGroup,
  saveStoredStudentName,
  saveStoredTasks,
  saveStoredTheme,
  saveStoredYear
} from './storage';

export function emailToAccountId(email: string): string {
  const clean = email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  return `acct_${clean}`.slice(0, 120);
}

export function rosterToAccountId(division: string, group: string, studentName: string): string {
  const raw = `${division}_${group}_${studentName}`
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  return `roster_${raw}`.slice(0, 120);
}

export interface AccountSyncStatus {
  isConnected: boolean;
  isSyncing: boolean;
  accountId: string | null;
  linkedEmail: string | null;
  studentName: string | null;
  lastSyncedAt: string | null;
  syncedTasksCount: number;
  syncedAttendanceCount: number;
}

type AccountUpdateCallback = (payload: {
  tasks: StudentTask[];
  attendance: AttendanceRecord[];
  division?: Division;
  group?: string;
  studentName?: string;
  year?: AcademicYear;
  theme?: 'light' | 'dark' | 'system';
  updatedAt: string;
  fromRemoteDevice: boolean;
}) => void;

class AccountSyncService {
  private primaryUnsubscribe: Unsubscribe | null = null;
  private rosterUnsubscribe: Unsubscribe | null = null;
  private activeEmailId: string | null = null;
  private activeRosterId: string | null = null;
  private activeEmail: string | null = null;
  private activeStudentName: string | null = null;
  private lastKnownUpdatedAt: string = '';
  private lastSyncedDisplayTime: string | null = null;
  private isSyncingState: boolean = false;
  private isConnectedState: boolean = false;
  private callbacks: Set<AccountUpdateCallback> = new Set();
  private statusListeners: Set<(status: AccountSyncStatus) => void> = new Set();

  public onAccountDataUpdate(cb: AccountUpdateCallback): () => void {
    this.callbacks.add(cb);
    return () => {
      this.callbacks.delete(cb);
    };
  }

  public subscribeStatus(cb: (status: AccountSyncStatus) => void): () => void {
    this.statusListeners.add(cb);
    cb(this.getStatus());
    return () => {
      this.statusListeners.delete(cb);
    };
  }

  public getStatus(): AccountSyncStatus {
    const tasks = getStoredTasks();
    const attendance = getStoredAttendance();
    return {
      isConnected: this.isConnectedState,
      isSyncing: this.isSyncingState,
      accountId: this.activeEmailId || this.activeRosterId,
      linkedEmail: this.activeEmail,
      studentName: this.activeStudentName || getStoredStudentName(),
      lastSyncedAt: this.lastSyncedDisplayTime,
      syncedTasksCount: tasks.length,
      syncedAttendanceCount: attendance.length
    };
  }

  private notifyStatus(): void {
    const st = this.getStatus();
    this.statusListeners.forEach((listener) => {
      try {
        listener(st);
      } catch {}
    });
  }

  /**
   * Smart merge of two task arrays by task ID when initializing an account on a device,
   * so existing local tasks on a laptop are preserved and uploaded to the cloud.
   */
  private mergeInitialTasks(localTasks: StudentTask[], cloudTasks: StudentTask[]): StudentTask[] {
    const map = new Map<string, StudentTask>();
    for (const t of localTasks) {
      if (t && t.id) {
        map.set(t.id, t);
      }
    }
    for (const ct of cloudTasks) {
      if (ct && ct.id) {
        const existing = map.get(ct.id);
        if (!existing) {
          map.set(ct.id, ct);
        } else {
          const localTime = existing.updatedAt || existing.completedAt || existing.createdAt || '';
          const cloudTime = ct.updatedAt || ct.completedAt || ct.createdAt || '';
          if (cloudTime >= localTime) {
            map.set(ct.id, ct);
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
  }

  private mergeInitialAttendance(
    localRecords: AttendanceRecord[],
    cloudRecords: AttendanceRecord[]
  ): AttendanceRecord[] {
    if (!cloudRecords || cloudRecords.length === 0) return localRecords;
    if (!localRecords || localRecords.length === 0) return cloudRecords;

    const map = new Map<string, AttendanceRecord>();
    for (const r of localRecords) {
      if (r && r.subjectName) {
        map.set(r.subjectName.toLowerCase(), r);
      }
    }
    for (const cr of cloudRecords) {
      if (cr && cr.subjectName) {
        const key = cr.subjectName.toLowerCase();
        const existing = map.get(key);
        if (!existing || cr.totalClasses >= existing.totalClasses) {
          map.set(key, cr);
        }
      }
    }
    return Array.from(map.values());
  }

  /**
   * Connects real-time Firestore listeners for the user's account across devices.
   * Works via verified email AND/OR division + group + studentName roster identity.
   */
  public async connectAccount(params: {
    email?: string | null;
    division?: Division | null;
    group?: string | null;
    studentName?: string | null;
    year?: AcademicYear | null;
  }): Promise<void> {
    const emailId = params.email ? emailToAccountId(params.email) : null;
    const rosterId =
      params.division && params.group && params.studentName
        ? rosterToAccountId(params.division, params.group, params.studentName)
        : null;

    if (!emailId && !rosterId) {
      this.disconnect();
      return;
    }

    // Avoid duplicate re-subscription if already listening to exact same IDs
    if (
      emailId === this.activeEmailId &&
      rosterId === this.activeRosterId &&
      this.isConnectedState
    ) {
      return;
    }

    this.disconnect();
    this.activeEmailId = emailId;
    this.activeRosterId = rosterId;
    this.activeEmail = params.email || null;
    this.activeStudentName = params.studentName || null;
    this.isSyncingState = true;
    this.notifyStatus();

    const targetDocId = emailId || rosterId!;
    const path = `user_accounts/${targetDocId}`;

    try {
      // 1. Check cloud server first for existing account data (e.g. created on laptop, now opening on phone)
      let snap;
      try {
        snap = await getDocFromServer(doc(db, 'user_accounts', targetDocId));
      } catch {
        snap = await getDoc(doc(db, 'user_accounts', targetDocId));
      }

      // If primary email doc doesn't exist yet, check roster doc if available
      if ((!snap || !snap.exists()) && rosterId && rosterId !== targetDocId) {
        try {
          snap = await getDocFromServer(doc(db, 'user_accounts', rosterId));
        } catch {
          snap = await getDoc(doc(db, 'user_accounts', rosterId));
        }
      }

      const localTasks = getStoredTasks();
      const localAttendance = getStoredAttendance();

      if (snap && snap.exists()) {
        const cloudData = snap.data() as CloudUserAccount;
        const mergedTasks = this.mergeInitialTasks(
          localTasks,
          Array.isArray(cloudData.tasks) ? cloudData.tasks : []
        );
        const mergedAttendance = this.mergeInitialAttendance(
          localAttendance,
          Array.isArray(cloudData.attendance) ? cloudData.attendance : []
        );

        saveStoredTasks(mergedTasks);
        saveStoredAttendance(mergedAttendance);

        if (cloudData.division && !getStoredDivision()) {
          saveStoredDivision(cloudData.division);
        }
        if (cloudData.group && !getStoredGroup()) {
          saveStoredGroup(cloudData.group);
        }
        if (cloudData.studentName && (!getStoredStudentName() || getStoredStudentName() === 'Tanmay Agarwal')) {
          saveStoredStudentName(cloudData.studentName);
        }

        this.lastKnownUpdatedAt = cloudData.updatedAt || new Date().toISOString();
        this.lastSyncedDisplayTime = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        });

        this.callbacks.forEach((cb) =>
          cb({
            tasks: mergedTasks,
            attendance: mergedAttendance,
            division: cloudData.division,
            group: cloudData.group,
            studentName: cloudData.studentName,
            year: cloudData.year,
            theme: cloudData.theme,
            updatedAt: this.lastKnownUpdatedAt,
            fromRemoteDevice: true
          })
        );

        // If local had extra tasks that cloud didn't have, push the merged superset back to cloud
        if (
          mergedTasks.length !== (cloudData.tasks?.length || 0) ||
          mergedAttendance.length !== (cloudData.attendance?.length || 0)
        ) {
          await this.pushAccountState({
            tasks: mergedTasks,
            attendance: mergedAttendance,
            division: params.division || cloudData.division,
            group: params.group || cloudData.group,
            studentName: params.studentName || cloudData.studentName,
            year: params.year || cloudData.year || 'first_year'
          });
        }
      } else {
        // Cloud account does not exist yet — seed it with current local tasks & attendance
        await this.pushAccountState({
          tasks: localTasks,
          attendance: localAttendance,
          division: params.division || getStoredDivision() || 'E',
          group: params.group || getStoredGroup() || 'Group 3',
          studentName: params.studentName || getStoredStudentName() || 'NMIMS Student',
          year: params.year || getStoredYear() || 'first_year'
        });
      }
    } catch (err) {
      console.warn('Initial cloud account sync notice:', err);
    } finally {
      this.isSyncingState = false;
      this.isConnectedState = true;
      this.notifyStatus();
    }

    // 2. Attach real-time onSnapshot listener on primary account ID
    if (emailId) {
      const emailDocPath = `user_accounts/${emailId}`;
      this.primaryUnsubscribe = onSnapshot(
        doc(db, 'user_accounts', emailId),
        (docSnap) => {
          if (!docSnap.exists()) return;
          this.handleIncomingSnapshot(docSnap.data() as CloudUserAccount);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.GET, emailDocPath);
          } catch {}
        }
      );
    }

    // 3. Also attach real-time onSnapshot listener on roster ID so laptop & phone sync even if one logged in via roster
    if (rosterId && rosterId !== emailId) {
      const rosterDocPath = `user_accounts/${rosterId}`;
      this.rosterUnsubscribe = onSnapshot(
        doc(db, 'user_accounts', rosterId),
        (docSnap) => {
          if (!docSnap.exists()) return;
          this.handleIncomingSnapshot(docSnap.data() as CloudUserAccount);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.GET, rosterDocPath);
          } catch {}
        }
      );
    }
  }

  private handleIncomingSnapshot(data: CloudUserAccount): void {
    if (!data || !data.updatedAt) return;
    const myDeviceId = getOrCreateDeviceId();

    // If this snapshot is older than or equal to what we already processed from our own write, skip redundant loop
    if (data.updatedAt <= this.lastKnownUpdatedAt && data.lastDeviceId === myDeviceId) {
      return;
    }

    if (data.updatedAt < this.lastKnownUpdatedAt) {
      return;
    }

    this.lastKnownUpdatedAt = data.updatedAt;
    this.lastSyncedDisplayTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    const remoteTasks = Array.isArray(data.tasks) ? data.tasks : [];
    const remoteAttendance = Array.isArray(data.attendance) ? data.attendance : [];

    saveStoredTasks(remoteTasks);
    saveStoredAttendance(remoteAttendance);

    if (data.division) saveStoredDivision(data.division);
    if (data.group) saveStoredGroup(data.group);
    if (data.studentName) saveStoredStudentName(data.studentName);
    if (data.year) saveStoredYear(data.year);
    if (data.theme) saveStoredTheme(data.theme);

    this.notifyStatus();

    this.callbacks.forEach((cb) =>
      cb({
        tasks: remoteTasks,
        attendance: remoteAttendance,
        division: data.division,
        group: data.group,
        studentName: data.studentName,
        year: data.year,
        theme: data.theme,
        updatedAt: data.updatedAt,
        fromRemoteDevice: data.lastDeviceId !== myDeviceId
      })
    );
  }

  /**
   * Pushes the user's tasks, attendance, and profile preferences to Firestore immediately
   * so any other logged-in device (phone or laptop) receives the update in real time.
   */
  public async pushAccountState(params: {
    tasks?: StudentTask[];
    attendance?: AttendanceRecord[];
    division?: Division | null;
    group?: string | null;
    studentName?: string | null;
    year?: AcademicYear | null;
    theme?: 'light' | 'dark' | 'system';
    email?: string | null;
  }): Promise<boolean> {
    const email = params.email ?? this.activeEmail;
    const division = (params.division ?? getStoredDivision() ?? 'E') as Division;
    const group = params.group ?? getStoredGroup() ?? 'Group 3';
    const studentName = (params.studentName ?? this.activeStudentName ?? getStoredStudentName() ?? 'NMIMS Student').slice(0, 120);
    const year = (params.year ?? getStoredYear() ?? 'first_year') as AcademicYear;
    const theme = params.theme ?? getStoredTheme();
    const tasks = (params.tasks ?? getStoredTasks()).slice(0, 1000);
    const attendance = (params.attendance ?? getStoredAttendance()).slice(0, 200);

    const emailId = email ? emailToAccountId(email) : this.activeEmailId;
    const rosterId = division && group && studentName
      ? rosterToAccountId(division, group, studentName)
      : this.activeRosterId;

    if (!emailId && !rosterId) return false;

    const nowIso = new Date().toISOString();
    const deviceId = getOrCreateDeviceId().slice(0, 128);
    this.lastKnownUpdatedAt = nowIso;
    this.isSyncingState = true;
    this.notifyStatus();

    const buildPayload = (accountId: string): CloudUserAccount => ({
      accountId,
      email: (email || '').slice(0, 160),
      studentName,
      year,
      division,
      group: group.slice(0, 32),
      theme,
      tasks,
      attendance,
      updatedAt: nowIso,
      lastDeviceId: deviceId
    });

    try {
      const writes: Promise<void>[] = [];
      if (emailId) {
        const path = `user_accounts/${emailId}`;
        writes.push(
          setDoc(doc(db, 'user_accounts', emailId), buildPayload(emailId)).catch((err) => {
            handleFirestoreError(err, OperationType.WRITE, path);
          })
        );
      }
      if (rosterId && rosterId !== emailId) {
        const path = `user_accounts/${rosterId}`;
        writes.push(
          setDoc(doc(db, 'user_accounts', rosterId), buildPayload(rosterId)).catch((err) => {
            handleFirestoreError(err, OperationType.WRITE, path);
          })
        );
      }

      await Promise.all(writes);
      this.lastSyncedDisplayTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
      this.isConnectedState = true;
      return true;
    } catch (err) {
      console.warn('Cloud account push notice:', err);
      return false;
    } finally {
      this.isSyncingState = false;
      this.notifyStatus();
    }
  }

  /**
   * Explicitly pulls the latest account snapshot from the cloud server on demand.
   */
  public async forcePullFromCloud(): Promise<boolean> {
    const targetId = this.activeEmailId || this.activeRosterId;
    if (!targetId) return false;

    this.isSyncingState = true;
    this.notifyStatus();

    try {
      let snap;
      try {
        snap = await getDocFromServer(doc(db, 'user_accounts', targetId));
      } catch {
        snap = await getDoc(doc(db, 'user_accounts', targetId));
      }

      if (snap && snap.exists()) {
        const data = snap.data() as CloudUserAccount;
        // Force apply even if timestamp matches
        this.lastKnownUpdatedAt = '';
        this.handleIncomingSnapshot(data);
        return true;
      }
      return false;
    } catch (err) {
      console.warn('Force cloud account pull notice:', err);
      return false;
    } finally {
      this.isSyncingState = false;
      this.notifyStatus();
    }
  }

  /**
   * India DPDP Act 2023 Right-to-Erasure:
   * Permanently deletes the student's cloud synchronized account document from Firestore.
   */
  public async purgeCloudAccountData(): Promise<boolean> {
    const emailId = this.activeEmailId;
    const rosterId = this.activeRosterId;
    this.disconnect();
    try {
      const deletions: Promise<void>[] = [];
      if (emailId) {
        deletions.push(deleteDoc(doc(db, 'user_accounts', emailId)).catch(() => {}));
      }
      if (rosterId && rosterId !== emailId) {
        deletions.push(deleteDoc(doc(db, 'user_accounts', rosterId)).catch(() => {}));
      }
      await Promise.all(deletions);
      return true;
    } catch {
      return false;
    }
  }

  public disconnect(): void {
    if (this.primaryUnsubscribe) {
      this.primaryUnsubscribe();
      this.primaryUnsubscribe = null;
    }
    if (this.rosterUnsubscribe) {
      this.rosterUnsubscribe();
      this.rosterUnsubscribe = null;
    }
    this.isConnectedState = false;
    this.isSyncingState = false;
    this.notifyStatus();
  }
}

export const accountSyncService = new AccountSyncService();
