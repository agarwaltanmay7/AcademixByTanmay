import {
  DailyMenu,
  ClassSession,
  StudentGroup,
  DeadlineItem,
  ClubActivity,
  CollegeHoliday,
  Examination,
  ImportantContact,
  PortalLink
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
  INITIAL_PORTALS
} from '../data/initialData';
import { TIMETABLE_VERSION, WEEKLY_TIMETABLE } from '../data/timetableData';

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
  studyMaterialDriveUrl: string;
}

const SHARED_DATA_STORAGE_KEY = 'academix_shared_college_data_v2';
const TIMETABLE_VERSION_STORAGE_KEY = 'academix_timetable_deployed_version';
const OFFICIAL_PDF_SYNC_KEY = 'academix_official_pdf_sync_2026_v3';

class DataService {
  private data: SharedCollegeData;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.data = this.loadFromStorage();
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

          // If a new weekly timetable version was deployed to Netlify, sync it automatically!
          if (storedTimetableVersion !== TIMETABLE_VERSION) {
            parsed.timetable = WEEKLY_TIMETABLE;
            localStorage.setItem(TIMETABLE_VERSION_STORAGE_KEY, TIMETABLE_VERSION);
            hasUpdated = true;
          }

          // Automatically sync official PDFs (Mess Menu, Emergency Contacts, 2026 University Holidays)
          if (!isOfficialPdfSynced || !parsed.contacts || parsed.contacts.length < 20 || !parsed.holidays || parsed.holidays.length < 15) {
            parsed.menus = INITIAL_MENUS;
            parsed.contacts = INITIAL_CONTACTS;
            parsed.holidays = INITIAL_HOLIDAYS;
            localStorage.setItem(OFFICIAL_PDF_SYNC_KEY, 'true');
            hasUpdated = true;
          }

          // Ensure all 50 groups from official roster are present
          if (!parsed.groups || parsed.groups.length < 50) {
            parsed.groups = INITIAL_GROUPS;
            hasUpdated = true;
          }

          // Auto-sync official SVKM SAP Portal & Study Material Google Drive URL
          if (!parsed.studyMaterialDriveUrl || parsed.studyMaterialDriveUrl.includes('1nmims-hyd-mba-resources')) {
            parsed.studyMaterialDriveUrl = 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing';
            hasUpdated = true;
          }
          if (Array.isArray(parsed.portals)) {
            const sap = parsed.portals.find((p: any) => p.id === 'port-2' || p.name?.toLowerCase().includes('sap'));
            if (sap && sap.url !== 'https://sdc-sppap1.svkm.ac.in:50001/irj/portal') {
              sap.url = 'https://sdc-sppap1.svkm.ac.in:50001/irj/portal';
              hasUpdated = true;
            }
            const hostel = parsed.portals.find((p: any) => p.id === 'port-3' || p.name?.toLowerCase().includes('hostel') || p.name?.toLowerCase().includes('leave'));
            if (hostel && hostel.url !== 'https://www.nmimshyd.in/') {
              hostel.url = 'https://www.nmimshyd.in/';
              hasUpdated = true;
            }
            const library = parsed.portals.find((p: any) => p.id === 'port-4' || p.name?.toLowerCase().includes('library'));
            if (library && library.url !== 'https://svkm.mapmyaccess.com') {
              library.url = 'https://svkm.mapmyaccess.com';
              library.name = "SVKM's Digital Library & EBSCO";
              hasUpdated = true;
            }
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
      studyMaterialDriveUrl: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing'
    };
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(SHARED_DATA_STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Failed saving shared data to localStorage', e);
    }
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

  // Update methods for Centralized Admin
  public updateMenus(menus: DailyMenu[]): void {
    this.data.menus = menus;
    this.saveToStorage();
  }

  public updateTimetable(timetable: ClassSession[]): void {
    this.data.timetable = timetable;
    this.saveToStorage();
  }

  public updateGroups(groups: StudentGroup[]): void {
    this.data.groups = groups;
    this.saveToStorage();
  }

  public updateHolidays(holidays: CollegeHoliday[]): void {
    this.data.holidays = holidays;
    this.saveToStorage();
  }

  public updateExaminations(examinations: Examination[]): void {
    this.data.examinations = examinations;
    this.saveToStorage();
  }

  public updateContacts(contacts: ImportantContact[]): void {
    this.data.contacts = contacts;
    this.saveToStorage();
  }

  public updatePortals(portals: PortalLink[]): void {
    this.data.portals = portals;
    this.saveToStorage();
  }

  public updateStudyMaterialUrl(url: string): void {
    this.data.studyMaterialDriveUrl = url;
    this.saveToStorage();
  }

  public updateActivities(activities: ClubActivity[]): void {
    this.data.activities = activities;
    this.saveToStorage();
  }

  public updateDeadlines(deadlines: DeadlineItem[]): void {
    this.data.deadlines = deadlines;
    this.saveToStorage();
  }

  // Reset shared data to default initial data
  public resetToDefaultCollegeData(): void {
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
      studyMaterialDriveUrl: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing'
    };
    this.saveToStorage();
  }
}

export const sharedDataService = new DataService();
