import { APP_CONFIG, Division } from '../config/appConfig';
import { AcademicYear, StudentTask, UserPreferences, BackupPayload, TimePeriod, NmimsVerifiedUser } from '../types';

const STORAGE_KEYS = {
  VERSION: 'academix_storage_version',
  YEAR: 'academix_year',
  DIVISION: 'academix_division',
  GROUP: 'academix_group',
  STUDENT_NAME: 'academix_student_name',
  DEVICE_ID: 'academix_device_id',
  THEME: 'academix_theme',
  USER_TASKS: 'academix_user_tasks',
  PREFERENCES: 'academix_preferences',
  SIMULATED_TIME: 'academix_simulated_time',
  ADMIN_PASSWORD: 'academix_admin_password',
  PLACECOM_PASSWORD: 'academix_placecom_password',
  USER_ATTENDANCE: 'academix_user_attendance',
  NMIMS_USER: 'academix_nmims_user'
};

// Admin custom password management
export function getStoredAdminPassword(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_PASSWORD) || APP_CONFIG.ADMIN_DEFAULT_PASSWORD;
  } catch {
    return APP_CONFIG.ADMIN_DEFAULT_PASSWORD;
  }
}

export function saveStoredAdminPassword(password: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, password);
  } catch (err) {
    console.warn('Failed to save admin password', err);
  }
}

// Placement Committee (PlaceCom) custom password management
export function getStoredPlaceComPassword(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.PLACECOM_PASSWORD) || APP_CONFIG.PLACECOM_DEFAULT_PASSWORD;
  } catch {
    return APP_CONFIG.PLACECOM_DEFAULT_PASSWORD;
  }
}

export function saveStoredPlaceComPassword(password: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PLACECOM_PASSWORD, password);
  } catch (err) {
    console.warn('Failed to save PlaceCom password', err);
  }
}

// NMIMS Institutional User Authentication & Access Management
export function getStoredNmimsUser(): NmimsVerifiedUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NMIMS_USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.email === 'string') {
      const email = parsed.email.trim().toLowerCase();
      // Verify domain validity (@nmims.in or @nmims.edu) or master admin
      if (
        email.endsWith('@nmims.in') ||
        email.endsWith('@nmims.edu') ||
        email.endsWith('.nmims.edu') ||
        email.endsWith('.nmims.in') ||
        email === 'agarwaltanmay7@gmail.com'
      ) {
        return parsed;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredNmimsUser(user: NmimsVerifiedUser): void {
  try {
    localStorage.setItem(STORAGE_KEYS.NMIMS_USER, JSON.stringify(user));
  } catch (err) {
    console.warn('Failed to save NMIMS user', err);
  }
}

export function removeStoredNmimsUser(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.NMIMS_USER);
  } catch {}
}

// Anonymous device ID generator without fingerprinting
export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    if (existing && existing.length > 8) {
      return existing;
    }
    const newId = 'dev-' + Math.random().toString(36).substring(2, 10) + '-' + Date.now().toString(36);
    localStorage.setItem(STORAGE_KEYS.DEVICE_ID, newId);
    return newId;
  } catch {
    return 'dev-ephemeral-' + Date.now();
  }
}

export function getStoredYear(): AcademicYear | null {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.YEAR);
    if (val === 'first_year' || val === 'second_year') return val;
    return null;
  } catch {
    return null;
  }
}

export function saveStoredYear(year: AcademicYear): void {
  try {
    localStorage.setItem(STORAGE_KEYS.YEAR, year);
    localStorage.setItem(STORAGE_KEYS.VERSION, String(APP_CONFIG.STORAGE_VERSION));
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

export function getStoredDivision(): Division | null {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.DIVISION);
    if (val && APP_CONFIG.DIVISIONS.includes(val as Division)) return val as Division;
    return null;
  } catch {
    return null;
  }
}

export function saveStoredDivision(div: Division): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DIVISION, div);
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

export function getStoredGroup(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.GROUP);
  } catch {
    return null;
  }
}

export function saveStoredGroup(group: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.GROUP, group);
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

export function getStoredStudentName(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.STUDENT_NAME);
  } catch {
    return null;
  }
}

export function saveStoredStudentName(name: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENT_NAME, name);
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

export function getStoredTheme(): 'light' | 'dark' | 'system' {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.THEME);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
    return 'system';
  } catch {
    return 'system';
  }
}

export function saveStoredTheme(theme: 'light' | 'dark' | 'system'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

export function getStoredSimulatedTime(): TimePeriod | 'live' {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.SIMULATED_TIME);
    if (val && ['live', 'morning', 'noon', 'transition_1', 'evening', 'transition_2', 'night'].includes(val)) {
      return val as TimePeriod | 'live';
    }
    return 'live';
  } catch {
    return 'live';
  }
}

export function saveStoredSimulatedTime(timePeriod: TimePeriod | 'live'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SIMULATED_TIME, timePeriod);
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

// User tasks - Initialized empty for every student
const DEFAULT_TASKS: StudentTask[] = [];

export function getStoredTasks(): StudentTask[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_TASKS);
    if (!raw) {
      saveStoredTasks([]);
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // If the stored tasks are only the old default dummy sample tasks, clean them out
      const isOnlyOldSampleTasks =
        parsed.length > 0 &&
        parsed.every((t) => ['task-1', 'task-2', 'task-3', 'task-4', 'task-5'].includes(t.id));
      if (isOnlyOldSampleTasks) {
        saveStoredTasks([]);
        return [];
      }
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStoredTasks(tasks: StudentTask[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.warn('Failed to save tasks', err);
  }
}

// User Attendance
export function getStoredAttendance(): import('../types').AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_ATTENDANCE);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStoredAttendance(attendance: import('../types').AttendanceRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_ATTENDANCE, JSON.stringify(attendance));
  } catch (err) {
    console.warn('Failed to save attendance', err);
  }
}

// Full backup exporter
export function exportUserDataAsJSON(): string {
  const deviceId = getOrCreateDeviceId();
  const preferences: UserPreferences = {
    year: getStoredYear() || undefined,
    division: getStoredDivision() || undefined,
    group: getStoredGroup() || undefined,
    studentName: getStoredStudentName() || undefined,
    theme: getStoredTheme(),
    deviceId,
    simulatedTimePeriod: getStoredSimulatedTime()
  };

  const tasks = getStoredTasks();
  const attendance = getStoredAttendance();

  const payload: BackupPayload = {
    version: APP_CONFIG.STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    deviceId,
    preferences,
    tasks,
    attendance
  };

  return JSON.stringify(payload, null, 2);
}

// Restore validator & applier
export function restoreUserDataFromJSON(jsonString: string): { success: boolean; message: string } {
  try {
    const data = JSON.parse(jsonString);
    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Invalid JSON file format.' };
    }
    if (typeof data.version !== 'number') {
      return { success: false, message: 'Missing AcadeMIX backup schema version.' };
    }

    if (data.preferences) {
      if (data.preferences.year) saveStoredYear(data.preferences.year);
      if (data.preferences.division) saveStoredDivision(data.preferences.division);
      if (data.preferences.group) saveStoredGroup(data.preferences.group);
      if (data.preferences.studentName) saveStoredStudentName(data.preferences.studentName);
      if (data.preferences.theme) saveStoredTheme(data.preferences.theme);
      if (data.preferences.simulatedTimePeriod) saveStoredSimulatedTime(data.preferences.simulatedTimePeriod);
    }

    if (Array.isArray(data.tasks)) {
      saveStoredTasks(data.tasks);
    }
    
    if (Array.isArray(data.attendance)) {
      saveStoredAttendance(data.attendance);
    }

    return { success: true, message: 'Data successfully restored!' };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown parsing error';
    return { success: false, message: `Failed to parse backup file: ${errorMsg}` };
  }
}

// Reset AcadeMIX: removes user-specific settings and tasks but preserves shared college data
export function resetAcadeMIXUserData(): void {
  try {
    const preserveDeviceId = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    localStorage.removeItem(STORAGE_KEYS.YEAR);
    localStorage.removeItem(STORAGE_KEYS.DIVISION);
    localStorage.removeItem(STORAGE_KEYS.GROUP);
    localStorage.removeItem(STORAGE_KEYS.STUDENT_NAME);
    localStorage.removeItem(STORAGE_KEYS.USER_TASKS);
    localStorage.removeItem(STORAGE_KEYS.USER_ATTENDANCE);
    localStorage.removeItem(STORAGE_KEYS.SIMULATED_TIME);
    localStorage.removeItem(STORAGE_KEYS.NMIMS_USER);
    // Keep deviceId so anonymous metrics don't fragment, or regenerate
    if (preserveDeviceId) {
      localStorage.setItem(STORAGE_KEYS.DEVICE_ID, preserveDeviceId);
    }
  } catch (err) {
    console.warn('Reset error', err);
  }
}
