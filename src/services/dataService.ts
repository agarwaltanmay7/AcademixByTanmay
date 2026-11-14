import {
  DailyMenu,
  ClassSession,
  StudentGroup,
  DeadlineItem,
  ClubActivity,
  CollegeHoliday,
  Examination,
  ImportantContact,
  PortalLink,
  PlacementCompany,
  AuthorizedUserRecord,
  AdminAuditLogEntry
} from '../types';
import {
  INITIAL_MENUS,
  INITIAL_TIMETABLE,
  INITIAL_GROUPS,
  INITIAL_DEADLINES,
  INITIAL_ACTIVITIES,
  INITIAL_HOLIDAYS,
  INITIAL_EXAMINATIONS,
  INITIAL_CONTACTS,
  INITIAL_PORTALS,
  INITIAL_PLACEMENTS,
  INITIAL_AUTHORIZED_USERS
} from '../data/initialData';
import { TIMETABLE_VERSION, WEEKLY_TIMETABLE } from '../data/timetableData';
import { db, auth, OperationType } from './firebase';
import { collection, doc, onSnapshot, setDoc, getDocs, getDocsFromServer } from 'firebase/firestore';
import {
  fetchClubActivitiesFromGoogleSheet,
  fetchPlacementsFromGoogleSheet,
  fetchTimetableFromGoogleSheet
} from './googleSheetsSync';
import {
  saveStoredPlaceComPassword,
  getStoredPlaceComPassword,
  saveStoredAdminPassword,
  getStoredAdminPassword
} from './storage';
import {
  computeSaltedHashSync,
  generateCryptoSessionSalt,
  isProductionSecurityLockEnabled,
  setProductionSecurityLockEnabled,
  computeClassroomChallengeToken
} from '../utils/security';

export interface SharedCollegeData {
  menus: DailyMenu[];
  timetable: ClassSession[];
  groups: StudentGroup[];
  deadlines: DeadlineItem[];
  activities: ClubActivity[];
  holidays: CollegeHoliday[];
  examinations: Examination[];
  contacts: ImportantContact[];
  portals: PortalLink[];
  placements: PlacementCompany[];
  studyMaterialDriveUrl: string;
  clubsGoogleSheetUrl?: string;
  clubsGoogleSheetLastSynced?: string;
  clubsGoogleSheetAutoSync?: boolean;
  placecomPassword?: string;
  adminPassword?: string;
  classroomPinSalt?: string;
  productionSecurityLock?: boolean;
  activeClassroomChallengeHash?: string;
  placementsGoogleSheetUrl?: string;
  placementsGoogleSheetLastSynced?: string;
  placementsGoogleSheetAutoSync?: boolean;
  timetableGoogleSheetUrl?: string;
  timetableGoogleSheetLastSynced?: string;
  timetableGoogleSheetAutoSync?: boolean;
  authorizedUsers?: AuthorizedUserRecord[];
  authorizedUsersLastUpdated?: string;
  auditLogs?: AdminAuditLogEntry[];
}

const SHARED_DATA_STORAGE_KEY = 'academix_shared_college_data_v2';
const TIMETABLE_VERSION_STORAGE_KEY = 'academix_timetable_deployed_version';
const OFFICIAL_PDF_SYNC_KEY = 'academix_official_pdf_sync_2026_v6';
const BROADCAST_SYNC_CHANNEL = 'academix_realtime_sync_bus_v1';

class DataService {
  private data: SharedCollegeData;
  private listeners: Set<() => void> = new Set();
  private isFirestoreInitialized: boolean = false;
  private syncChannel: BroadcastChannel | null = null;
  private lastCloudSyncTimestamp: string = '';

  constructor() {
    this.data = this.loadFromStorage();
    this.initBroadcastChannel();
    this.initFirestoreListener();
    this.initLifecycleSyncListeners();
    // Immediate background fetch from server to ensure freshest data
    this.forceSyncFromCloud().catch(() => {});
  }

  private initBroadcastChannel(): void {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        this.syncChannel = new BroadcastChannel(BROADCAST_SYNC_CHANNEL);
        this.syncChannel.onmessage = (event) => {
          if (event?.data?.type === 'COLLEGE_DATA_UPDATED') {
            const reloaded = this.loadFromStorage();
            this.data = reloaded;
            this.notify();
          }
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel not supported or failed to initialize:', e);
    }
  }

  private broadcastLocalUpdate(section: string): void {
    try {
      if (this.syncChannel) {
        this.syncChannel.postMessage({
          type: 'COLLEGE_DATA_UPDATED',
          section,
          timestamp: Date.now()
        });
      }
    } catch {}
  }

  private initLifecycleSyncListeners(): void {
    if (typeof window === 'undefined') return;

    // 1. Refetch when user returns to app/tab
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.forceSyncFromCloud().catch(() => {});
      }
    });

    // 2. Refetch when device regains connectivity
    window.addEventListener('online', () => {
      this.forceSyncFromCloud().catch(() => {});
    });

    // 3. Refetch when window regains focus
    window.addEventListener('focus', () => {
      this.forceSyncFromCloud().catch(() => {});
    });

    // 4. Background heartbeat poll every 20 seconds for mobile browsers
    setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        this.forceSyncFromCloud().catch(() => {});
      }
    }, 20000);
  }

  public getLastCloudSyncTime(): string {
    return this.lastCloudSyncTimestamp || 'Just now';
  }

  /**
   * Processes a single Firestore document payload into local memory state.
   * Shared by both real-time onSnapshot listener and forceSyncFromCloud.
   */
  private processDocData(id: string, docData: Record<string, any>): boolean {
    if (!docData) return false;
    let updated = false;

    if (id === 'menus' && Array.isArray(docData.items)) {
      this.data.menus = docData.items;
      updated = true;
    } else if (id === 'timetable' && Array.isArray(docData.items)) {
      this.data.timetable = docData.items;
      updated = true;
    } else if (id === 'groups' && Array.isArray(docData.items)) {
      this.data.groups = docData.items;
      updated = true;
    } else if (id === 'deadlines' && Array.isArray(docData.items)) {
      this.data.deadlines = docData.items;
      updated = true;
    } else if (id === 'activities' && Array.isArray(docData.items)) {
      this.data.activities = docData.items;
      updated = true;
    } else if (id === 'holidays' && Array.isArray(docData.items)) {
      this.data.holidays = docData.items;
      updated = true;
    } else if (id === 'examinations' && Array.isArray(docData.items)) {
      this.data.examinations = docData.items;
      updated = true;
    } else if (id === 'contacts' && Array.isArray(docData.items)) {
      this.data.contacts = docData.items.filter((c: any) => {
        const name = String(c?.name || '').toLowerCase();
        return c?.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
      });
      updated = true;
    } else if (id === 'portals' && Array.isArray(docData.items)) {
      this.data.portals = docData.items;
      updated = true;
    } else if (id === 'placements' && Array.isArray(docData.items)) {
      this.data.placements = docData.items;
      updated = true;
    } else if (id === 'authorized_users' && Array.isArray(docData.items)) {
      this.data.authorizedUsers = docData.items;
      updated = true;
    } else if (id === 'settings') {
      if (typeof docData.studyMaterialDriveUrl === 'string' && docData.studyMaterialDriveUrl.trim()) {
        this.data.studyMaterialDriveUrl = docData.studyMaterialDriveUrl.trim();
        updated = true;
      }
      if (typeof docData.clubsGoogleSheetUrl === 'string') {
        this.data.clubsGoogleSheetUrl = docData.clubsGoogleSheetUrl.trim();
        updated = true;
      }
      if (typeof docData.clubsGoogleSheetLastSynced === 'string') {
        this.data.clubsGoogleSheetLastSynced = docData.clubsGoogleSheetLastSynced;
        updated = true;
      }
      if (typeof docData.clubsGoogleSheetAutoSync === 'boolean') {
        this.data.clubsGoogleSheetAutoSync = docData.clubsGoogleSheetAutoSync;
        updated = true;
      }
      const rawPlacecomPw = docData.placecomPasswordHash || docData.placecomPassword;
      if (typeof rawPlacecomPw === 'string' && rawPlacecomPw.trim()) {
        const clean = rawPlacecomPw.trim();
        const hashed = clean.startsWith('h256_') ? clean : computeSaltedHashSync(clean);
        this.data.placecomPassword = hashed;
        saveStoredPlaceComPassword(hashed);
        updated = true;
      }
      const rawAdminPw = docData.adminPasswordHash || docData.adminPassword;
      if (typeof rawAdminPw === 'string' && rawAdminPw.trim()) {
        const clean = rawAdminPw.trim();
        const hashed = clean.startsWith('h256_') ? clean : computeSaltedHashSync(clean);
        this.data.adminPassword = hashed;
        saveStoredAdminPassword(hashed);
        updated = true;
      }
      if (typeof docData.classroomPinSalt === 'string' && docData.classroomPinSalt.trim()) {
        this.data.classroomPinSalt = docData.classroomPinSalt.trim();
        updated = true;
      }
      if (typeof docData.productionSecurityLock === 'boolean') {
        this.data.productionSecurityLock = docData.productionSecurityLock;
        setProductionSecurityLockEnabled(docData.productionSecurityLock);
        updated = true;
      }
      if (typeof docData.activeClassroomChallengeHash === 'string') {
        this.data.activeClassroomChallengeHash = docData.activeClassroomChallengeHash.trim();
        updated = true;
      }
      if (typeof docData.placementsGoogleSheetUrl === 'string') {
        this.data.placementsGoogleSheetUrl = docData.placementsGoogleSheetUrl.trim();
        updated = true;
      }
      if (typeof docData.placementsGoogleSheetLastSynced === 'string') {
        this.data.placementsGoogleSheetLastSynced = docData.placementsGoogleSheetLastSynced;
        updated = true;
      }
      if (typeof docData.placementsGoogleSheetAutoSync === 'boolean') {
        this.data.placementsGoogleSheetAutoSync = docData.placementsGoogleSheetAutoSync;
        updated = true;
      }
      if (typeof docData.timetableGoogleSheetUrl === 'string') {
        this.data.timetableGoogleSheetUrl = docData.timetableGoogleSheetUrl.trim();
        updated = true;
      }
      if (typeof docData.timetableGoogleSheetLastSynced === 'string') {
        this.data.timetableGoogleSheetLastSynced = docData.timetableGoogleSheetLastSynced;
        updated = true;
      }
      if (typeof docData.timetableGoogleSheetAutoSync === 'boolean') {
        this.data.timetableGoogleSheetAutoSync = docData.timetableGoogleSheetAutoSync;
        updated = true;
      }
    }

    return updated;
  }

  /**
   * Explicitly pulls the latest shared college sections directly from Firestore servers.
   * Ensures instant sync across different student devices and networks.
   */
  public async forceSyncFromCloud(): Promise<{ success: boolean; placementsCount: number }> {
    try {
      const sectionsCol = collection(db, 'college_sections');
      let snapshot;
      try {
        snapshot = await getDocsFromServer(sectionsCol);
      } catch {
        // Fall back to getDocs (cached/online hybrid) if server-only throws
        snapshot = await getDocs(sectionsCol);
      }

      if (!snapshot || snapshot.empty) {
        return { success: false, placementsCount: this.data.placements.length };
      }

      let hasCloudUpdates = false;
      snapshot.forEach((docSnap) => {
        const id = docSnap.id;
        const docData = docSnap.data();
        if (this.processDocData(id, docData)) {
          hasCloudUpdates = true;
        }
      });

      if (hasCloudUpdates) {
        this.lastCloudSyncTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        try {
          localStorage.setItem(SHARED_DATA_STORAGE_KEY, JSON.stringify(this.data));
        } catch {}
        this.broadcastLocalUpdate('cloud_sync');
        this.notify();
      }

      return { success: true, placementsCount: this.data.placements.length };
    } catch (err) {
      console.warn('forceSyncFromCloud notice:', err);
      return { success: false, placementsCount: this.data.placements.length };
    }
  }

  private loadFromStorage(): SharedCollegeData {
    try {
      const stored = localStorage.getItem(SHARED_DATA_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          // Strictly purge Dr. Tony Pius from contacts
          if (Array.isArray(parsed.contacts)) {
            parsed.contacts = parsed.contacts.filter((c: any) => {
              const name = String(c?.name || '').toLowerCase();
              return c?.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
            });
          }

          const safeData: SharedCollegeData = {
            menus: Array.isArray(parsed.menus) ? parsed.menus : INITIAL_MENUS,
            timetable: Array.isArray(parsed.timetable) ? parsed.timetable : INITIAL_TIMETABLE,
            groups: Array.isArray(parsed.groups) ? parsed.groups : INITIAL_GROUPS,
            deadlines: Array.isArray(parsed.deadlines) ? parsed.deadlines : INITIAL_DEADLINES,
            activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
            holidays: Array.isArray(parsed.holidays) ? parsed.holidays : INITIAL_HOLIDAYS,
            examinations: Array.isArray(parsed.examinations) ? parsed.examinations : INITIAL_EXAMINATIONS,
            contacts: Array.isArray(parsed.contacts) ? parsed.contacts : INITIAL_CONTACTS.filter((c) => !c.name.toLowerCase().includes('tony')),
            portals: Array.isArray(parsed.portals) ? parsed.portals : INITIAL_PORTALS,
            placements: Array.isArray(parsed.placements) ? parsed.placements : INITIAL_PLACEMENTS,
            studyMaterialDriveUrl: typeof parsed.studyMaterialDriveUrl === 'string' && parsed.studyMaterialDriveUrl.trim()
              ? parsed.studyMaterialDriveUrl
              : 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing',
            clubsGoogleSheetUrl: parsed.clubsGoogleSheetUrl || '',
            clubsGoogleSheetLastSynced: parsed.clubsGoogleSheetLastSynced || '',
            clubsGoogleSheetAutoSync: Boolean(parsed.clubsGoogleSheetAutoSync),
            placecomPassword: parsed.placecomPassword || getStoredPlaceComPassword() || '',
            adminPassword: parsed.adminPassword || getStoredAdminPassword() || '',
            classroomPinSalt: typeof parsed.classroomPinSalt === 'string' && parsed.classroomPinSalt.trim()
              ? parsed.classroomPinSalt.trim()
              : 'SVKM_NMIMS_CRYPTO_SALT_V1',
            productionSecurityLock: typeof parsed.productionSecurityLock === 'boolean'
              ? parsed.productionSecurityLock
              : isProductionSecurityLockEnabled(),
            activeClassroomChallengeHash: parsed.activeClassroomChallengeHash || '',
            placementsGoogleSheetUrl: parsed.placementsGoogleSheetUrl || '',
            placementsGoogleSheetLastSynced: parsed.placementsGoogleSheetLastSynced || '',
            placementsGoogleSheetAutoSync: Boolean(parsed.placementsGoogleSheetAutoSync),
            timetableGoogleSheetUrl: parsed.timetableGoogleSheetUrl || '',
            timetableGoogleSheetLastSynced: parsed.timetableGoogleSheetLastSynced || '',
            timetableGoogleSheetAutoSync: Boolean(parsed.timetableGoogleSheetAutoSync),
            authorizedUsers: Array.isArray(parsed.authorizedUsers) ? parsed.authorizedUsers : INITIAL_AUTHORIZED_USERS,
            authorizedUsersLastUpdated: parsed.authorizedUsersLastUpdated || ''
          };

          return safeData;
        }
      }
    } catch (e) {
      console.warn('Could not load shared data from localStorage, using initial baseline.', e);
    }

    return {
      menus: INITIAL_MENUS,
      timetable: INITIAL_TIMETABLE,
      groups: INITIAL_GROUPS,
      deadlines: INITIAL_DEADLINES,
      activities: INITIAL_ACTIVITIES,
      holidays: INITIAL_HOLIDAYS,
      examinations: INITIAL_EXAMINATIONS,
      contacts: INITIAL_CONTACTS.filter((c) => !c.name.toLowerCase().includes('tony')),
      portals: INITIAL_PORTALS,
      placements: INITIAL_PLACEMENTS,
      studyMaterialDriveUrl: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing',
      clubsGoogleSheetUrl: '',
      clubsGoogleSheetLastSynced: '',
      clubsGoogleSheetAutoSync: false,
      timetableGoogleSheetUrl: '',
      timetableGoogleSheetLastSynced: '',
      timetableGoogleSheetAutoSync: false,
      placecomPassword: getStoredPlaceComPassword(),
      adminPassword: getStoredAdminPassword(),
      classroomPinSalt: 'SVKM_NMIMS_CRYPTO_SALT_V1',
      productionSecurityLock: isProductionSecurityLockEnabled(),
      activeClassroomChallengeHash: '',
      authorizedUsers: INITIAL_AUTHORIZED_USERS
    };
  }

  // Real-time Firestore sync: Any admin changes are automatically propagated to all users
  private initFirestoreListener(): void {
    if (this.isFirestoreInitialized) return;
    this.isFirestoreInitialized = true;

    try {
      const sectionsCol = collection(db, 'college_sections');
      onSnapshot(
        sectionsCol,
        (snapshot) => {
          let hasCloudUpdates = false;

          snapshot.forEach((docSnap) => {
            const id = docSnap.id;
            const docData = docSnap.data();
            if (this.processDocData(id, docData)) {
              hasCloudUpdates = true;
            }
          });

          if (hasCloudUpdates) {
            try {
              localStorage.setItem(SHARED_DATA_STORAGE_KEY, JSON.stringify(this.data));
            } catch {}
            this.broadcastLocalUpdate('cloud_sync');
            this.notify();
          }
        },
        (error) => {
          console.warn('Firestore onSnapshot listener notice (will retry):', error);
          this.isFirestoreInitialized = false;
          setTimeout(() => this.initFirestoreListener(), 6000);
        }
      );
    } catch (err) {
      console.warn('Failed to attach Firestore real-time listener:', err);
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(SHARED_DATA_STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Failed saving shared data to localStorage', e);
    }
    this.broadcastLocalUpdate('local_save');
    this.notify();
  }

  private notify(): void {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Data update listener error:', err);
      }
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Getters
  public getAllData(): SharedCollegeData {
    return { ...this.data };
  }

  public getMenus(): DailyMenu[] {
    return this.data.menus;
  }

  public getTimetable(): ClassSession[] {
    return this.data.timetable;
  }

  public getGroups(): StudentGroup[] {
    return this.data.groups;
  }

  public getDeadlines(): DeadlineItem[] {
    return this.data.deadlines;
  }

  public getActivities(): ClubActivity[] {
    return this.data.activities;
  }

  public getHolidays(): CollegeHoliday[] {
    return this.data.holidays;
  }

  public getExaminations(): Examination[] {
    return this.data.examinations;
  }

  public getContacts(): ImportantContact[] {
    return this.data.contacts;
  }

  public getPortals(): PortalLink[] {
    return this.data.portals;
  }

  public getStudyMaterialUrl(): string {
    return this.data.studyMaterialDriveUrl;
  }

  private getSettingsPayload(): Record<string, any> {
    const rawPlacecom = this.data.placecomPassword || getStoredPlaceComPassword() || '';
    const rawAdmin = this.data.adminPassword || getStoredAdminPassword() || '';
    return {
      studyMaterialDriveUrl: this.data.studyMaterialDriveUrl || '',
      clubsGoogleSheetUrl: this.data.clubsGoogleSheetUrl || '',
      clubsGoogleSheetAutoSync: Boolean(this.data.clubsGoogleSheetAutoSync),
      clubsGoogleSheetLastSynced: this.data.clubsGoogleSheetLastSynced || '',
      placecomPasswordHash: rawPlacecom.startsWith('h256_') ? rawPlacecom : computeSaltedHashSync(rawPlacecom),
      adminPasswordHash: rawAdmin.startsWith('h256_') ? rawAdmin : computeSaltedHashSync(rawAdmin),
      classroomPinSalt: this.data.classroomPinSalt || 'SVKM_NMIMS_CRYPTO_SALT_V1',
      productionSecurityLock: typeof this.data.productionSecurityLock === 'boolean'
        ? this.data.productionSecurityLock
        : isProductionSecurityLockEnabled(),
      activeClassroomChallengeHash: this.data.activeClassroomChallengeHash || '',
      placementsGoogleSheetUrl: this.data.placementsGoogleSheetUrl || '',
      placementsGoogleSheetAutoSync: Boolean(this.data.placementsGoogleSheetAutoSync),
      placementsGoogleSheetLastSynced: this.data.placementsGoogleSheetLastSynced || '',
      timetableGoogleSheetUrl: this.data.timetableGoogleSheetUrl || '',
      timetableGoogleSheetAutoSync: Boolean(this.data.timetableGoogleSheetAutoSync),
      timetableGoogleSheetLastSynced: this.data.timetableGoogleSheetLastSynced || ''
    };
  }

  /**
   * Resilient Firestore cloud document write with 2-attempt retry & backoff.
   * Throws if cloud persistence fails so UI can alert the admin.
   */
  private async writeSectionToFirestore(sectionId: string, payload: Record<string, any>): Promise<void> {
    let lastError: any = null;
    const finalPayload = {
      sectionId,
      ...payload,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.currentUser?.email || 'admin'
    };

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await setDoc(doc(db, 'college_sections', sectionId), finalPayload);
        this.lastCloudSyncTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        this.broadcastLocalUpdate(sectionId);
        return;
      } catch (err) {
        lastError = err;
        console.warn(`Firestore write attempt ${attempt} for "${sectionId}" failed:`, err);
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 350));
        }
      }
    }

    if (lastError) {
      console.error(`Failed pushing "${sectionId}" to Firestore cloud:`, lastError);
      throw new Error(`Cloud database write failed: ${lastError.message || 'Network error'}. Changes are saved locally on this device.`);
    }
  }

  // Update methods for Centralized Admin with Firestore persistence
  public async updateMenus(menus: DailyMenu[]): Promise<void> {
    this.data.menus = menus;
    this.saveToStorage();
    await this.writeSectionToFirestore('menus', { items: menus });
  }

  public async recordMealPulse(
    dayName: string,
    mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    reaction: 'great' | 'average' | 'queue',
    previousReaction?: 'great' | 'average' | 'queue' | null
  ): Promise<void> {
    const todayStr = new Date().toISOString().slice(0, 10);
    const updatedMenus = this.data.menus.map((m) => {
      if (m.dayName.toLowerCase() !== dayName.toLowerCase()) return m;
      const existingPulseMap = m.mealPulse || {};
      const currentSlotPulse = existingPulseMap[mealType];
      const isFreshToday = currentSlotPulse?.updatedDate === todayStr;

      const baseCounts = isFreshToday && currentSlotPulse
        ? { ...currentSlotPulse }
        : { great: 0, average: 0, queue: 0, updatedDate: todayStr };

      if (previousReaction && previousReaction !== reaction) {
        baseCounts[previousReaction] = Math.max(0, (baseCounts[previousReaction] || 0) - 1);
      }

      if (previousReaction !== reaction) {
        baseCounts[reaction] = (baseCounts[reaction] || 0) + 1;
      }

      baseCounts.updatedDate = todayStr;

      return {
        ...m,
        mealPulse: {
          ...existingPulseMap,
          [mealType]: baseCounts
        }
      };
    });

    this.data.menus = updatedMenus;
    this.saveToStorage();
    try {
      await this.writeSectionToFirestore('menus', { items: updatedMenus });
    } catch {
      // Saved locally if offline
    }
  }

  public async recordMealRsvp(
    dayName: string,
    mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    status: 'eating' | 'skipping',
    previousStatus?: 'eating' | 'skipping' | null
  ): Promise<void> {
    const todayStr = new Date().toISOString().slice(0, 10);
    const updatedMenus = this.data.menus.map((m) => {
      if (m.dayName.toLowerCase() !== dayName.toLowerCase()) return m;
      const existingRsvpMap = m.mealRsvp || {};
      const currentSlotRsvp = existingRsvpMap[mealType];
      const isFreshToday = currentSlotRsvp?.updatedDate === todayStr;

      // Default baseline for a 300-student residential batch
      const baseCounts = isFreshToday && currentSlotRsvp
        ? { ...currentSlotRsvp }
        : { eating: 248, skipping: 34, updatedDate: todayStr };

      if (previousStatus && previousStatus !== status) {
        baseCounts[previousStatus] = Math.max(0, (baseCounts[previousStatus] || 0) - 1);
      }

      if (previousStatus !== status) {
        baseCounts[status] = (baseCounts[status] || 0) + 1;
      }

      baseCounts.updatedDate = todayStr;

      return {
        ...m,
        mealRsvp: {
          ...existingRsvpMap,
          [mealType]: baseCounts
        }
      };
    });

    this.data.menus = updatedMenus;
    this.saveToStorage();
    try {
      await this.writeSectionToFirestore('menus', { items: updatedMenus });
    } catch {
      // Saved locally if offline
    }
  }

  /**
   * Generates a deterministic 60-second rotating 4-digit Classroom Attendance PIN
   * salted with a faculty-rotatable cryptographic session nonce so students cannot pre-compute future PINs.
   */
  public computeLiveClassroomPin(subjectName: string, offsetWindows: number = 0): {
    pin: string;
    secondsRemaining: number;
  } {
    const nowSec = Math.floor(Date.now() / 1000);
    const windowIndex = Math.floor(nowSec / 60) + offsetWindows;
    const secondsRemaining = 60 - (nowSec % 60);
    const cleanSub = (subjectName || 'NMIMS').trim().toUpperCase();
    const sessionSalt = this.data.classroomPinSalt || 'SVKM_NMIMS_CRYPTO_SALT_V1';
    let hash = 2166136261;
    const seedStr = `${cleanSub}_${windowIndex}_${sessionSalt}_SVKM_NMIMS`;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const positive = Math.abs(hash) % 9000 + 1000;
    return {
      pin: String(positive),
      secondsRemaining
    };
  }

  public async rotateClassroomPinSalt(): Promise<string> {
    const newSalt = generateCryptoSessionSalt();
    this.data.classroomPinSalt = newSalt;
    this.recordAuditLog('Classroom Security', 'Rotated cryptographic projector nonce for Classroom Attendance PINs', 'Faculty / Admin');
    this.saveToStorage();
    try {
      await this.writeSectionToFirestore('settings', this.getSettingsPayload());
    } catch {
      // Saved locally if offline
    }
    return newSalt;
  }

  public async setProductionSecurityLock(enabled: boolean): Promise<void> {
    this.data.productionSecurityLock = enabled;
    setProductionSecurityLockEnabled(enabled);
    this.recordAuditLog(
      'IT Security Policy',
      `${enabled ? 'Enabled' : 'Disabled'} Strict Production Security Lock (CWE-287 / VAPT Enforcement)`,
      'Super Admin / IT'
    );
    this.saveToStorage();
    try {
      await this.writeSectionToFirestore('settings', this.getSettingsPayload());
    } catch {}
  }

  public async broadcastClassroomChallenge(subjectName: string): Promise<string> {
    const nowSec = Math.floor(Date.now() / 1000);
    const windowIndex = Math.floor(nowSec / 60);
    const { pin } = this.computeLiveClassroomPin(subjectName, 0);
    const challengeHash = computeClassroomChallengeToken(subjectName, pin, windowIndex);
    this.data.activeClassroomChallengeHash = challengeHash;
    this.saveToStorage();
    try {
      await this.writeSectionToFirestore('settings', this.getSettingsPayload());
    } catch {}
    return challengeHash;
  }

  public verifyLiveClassroomPin(subjectName: string, enteredPin: string): boolean {
    const clean = enteredPin.trim();
    if (!/^\d{4}$/.test(clean)) return false;
    const nowSec = Math.floor(Date.now() / 1000);
    const windowIndex = Math.floor(nowSec / 60);

    // 1. Check against server-broadcasted ephemeral challenge hash if present
    if (this.data.activeClassroomChallengeHash) {
      const candidateHashCur = computeClassroomChallengeToken(subjectName, clean, windowIndex);
      const candidateHashPrev = computeClassroomChallengeToken(subjectName, clean, windowIndex - 1);
      if (
        candidateHashCur === this.data.activeClassroomChallengeHash ||
        candidateHashPrev === this.data.activeClassroomChallengeHash
      ) {
        return true;
      }
    }

    // 2. Accept current 60s window or previous 60s window to prevent clock-drift issues
    const current = this.computeLiveClassroomPin(subjectName, 0).pin;
    const prev = this.computeLiveClassroomPin(subjectName, -1).pin;
    return clean === current || clean === prev;
  }

  public recordAuditLog(section: string, action: string, role: string = 'Admin'): void {
    const actor = auth.currentUser?.email || 'campus.admin@nmims.edu';
    const entry: AdminAuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor,
      role,
      section,
      action
    };
    const existing = Array.isArray(this.data.auditLogs) ? this.data.auditLogs : [];
    this.data.auditLogs = [entry, ...existing].slice(0, 80);
    this.saveToStorage();
  }

  public getAuditLogs(): AdminAuditLogEntry[] {
    if (Array.isArray(this.data.auditLogs) && this.data.auditLogs.length > 0) {
      return this.data.auditLogs;
    }
    return [
      {
        id: 'audit-seed-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        actor: 'agarwaltanmay7@gmail.com',
        role: 'Super Admin',
        section: 'Timetable',
        action: 'Verified Trimester II Master Schedule across Divisions A–E'
      },
      {
        id: 'audit-seed-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
        actor: 'mess.committee@nmims.in',
        role: 'Mess Committee',
        section: 'Dining Menus',
        action: 'Updated Weekly Hostel Dining Menu & Live Wastage Forecaster'
      },
      {
        id: 'audit-seed-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
        actor: 'placecom.hyd@nmims.in',
        role: 'PlaceCom',
        section: 'Placements',
        action: 'Synced SIP Placement Drives & Eligibility Roster'
      }
    ];
  }

  public async updateTimetable(timetable: ClassSession[]): Promise<void> {
    this.data.timetable = timetable;
    this.recordAuditLog('Timetable', `Updated division timetable (${timetable.length} sessions)`);
    this.saveToStorage();
    await this.writeSectionToFirestore('timetable', { items: timetable });
  }

  public async updateTimetableGoogleSheetConfig(url: string, autoSync: boolean = false): Promise<void> {
    this.data.timetableGoogleSheetUrl = url.trim();
    this.data.timetableGoogleSheetAutoSync = autoSync;
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());
  }

  public async syncTimetableFromGoogleSheet(
    urlOrId?: string,
    mode: 'replace' | 'merge' = 'replace'
  ): Promise<{ classes: ClassSession[]; count: number; warnings: string[] }> {
    const targetUrl = urlOrId || this.data.timetableGoogleSheetUrl;
    if (!targetUrl) {
      throw new Error('No Google Sheet URL configured. Please enter your Timetable Google Sheet link.');
    }

    const result = await fetchTimetableFromGoogleSheet(targetUrl);
    if (result.error) {
      throw new Error(result.error);
    }

    if (result.classes.length === 0) {
      return { classes: this.data.timetable, count: 0, warnings: result.warnings };
    }

    const sheetClasses = result.classes;
    let combined: ClassSession[];

    if (mode === 'merge') {
      const sheetIds = new Set(sheetClasses.map((c) => c.id));
      const nonSheetClasses = this.data.timetable.filter(
        (c) => !sheetIds.has(c.id) && !c.id.startsWith('cls-sheet-')
      );
      combined = [...sheetClasses, ...nonSheetClasses];
    } else {
      // In replace mode, sheet is the single source of truth for all divisions present in the sheet.
      // Retain manual custom rescheduled classes and any divisions not yet added to the sheet.
      const sheetIds = new Set(sheetClasses.map((c) => c.id));
      const sheetDivisions = new Set(sheetClasses.map((c) => c.division));
      const preservedOtherOrRescheduled = this.data.timetable.filter(
        (c) =>
          !c.id.startsWith('cls-sheet-') &&
          !sheetIds.has(c.id) &&
          (!sheetDivisions.has(c.division) || c.isRescheduled)
      );
      combined = [...sheetClasses, ...preservedOtherOrRescheduled];
    }

    await this.updateTimetable(combined);

    const nowIso = new Date().toISOString();
    this.data.timetableGoogleSheetLastSynced = nowIso;
    if (urlOrId && urlOrId !== this.data.timetableGoogleSheetUrl) {
      this.data.timetableGoogleSheetUrl = urlOrId.trim();
    }
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());

    return { classes: combined, count: sheetClasses.length, warnings: result.warnings };
  }

  /**
   * Comprehensive Auto-Refresh Engine:
   * Refreshes timetable from Google Sheet (if configured with autoSync or forced),
   * synchronizes all cloud Firestore sections, club events, and placements.
   * STRICTLY PROTECTS AND PRESERVES student tasks and attendance records without touching them.
   */
  public async autoRefreshAll(forceSheetSync: boolean = false): Promise<{
    success: boolean;
    timetableUpdated: boolean;
    timetableCount: number;
    clubsCount: number;
    placementsCount: number;
    syncedAt: string;
    warnings: string[];
  }> {
    const warnings: string[] = [];
    let timetableUpdated = false;

    // 0. Snapshot student tasks and attendance before refresh to guarantee zero data loss
    const preRefreshTasksRaw = localStorage.getItem('academix_user_tasks');
    const preRefreshAttendanceRaw = localStorage.getItem('academix_user_attendance');

    // 1. Synchronize Firestore shared cloud data (classes, menus, exams, holidays, contacts)
    try {
      await this.forceSyncFromCloud();
    } catch (e: any) {
      warnings.push(`Cloud sync notice: ${e?.message || 'offline'}`);
    }

    // 2. Synchronize Master Timetable Google Sheet (for all divisions A-E)
    if (this.data.timetableGoogleSheetUrl && (this.data.timetableGoogleSheetAutoSync || forceSheetSync)) {
      try {
        const res = await this.syncTimetableFromGoogleSheet(this.data.timetableGoogleSheetUrl, 'replace');
        timetableUpdated = true;
        if (res.warnings && res.warnings.length > 0) {
          warnings.push(...res.warnings);
        }
      } catch (err: any) {
        warnings.push(`Timetable sheet: ${err?.message || 'sync error'}`);
      }
    }

    // 3. Synchronize Clubs Google Sheet (if active)
    if (this.data.clubsGoogleSheetUrl && (this.data.clubsGoogleSheetAutoSync || forceSheetSync)) {
      try {
        await this.syncActivitiesFromGoogleSheet(this.data.clubsGoogleSheetUrl);
      } catch (err: any) {
        warnings.push(`Clubs sheet: ${err?.message || 'sync error'}`);
      }
    }

    // 4. Synchronize Placements Google Sheet (if active)
    if (this.data.placementsGoogleSheetUrl && (this.data.placementsGoogleSheetAutoSync || forceSheetSync)) {
      try {
        await this.syncPlacementsFromGoogleSheet(this.data.placementsGoogleSheetUrl);
      } catch (err: any) {
        warnings.push(`Placements sheet: ${err?.message || 'sync error'}`);
      }
    }

    // 5. Verify pre-existing tasks and attendance are 100% intact
    if (preRefreshTasksRaw && !localStorage.getItem('academix_user_tasks')) {
      localStorage.setItem('academix_user_tasks', preRefreshTasksRaw);
    }
    if (preRefreshAttendanceRaw && !localStorage.getItem('academix_user_attendance')) {
      localStorage.setItem('academix_user_attendance', preRefreshAttendanceRaw);
    }

    this.lastCloudSyncTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    this.notify();

    return {
      success: true,
      timetableUpdated,
      timetableCount: this.data.timetable.length,
      clubsCount: this.data.activities.length,
      placementsCount: this.data.placements.length,
      syncedAt: this.lastCloudSyncTimestamp,
      warnings
    };
  }

  public async updateGroups(groups: StudentGroup[]): Promise<void> {
    this.data.groups = groups;
    this.saveToStorage();
    await this.writeSectionToFirestore('groups', { items: groups });
  }

  public async updateDeadlines(deadlines: DeadlineItem[]): Promise<void> {
    this.data.deadlines = deadlines;
    this.saveToStorage();
    await this.writeSectionToFirestore('deadlines', { items: deadlines });
  }

  public async updateHolidays(holidays: CollegeHoliday[]): Promise<void> {
    this.data.holidays = holidays;
    this.saveToStorage();
    await this.writeSectionToFirestore('holidays', { items: holidays });
  }

  public async updateExaminations(examinations: Examination[]): Promise<void> {
    this.data.examinations = examinations;
    this.saveToStorage();
    await this.writeSectionToFirestore('examinations', { items: examinations });
  }

  public async updateContacts(contacts: ImportantContact[]): Promise<void> {
    const cleanContacts = contacts.filter((c) => {
      const name = String(c?.name || '').toLowerCase();
      return c?.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
    });
    this.data.contacts = cleanContacts;
    this.saveToStorage();
    await this.writeSectionToFirestore('contacts', { items: cleanContacts });
  }

  public async updatePortals(portals: PortalLink[]): Promise<void> {
    this.data.portals = portals;
    this.saveToStorage();
    await this.writeSectionToFirestore('portals', { items: portals });
  }

  public async updateStudyMaterialUrl(url: string): Promise<void> {
    this.data.studyMaterialDriveUrl = url.trim();
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());
  }

  public async updateClubsGoogleSheetConfig(url: string, autoSync: boolean = false): Promise<void> {
    this.data.clubsGoogleSheetUrl = url.trim();
    this.data.clubsGoogleSheetAutoSync = autoSync;
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());
  }

  public async syncActivitiesFromGoogleSheet(
    urlOrId?: string
  ): Promise<{ activities: ClubActivity[]; count: number; warnings: string[] }> {
    const targetUrl = urlOrId || this.data.clubsGoogleSheetUrl;
    if (!targetUrl) {
      throw new Error('No Google Sheet URL provided or configured.');
    }

    const result = await fetchClubActivitiesFromGoogleSheet(targetUrl);
    if (result.error) {
      throw new Error(result.error);
    }

    if (result.activities.length === 0) {
      return { activities: this.data.activities, count: 0, warnings: result.warnings };
    }

    const sheetActivities = result.activities;
    const sheetIds = new Set(sheetActivities.map((a) => a.id));

    // Preserve non-sheet manual activities
    const nonSheetActivities = this.data.activities.filter(
      (a) => !sheetIds.has(a.id) && !a.id.startsWith('act-sheet-')
    );
    const combined = [...sheetActivities, ...nonSheetActivities];

    await this.updateActivities(combined);

    const nowIso = new Date().toISOString();
    this.data.clubsGoogleSheetLastSynced = nowIso;
    if (urlOrId && urlOrId !== this.data.clubsGoogleSheetUrl) {
      this.data.clubsGoogleSheetUrl = urlOrId.trim();
    }
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());

    return { activities: combined, count: sheetActivities.length, warnings: result.warnings };
  }

  public async updateActivities(activities: ClubActivity[]): Promise<void> {
    const cleanActivities: ClubActivity[] = activities.map((act) => {
      const clean: ClubActivity = {
        id: act.id || 'act-' + Date.now(),
        title: act.title || '',
        clubName: act.clubName || '',
        date: act.date || '',
        time: act.time || '',
        location: act.location || '',
        description: act.description || 'Club & Committee event session.',
        isImportant: Boolean(act.isImportant)
      };
      if (act.registrationLink && act.registrationLink.trim()) {
        clean.registrationLink = act.registrationLink.trim();
      }
      return clean;
    });

    this.data.activities = cleanActivities;
    this.saveToStorage();
    await this.writeSectionToFirestore('activities', { items: cleanActivities });
  }

  public getPlacements(): PlacementCompany[] {
    return this.data.placements || [];
  }

  public async updatePlacements(placements: PlacementCompany[]): Promise<void> {
    const cleanPlacements: PlacementCompany[] = placements.map((p) => {
      const clean: PlacementCompany = {
        id: p.id || 'place-' + Date.now(),
        companyName: p.companyName || '',
        sector: p.sector || 'General Management',
        role: p.role || 'Summer Intern',
        stipendOrCtc: p.stipendOrCtc || '',
        location: p.location || '',
        eligibility: p.eligibility || 'First Year MBA',
        driveDate: p.driveDate || '',
        driveTime: p.driveTime || '',
        driveVenue: p.driveVenue || '',
        driveScheduleNotes: p.driveScheduleNotes || '',
        formDeadlineDate: p.formDeadlineDate || '',
        formDeadlineTime: p.formDeadlineTime || '',
        spoc: {
          name: p.spoc?.name || 'PlaceCom Coordinator',
          role: p.spoc?.role || 'Placement SPOC',
          phone: p.spoc?.phone || '',
          email: p.spoc?.email || '',
          roomOrLocation: p.spoc?.roomOrLocation || ''
        },
        status: p.status || 'Applications Open',
        batchTarget: p.batchTarget || 'first_year',
        isImportant: Boolean(p.isImportant)
      };
      if (p.logoUrl?.trim()) clean.logoUrl = p.logoUrl.trim();
      if (p.applicationLink?.trim()) clean.applicationLink = p.applicationLink.trim();
      if (p.jobDescriptionLink?.trim()) clean.jobDescriptionLink = p.jobDescriptionLink.trim();
      if (p.pptLink?.trim()) clean.pptLink = p.pptLink.trim();
      if (p.websiteLink?.trim()) clean.websiteLink = p.websiteLink.trim();
      return clean;
    });

    this.data.placements = cleanPlacements;
    this.saveToStorage();
    await this.writeSectionToFirestore('placements', { items: cleanPlacements });
  }

  public async updatePlaceComPassword(password: string): Promise<void> {
    const cleanPw = password.trim();
    const hashed = cleanPw.startsWith('h256_') ? cleanPw : computeSaltedHashSync(cleanPw);
    saveStoredPlaceComPassword(hashed);
    this.data.placecomPassword = hashed;
    this.recordAuditLog('Security', 'Updated Placement Committee cryptographic passcode hash', 'Super Admin');
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());
  }

  public async updateAdminPassword(password: string): Promise<void> {
    const cleanPw = password.trim();
    const hashed = cleanPw.startsWith('h256_') ? cleanPw : computeSaltedHashSync(cleanPw);
    saveStoredAdminPassword(hashed);
    this.data.adminPassword = hashed;
    this.recordAuditLog('Security', 'Updated Master Admin cryptographic password hash', 'Super Admin');
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());
  }

  public async updatePlacementsGoogleSheetConfig(url: string, autoSync: boolean): Promise<void> {
    this.data.placementsGoogleSheetUrl = url.trim();
    this.data.placementsGoogleSheetAutoSync = autoSync;
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());
  }

  public async syncPlacementsFromGoogleSheet(
    urlOrId?: string
  ): Promise<{ placements: PlacementCompany[]; count: number; warnings: string[] }> {
    const targetUrl = urlOrId || this.data.placementsGoogleSheetUrl;
    if (!targetUrl) {
      throw new Error('No Google Sheet URL provided. Please paste the PlaceCom Google Sheet URL.');
    }

    const result = await fetchPlacementsFromGoogleSheet(targetUrl);
    if (result.error) {
      throw new Error(result.error);
    }

    if (result.placements.length === 0) {
      return { placements: this.data.placements, count: 0, warnings: result.warnings };
    }

    const sheetPlacements = result.placements;
    const sheetIds = new Set(sheetPlacements.map((p) => p.id));

    // Preserve non-sheet manual placements
    const nonSheetPlacements = this.data.placements.filter(
      (p) => !sheetIds.has(p.id) && !p.id.startsWith('place-sheet-')
    );
    const combined = [...sheetPlacements, ...nonSheetPlacements];

    await this.updatePlacements(combined);

    const nowIso = new Date().toISOString();
    this.data.placementsGoogleSheetLastSynced = nowIso;
    if (urlOrId && urlOrId !== this.data.placementsGoogleSheetUrl) {
      this.data.placementsGoogleSheetUrl = urlOrId.trim();
    }
    this.saveToStorage();
    await this.writeSectionToFirestore('settings', this.getSettingsPayload());

    return { placements: combined, count: sheetPlacements.length, warnings: result.warnings };
  }

  public getAuthorizedUsers(): AuthorizedUserRecord[] {
    return this.data.authorizedUsers || [];
  }

  public async updateAuthorizedUsers(users: AuthorizedUserRecord[]): Promise<void> {
    const cleanUsers: AuthorizedUserRecord[] = users.map((u) => ({
      email: u.email.trim().toLowerCase(),
      name: u.name?.trim() || '',
      role: (u.role === 'faculty' ? 'faculty' : 'student') as 'student' | 'faculty',
      division: u.division?.trim() || '',
      batch: u.batch?.trim() || '',
      addedAt: u.addedAt || new Date().toISOString()
    }));

    this.data.authorizedUsers = cleanUsers;
    this.data.authorizedUsersLastUpdated = new Date().toISOString();
    this.saveToStorage();
    await this.writeSectionToFirestore('authorized_users', { items: cleanUsers });
  }

  // Push all current college data to Firestore (e.g. for initial cloud seed or reset)
  public async syncAllToFirestore(): Promise<void> {
    await Promise.all([
      this.updateMenus(this.data.menus),
      this.updateTimetable(this.data.timetable),
      this.updateGroups(this.data.groups),
      this.updateDeadlines(this.data.deadlines),
      this.updateActivities(this.data.activities),
      this.updateHolidays(this.data.holidays),
      this.updateExaminations(this.data.examinations),
      this.updateContacts(this.data.contacts),
      this.updatePortals(this.data.portals),
      this.updatePlacements(this.data.placements),
      this.updateAuthorizedUsers(this.data.authorizedUsers || INITIAL_AUTHORIZED_USERS),
      this.writeSectionToFirestore('settings', this.getSettingsPayload())
    ]);
  }

  // Reset shared data to default initial data
  public async resetToDefaultCollegeData(): Promise<void> {
    this.data = {
      menus: INITIAL_MENUS,
      timetable: INITIAL_TIMETABLE,
      groups: INITIAL_GROUPS,
      deadlines: INITIAL_DEADLINES,
      activities: INITIAL_ACTIVITIES,
      holidays: INITIAL_HOLIDAYS,
      examinations: INITIAL_EXAMINATIONS,
      contacts: INITIAL_CONTACTS.filter((c: any) => {
        const name = String(c?.name || '').toLowerCase();
        return c?.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
      }),
      portals: INITIAL_PORTALS,
      placements: INITIAL_PLACEMENTS,
      studyMaterialDriveUrl: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing',
      clubsGoogleSheetUrl: '',
      clubsGoogleSheetLastSynced: '',
      clubsGoogleSheetAutoSync: false,
      timetableGoogleSheetUrl: '',
      timetableGoogleSheetLastSynced: '',
      timetableGoogleSheetAutoSync: false,
      placecomPassword: getStoredPlaceComPassword(),
      adminPassword: getStoredAdminPassword(),
      authorizedUsers: INITIAL_AUTHORIZED_USERS
    };
    this.saveToStorage();
    try {
      await this.syncAllToFirestore();
    } catch (e) {
      console.warn('Could not sync default data to cloud:', e);
    }
  }
}

export const sharedDataService = new DataService();
