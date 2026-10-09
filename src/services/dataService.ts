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
  AuthorizedUserRecord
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
  fetchPlacementsFromGoogleSheet
} from './googleSheetsSync';
import {
  saveStoredPlaceComPassword,
  getStoredPlaceComPassword
} from './storage';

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
  placementsGoogleSheetUrl?: string;
  placementsGoogleSheetLastSynced?: string;
  placementsGoogleSheetAutoSync?: boolean;
  authorizedUsers?: AuthorizedUserRecord[];
  authorizedUsersLastUpdated?: string;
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
        if (!docData) return;

        if (id === 'placements' && Array.isArray(docData.items) && docData.items.length > 0) {
          this.data.placements = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'menus' && Array.isArray(docData.items)) {
          this.data.menus = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'timetable' && Array.isArray(docData.items)) {
          this.data.timetable = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'groups' && Array.isArray(docData.items)) {
          this.data.groups = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'deadlines' && Array.isArray(docData.items)) {
          this.data.deadlines = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'activities' && Array.isArray(docData.items)) {
          this.data.activities = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'holidays' && Array.isArray(docData.items)) {
          this.data.holidays = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'examinations' && Array.isArray(docData.items)) {
          this.data.examinations = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'contacts' && Array.isArray(docData.items)) {
          this.data.contacts = docData.items.filter((c: any) => {
            const name = String(c.name || '').toLowerCase();
            return c.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
          });
          hasCloudUpdates = true;
        } else if (id === 'portals' && Array.isArray(docData.items)) {
          this.data.portals = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'authorized_users' && Array.isArray(docData.items)) {
          this.data.authorizedUsers = docData.items;
          hasCloudUpdates = true;
        } else if (id === 'settings') {
          if (typeof docData.studyMaterialDriveUrl === 'string') {
            this.data.studyMaterialDriveUrl = docData.studyMaterialDriveUrl;
            hasCloudUpdates = true;
          }
          if (typeof docData.placecomPassword === 'string') {
            this.data.placecomPassword = docData.placecomPassword;
            saveStoredPlaceComPassword(docData.placecomPassword);
            hasCloudUpdates = true;
          }
        }
      });

      if (hasCloudUpdates) {
        this.lastCloudSyncTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        try {
          localStorage.setItem(SHARED_DATA_STORAGE_KEY, JSON.stringify(this.data));
        } catch {}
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
      const storedTimetableVersion = localStorage.getItem(TIMETABLE_VERSION_STORAGE_KEY);
      const isOfficialPdfSynced = localStorage.getItem(OFFICIAL_PDF_SYNC_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && Array.isArray(parsed.menus) && Array.isArray(parsed.timetable)) {
          let hasUpdated = false;

          // If a new weekly timetable version was deployed, sync it automatically
          if (storedTimetableVersion !== TIMETABLE_VERSION) {
            parsed.timetable = WEEKLY_TIMETABLE;
            localStorage.setItem(TIMETABLE_VERSION_STORAGE_KEY, TIMETABLE_VERSION);
            hasUpdated = true;
          }

          // Automatically sync official PDFs if missing or outdated
          if (!isOfficialPdfSynced || !parsed.contacts || parsed.contacts.length < 20 || !parsed.holidays || parsed.holidays.length < 15) {
            parsed.menus = INITIAL_MENUS;
            parsed.contacts = INITIAL_CONTACTS;
            parsed.holidays = INITIAL_HOLIDAYS;
            localStorage.setItem(OFFICIAL_PDF_SYNC_KEY, 'true');
            hasUpdated = true;
          }

          // Ensure Dr. Tony Pius is completely purged from contacts
          if (Array.isArray(parsed.contacts)) {
            parsed.contacts = parsed.contacts.filter((c: any) => {
              const name = String(c.name || '').toLowerCase();
              return c.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
            });
          }

          if (!parsed.groups || parsed.groups.length < 50) {
            parsed.groups = INITIAL_GROUPS;
            hasUpdated = true;
          }

          if (!parsed.activities || !Array.isArray(parsed.activities)) {
            parsed.activities = INITIAL_ACTIVITIES;
            hasUpdated = true;
          }

          if (!parsed.placements || !Array.isArray(parsed.placements) || parsed.placements.length === 0) {
            parsed.placements = INITIAL_PLACEMENTS;
            hasUpdated = true;
          }

          if (!parsed.authorizedUsers || !Array.isArray(parsed.authorizedUsers) || parsed.authorizedUsers.length === 0) {
            parsed.authorizedUsers = INITIAL_AUTHORIZED_USERS;
            hasUpdated = true;
          }

          if (!parsed.studyMaterialDriveUrl || parsed.studyMaterialDriveUrl.includes('1nmims-hyd-mba-resources')) {
            parsed.studyMaterialDriveUrl = 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing';
            hasUpdated = true;
          }

          if (hasUpdated) {
            try {
              localStorage.setItem(SHARED_DATA_STORAGE_KEY, JSON.stringify(parsed));
            } catch {}
          }

          return parsed;
        }
      }
      localStorage.setItem(TIMETABLE_VERSION_STORAGE_KEY, TIMETABLE_VERSION);
      localStorage.setItem(OFFICIAL_PDF_SYNC_KEY, 'true');
    } catch (e) {
      console.warn('Could not load shared data from localStorage, using initial mock data.', e);
    }

    return {
      menus: INITIAL_MENUS,
      timetable: INITIAL_TIMETABLE,
      groups: INITIAL_GROUPS,
      deadlines: INITIAL_DEADLINES,
      activities: INITIAL_ACTIVITIES,
      holidays: INITIAL_HOLIDAYS,
      examinations: INITIAL_EXAMINATIONS,
      contacts: INITIAL_CONTACTS,
      portals: INITIAL_PORTALS,
      placements: INITIAL_PLACEMENTS,
      studyMaterialDriveUrl: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing',
      clubsGoogleSheetUrl: '',
      clubsGoogleSheetLastSynced: '',
      clubsGoogleSheetAutoSync: false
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
            if (!docData) return;

            if (id === 'menus' && Array.isArray(docData.items)) {
              this.data.menus = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'timetable' && Array.isArray(docData.items)) {
              this.data.timetable = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'groups' && Array.isArray(docData.items)) {
              this.data.groups = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'deadlines' && Array.isArray(docData.items)) {
              this.data.deadlines = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'activities' && Array.isArray(docData.items)) {
              this.data.activities = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'holidays' && Array.isArray(docData.items)) {
              this.data.holidays = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'examinations' && Array.isArray(docData.items)) {
              this.data.examinations = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'contacts' && Array.isArray(docData.items)) {
              this.data.contacts = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'portals' && Array.isArray(docData.items)) {
              this.data.portals = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'placements' && Array.isArray(docData.items)) {
              this.data.placements = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'authorized_users' && Array.isArray(docData.items)) {
              this.data.authorizedUsers = docData.items;
              hasCloudUpdates = true;
            } else if (id === 'settings') {
              if (typeof docData.studyMaterialDriveUrl === 'string') {
                this.data.studyMaterialDriveUrl = docData.studyMaterialDriveUrl;
                hasCloudUpdates = true;
              }
              if (typeof docData.clubsGoogleSheetUrl === 'string') {
                this.data.clubsGoogleSheetUrl = docData.clubsGoogleSheetUrl;
                hasCloudUpdates = true;
              }
              if (typeof docData.clubsGoogleSheetLastSynced === 'string') {
                this.data.clubsGoogleSheetLastSynced = docData.clubsGoogleSheetLastSynced;
                hasCloudUpdates = true;
              }
              if (typeof docData.clubsGoogleSheetAutoSync === 'boolean') {
                this.data.clubsGoogleSheetAutoSync = docData.clubsGoogleSheetAutoSync;
                hasCloudUpdates = true;
              }
              if (typeof docData.placecomPassword === 'string') {
                this.data.placecomPassword = docData.placecomPassword;
                saveStoredPlaceComPassword(docData.placecomPassword);
                hasCloudUpdates = true;
              }
              if (typeof docData.placementsGoogleSheetUrl === 'string') {
                this.data.placementsGoogleSheetUrl = docData.placementsGoogleSheetUrl;
                hasCloudUpdates = true;
              }
              if (typeof docData.placementsGoogleSheetLastSynced === 'string') {
                this.data.placementsGoogleSheetLastSynced = docData.placementsGoogleSheetLastSynced;
                hasCloudUpdates = true;
              }
              if (typeof docData.placementsGoogleSheetAutoSync === 'boolean') {
                this.data.placementsGoogleSheetAutoSync = docData.placementsGoogleSheetAutoSync;
                hasCloudUpdates = true;
              }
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

  // Update methods for Centralized Admin with Firestore persistence
  public async updateMenus(menus: DailyMenu[]): Promise<void> {
    this.data.menus = menus;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'menus'), {
        sectionId: 'menus',
        items: menus,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateMenus error (saved locally):', error);
    }
  }

  public async updateTimetable(timetable: ClassSession[]): Promise<void> {
    this.data.timetable = timetable;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'timetable'), {
        sectionId: 'timetable',
        items: timetable,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateTimetable error (saved locally):', error);
    }
  }

  public async updateGroups(groups: StudentGroup[]): Promise<void> {
    this.data.groups = groups;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'groups'), {
        sectionId: 'groups',
        items: groups,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateGroups error (saved locally):', error);
    }
  }

  public async updateHolidays(holidays: CollegeHoliday[]): Promise<void> {
    this.data.holidays = holidays;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'holidays'), {
        sectionId: 'holidays',
        items: holidays,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateHolidays error (saved locally):', error);
    }
  }

  public async updateExaminations(examinations: Examination[]): Promise<void> {
    this.data.examinations = examinations;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'examinations'), {
        sectionId: 'examinations',
        items: examinations,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateExaminations error (saved locally):', error);
    }
  }

  public async updateContacts(contacts: ImportantContact[]): Promise<void> {
    const cleanContacts = contacts.filter((c) => {
      const name = String(c.name || '').toLowerCase();
      return c.id !== 'con-med-1' && !name.includes('tony') && !name.includes('pius');
    });
    this.data.contacts = cleanContacts;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'contacts'), {
        sectionId: 'contacts',
        items: cleanContacts,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateContacts error (saved locally):', error);
    }
  }

  public async updatePortals(portals: PortalLink[]): Promise<void> {
    this.data.portals = portals;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'portals'), {
        sectionId: 'portals',
        items: portals,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updatePortals error (saved locally):', error);
    }
  }

  public async updateStudyMaterialUrl(url: string): Promise<void> {
    this.data.studyMaterialDriveUrl = url;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'settings'), {
        sectionId: 'settings',
        studyMaterialDriveUrl: url,
        clubsGoogleSheetUrl: this.data.clubsGoogleSheetUrl || '',
        clubsGoogleSheetAutoSync: Boolean(this.data.clubsGoogleSheetAutoSync),
        clubsGoogleSheetLastSynced: this.data.clubsGoogleSheetLastSynced || '',
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateStudyMaterialUrl error (saved locally):', error);
    }
  }

  public async updateClubsGoogleSheetConfig(url: string, autoSync: boolean = false): Promise<void> {
    this.data.clubsGoogleSheetUrl = url.trim();
    this.data.clubsGoogleSheetAutoSync = autoSync;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'settings'), {
        sectionId: 'settings',
        studyMaterialDriveUrl: this.data.studyMaterialDriveUrl || '',
        clubsGoogleSheetUrl: url.trim(),
        clubsGoogleSheetAutoSync: autoSync,
        clubsGoogleSheetLastSynced: this.data.clubsGoogleSheetLastSynced || '',
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateClubsGoogleSheetConfig error (saved locally):', error);
    }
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

    try {
      await setDoc(doc(db, 'college_sections', 'settings'), {
        sectionId: 'settings',
        studyMaterialDriveUrl: this.data.studyMaterialDriveUrl || '',
        clubsGoogleSheetUrl: this.data.clubsGoogleSheetUrl || '',
        clubsGoogleSheetAutoSync: Boolean(this.data.clubsGoogleSheetAutoSync),
        clubsGoogleSheetLastSynced: nowIso,
        updatedAt: nowIso,
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Failed to update settings sync timestamp to Firestore:', error);
    }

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
    try {
      await setDoc(doc(db, 'college_sections', 'activities'), {
        sectionId: 'activities',
        items: cleanActivities,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateActivities error (saved locally):', error);
      throw error;
    }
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
    this.notify();
    this.broadcastLocalUpdate('placements');

    let syncError: any = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await setDoc(doc(db, 'college_sections', 'placements'), {
          sectionId: 'placements',
          items: cleanPlacements,
          updatedAt: new Date().toISOString(),
          updatedBy: auth.currentUser?.email || 'placecom'
        });
        this.lastCloudSyncTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        syncError = null;
        break;
      } catch (error) {
        syncError = error;
        console.warn(`Firestore updatePlacements attempt ${attempt} warning:`, error);
        if (attempt < 2) {
          await new Promise((res) => setTimeout(res, 400));
        }
      }
    }

    if (syncError) {
      console.error('Failed pushing placements update to Firestore cloud:', syncError);
      throw new Error(`Cloud database write failed: ${syncError.message || 'Network error'}. Changes are saved locally only.`);
    }
  }

  public async updatePlaceComPassword(password: string): Promise<void> {
    const cleanPw = password.trim();
    saveStoredPlaceComPassword(cleanPw);
    this.data.placecomPassword = cleanPw;
    this.saveToStorage();
    this.notify();
    try {
      await setDoc(doc(db, 'college_sections', 'settings'), {
        sectionId: 'settings',
        studyMaterialDriveUrl: this.data.studyMaterialDriveUrl || '',
        clubsGoogleSheetUrl: this.data.clubsGoogleSheetUrl || '',
        clubsGoogleSheetAutoSync: Boolean(this.data.clubsGoogleSheetAutoSync),
        clubsGoogleSheetLastSynced: this.data.clubsGoogleSheetLastSynced || '',
        placecomPassword: cleanPw,
        placementsGoogleSheetUrl: this.data.placementsGoogleSheetUrl || '',
        placementsGoogleSheetAutoSync: Boolean(this.data.placementsGoogleSheetAutoSync),
        placementsGoogleSheetLastSynced: this.data.placementsGoogleSheetLastSynced || '',
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updatePlaceComPassword notice (saved locally):', error);
    }
  }

  public async updatePlacementsGoogleSheetConfig(url: string, autoSync: boolean): Promise<void> {
    this.data.placementsGoogleSheetUrl = url.trim();
    this.data.placementsGoogleSheetAutoSync = autoSync;
    this.saveToStorage();
    this.notify();
    try {
      await setDoc(doc(db, 'college_sections', 'settings'), {
        sectionId: 'settings',
        studyMaterialDriveUrl: this.data.studyMaterialDriveUrl || '',
        clubsGoogleSheetUrl: this.data.clubsGoogleSheetUrl || '',
        clubsGoogleSheetAutoSync: Boolean(this.data.clubsGoogleSheetAutoSync),
        clubsGoogleSheetLastSynced: this.data.clubsGoogleSheetLastSynced || '',
        placecomPassword: this.data.placecomPassword || getStoredPlaceComPassword(),
        placementsGoogleSheetUrl: url.trim(),
        placementsGoogleSheetAutoSync: autoSync,
        placementsGoogleSheetLastSynced: this.data.placementsGoogleSheetLastSynced || '',
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updatePlacementsGoogleSheetConfig error (saved locally):', error);
    }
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
    this.notify();

    try {
      await setDoc(doc(db, 'college_sections', 'settings'), {
        sectionId: 'settings',
        studyMaterialDriveUrl: this.data.studyMaterialDriveUrl || '',
        clubsGoogleSheetUrl: this.data.clubsGoogleSheetUrl || '',
        clubsGoogleSheetAutoSync: Boolean(this.data.clubsGoogleSheetAutoSync),
        clubsGoogleSheetLastSynced: this.data.clubsGoogleSheetLastSynced || '',
        placecomPassword: this.data.placecomPassword || getStoredPlaceComPassword(),
        placementsGoogleSheetUrl: this.data.placementsGoogleSheetUrl || '',
        placementsGoogleSheetAutoSync: Boolean(this.data.placementsGoogleSheetAutoSync),
        placementsGoogleSheetLastSynced: nowIso,
        updatedAt: nowIso,
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (err) {
      console.warn('Firestore settings update warning:', err);
    }

    return { placements: combined, count: sheetPlacements.length, warnings: result.warnings };
  }

  public async updateDeadlines(deadlines: DeadlineItem[]): Promise<void> {
    this.data.deadlines = deadlines;
    this.saveToStorage();
    try {
      await setDoc(doc(db, 'college_sections', 'deadlines'), {
        sectionId: 'deadlines',
        items: deadlines,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.warn('Firestore updateDeadlines error (saved locally):', error);
    }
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

    try {
      const docRef = doc(db, 'college_sections', 'authorized_users');
      await setDoc(docRef, {
        sectionId: 'authorized_users',
        items: cleanUsers,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
      this.broadcastLocalUpdate('cloud_sync');
    } catch (err) {
      console.warn('Failed pushing authorized users to Firestore:', err);
      throw err;
    }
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
      this.updateStudyMaterialUrl(this.data.studyMaterialDriveUrl)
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
      contacts: INITIAL_CONTACTS,
      portals: INITIAL_PORTALS,
      placements: INITIAL_PLACEMENTS,
      studyMaterialDriveUrl: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing'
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
