import { APP_CONFIG, Division } from '../config/appConfig';
import { AcademicYear, StudentTask, UserPreferences, BackupPayload, TimePeriod, NmimsVerifiedUser } from '../types';
import { computeSaltedHashSync, sanitizePlainText, sanitizeSpreadsheetCell } from '../utils/security';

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
  NMIMS_USER: 'academix_nmims_user',
  AUTO_REFRESH_ENABLED: 'academix_auto_refresh_enabled',
  AUTO_REFRESH_INTERVAL: 'academix_auto_refresh_interval',
  TASKS_SAFETY_BACKUP: 'academix_tasks_safety_backup',
  ATTENDANCE_SAFETY_BACKUP: 'academix_attendance_safety_backup',
  CLASS_NOTIFICATIONS_ENABLED: 'academix_class_notifications_enabled',
  CLASS_NOTIFICATION_MINUTES: 'academix_class_notification_minutes',
  CLASS_NOTIFICATION_SOUND: 'academix_class_notification_sound',
  NOTIFIED_CLASSES: 'academix_notified_classes'
};

// Admin salted password hash management (auto-migrates legacy plaintext to salted hash)
export function getStoredAdminPassword(): string {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.ADMIN_PASSWORD);
    if (!val) return APP_CONFIG.ADMIN_DEFAULT_PASSWORD_HASH;
    if (val.startsWith('h256_')) return val;
    const migrated = computeSaltedHashSync(val);
    localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, migrated);
    return migrated;
  } catch {
    return APP_CONFIG.ADMIN_DEFAULT_PASSWORD_HASH;
  }
}

export function saveStoredAdminPassword(passwordOrHash: string): void {
  try {
    const clean = passwordOrHash.trim();
    const hashed = clean.startsWith('h256_') ? clean : computeSaltedHashSync(clean);
    localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, hashed);
  } catch (err) {
    console.warn('Failed to save admin password hash', err);
  }
}

// Placement Committee (PlaceCom) salted password hash management
export function getStoredPlaceComPassword(): string {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.PLACECOM_PASSWORD);
    if (!val) return APP_CONFIG.PLACECOM_DEFAULT_PASSWORD_HASH;
    if (val.startsWith('h256_')) return val;
    const migrated = computeSaltedHashSync(val);
    localStorage.setItem(STORAGE_KEYS.PLACECOM_PASSWORD, migrated);
    return migrated;
  } catch {
    return APP_CONFIG.PLACECOM_DEFAULT_PASSWORD_HASH;
  }
}

export function saveStoredPlaceComPassword(passwordOrHash: string): void {
  try {
    const clean = passwordOrHash.trim();
    const hashed = clean.startsWith('h256_') ? clean : computeSaltedHashSync(clean);
    localStorage.setItem(STORAGE_KEYS.PLACECOM_PASSWORD, hashed);
  } catch (err) {
    console.warn('Failed to save PlaceCom password hash', err);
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

function sanitizeTaskRecord(t: any): StudentTask | null {
  if (!t || typeof t !== 'object' || typeof t.id !== 'string' || typeof t.title !== 'string') {
    return null;
  }
  return {
    ...t,
    id: sanitizePlainText(t.id, 64),
    title: sanitizePlainText(t.title, 240),
    subject: sanitizePlainText(t.subject || 'General', 120),
    description: t.description ? sanitizePlainText(t.description, 1000) : undefined,
    notes: t.notes ? sanitizePlainText(t.notes, 1000) : undefined
  };
}

function sanitizeAttendanceRecord(r: any): import('../types').AttendanceRecord | null {
  if (!r || typeof r !== 'object' || typeof r.subjectName !== 'string') {
    return null;
  }
  const total = Math.max(0, Math.min(500, Number(r.totalClasses) || 0));
  const attended = Math.max(0, Math.min(total, Number(r.attendedClasses) || 0));
  return {
    ...r,
    id: sanitizePlainText(r.id || `att-${r.subjectName}`, 64),
    subjectName: sanitizePlainText(r.subjectName, 160),
    subjectCode: sanitizePlainText(r.subjectCode || '', 32),
    attendedClasses: attended,
    totalClasses: total,
    targetPercentage: Math.max(50, Math.min(100, Number(r.targetPercentage) || 80))
  };
}

export function getStoredTasks(): StudentTask[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_TASKS);
    if (!raw) {
      // Check safety backup to ensure pre-existing tasks are never lost on refresh
      const backup = localStorage.getItem(STORAGE_KEYS.TASKS_SAFETY_BACKUP);
      if (backup) {
        try {
          const parsedBackup = JSON.parse(backup);
          if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
            const validated = parsedBackup.map(sanitizeTaskRecord).filter(Boolean) as StudentTask[];
            localStorage.setItem(STORAGE_KEYS.USER_TASKS, JSON.stringify(validated));
            return validated;
          }
        } catch {}
      }
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const validated = parsed.map(sanitizeTaskRecord).filter(Boolean) as StudentTask[];
      if (validated.length > 0) {
        try {
          localStorage.setItem(STORAGE_KEYS.TASKS_SAFETY_BACKUP, JSON.stringify(validated));
        } catch {}
      }
      return validated;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStoredTasks(tasks: StudentTask[]): void {
  try {
    const validated = (Array.isArray(tasks) ? tasks : [])
      .slice(0, 1000)
      .map(sanitizeTaskRecord)
      .filter(Boolean) as StudentTask[];
    const serialized = JSON.stringify(validated);
    localStorage.setItem(STORAGE_KEYS.USER_TASKS, serialized);
    if (validated.length > 0) {
      localStorage.setItem(STORAGE_KEYS.TASKS_SAFETY_BACKUP, serialized);
    }
  } catch (err) {
    console.warn('Failed to save tasks', err);
  }
}

// User Attendance - Preserved across all app and Google Sheet refreshes
export function getStoredAttendance(): import('../types').AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_ATTENDANCE);
    if (!raw) {
      // Check safety backup
      const backup = localStorage.getItem(STORAGE_KEYS.ATTENDANCE_SAFETY_BACKUP);
      if (backup) {
        try {
          const parsedBackup = JSON.parse(backup);
          if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
            const validated = parsedBackup
              .map(sanitizeAttendanceRecord)
              .filter(Boolean) as import('../types').AttendanceRecord[];
            localStorage.setItem(STORAGE_KEYS.USER_ATTENDANCE, JSON.stringify(validated));
            return validated;
          }
        } catch {}
      }
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const validated = parsed
        .map(sanitizeAttendanceRecord)
        .filter(Boolean) as import('../types').AttendanceRecord[];
      if (validated.length > 0) {
        try {
          localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SAFETY_BACKUP, JSON.stringify(validated));
        } catch {}
      }
      return validated;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStoredAttendance(attendance: import('../types').AttendanceRecord[]): void {
  try {
    const serialized = JSON.stringify(attendance);
    localStorage.setItem(STORAGE_KEYS.USER_ATTENDANCE, serialized);
    if (attendance.length > 0) {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SAFETY_BACKUP, serialized);
    }
  } catch (err) {
    console.warn('Failed to save attendance', err);
  }
}

// Auto-Refresh Configuration
export function getStoredAutoRefreshEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTO_REFRESH_ENABLED);
    return raw !== null ? raw === 'true' : true; // Default ON
  } catch {
    return true;
  }
}

export function saveStoredAutoRefreshEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.AUTO_REFRESH_ENABLED, String(enabled));
  } catch (err) {
    console.warn('Failed to save auto refresh enabled', err);
  }
}

export function getStoredAutoRefreshInterval(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTO_REFRESH_INTERVAL);
    if (!raw) return 60; // 60 seconds default
    const num = parseInt(raw, 10);
    return isNaN(num) || num < 10 ? 60 : num;
  } catch {
    return 60;
  }
}

export function saveStoredAutoRefreshInterval(seconds: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.AUTO_REFRESH_INTERVAL, String(seconds));
  } catch (err) {
    console.warn('Failed to save auto refresh interval', err);
  }
}

// Class Push Notifications Configuration (20 mins before class)
export function getStoredClassNotificationsEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLASS_NOTIFICATIONS_ENABLED);
    return raw !== null ? raw === 'true' : true; // Default ON
  } catch {
    return true;
  }
}

export function saveStoredClassNotificationsEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CLASS_NOTIFICATIONS_ENABLED, String(enabled));
  } catch (err) {
    console.warn('Failed to save class notifications setting', err);
  }
}

export function getStoredClassNotificationMinutes(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLASS_NOTIFICATION_MINUTES);
    if (!raw) return 20; // 20 minutes before class
    const num = parseInt(raw, 10);
    return isNaN(num) || num < 1 ? 20 : num;
  } catch {
    return 20;
  }
}

export function saveStoredClassNotificationMinutes(minutes: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CLASS_NOTIFICATION_MINUTES, String(minutes));
  } catch (err) {
    console.warn('Failed to save notification minutes', err);
  }
}

export function getStoredClassNotificationSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLASS_NOTIFICATION_SOUND);
    return raw !== null ? raw === 'true' : true;
  } catch {
    return true;
  }
}

export function saveStoredClassNotificationSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CLASS_NOTIFICATION_SOUND, String(enabled));
  } catch (err) {
    console.warn('Failed to save notification sound setting', err);
  }
}

export function getStoredNotifiedClasses(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFIED_CLASSES);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveStoredNotifiedClasses(records: Record<string, number>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFIED_CLASSES, JSON.stringify(records));
  } catch (err) {
    console.warn('Failed to save notified classes record', err);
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

// Export Attendance & Tasks as clean CSV for Excel / Google Sheets
export function exportAttendanceAndTasksAsCSV(): string {
  const attendance = getStoredAttendance();
  const tasks = getStoredTasks();
  const div = getStoredDivision() || 'E';
  const grp = getStoredGroup() || 'Group 1';
  const student = getStoredStudentName() || 'Student';

  const escapeCsv = (val: string | number | undefined) => {
    const safeCell = sanitizeSpreadsheetCell(val);
    const str = String(safeCell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [
    `AcadeMIX Student Export - ${student} (Division ${div}, ${grp})`,
    `Exported At,${new Date().toLocaleString()}`,
    '',
    '--- ATTENDANCE SUMMARY ---',
    'Subject,Credits,Attended,Total Held,Max Term Classes,Attendance %,Target %,Last Marked Date'
  ];

  attendance.forEach((r) => {
    const pct = r.totalClasses > 0 ? Math.round((r.attendedClasses / r.totalClasses) * 100) : 100;
    lines.push(
      [
        escapeCsv(r.subjectName),
        escapeCsv(r.credits ?? ''),
        escapeCsv(r.attendedClasses),
        escapeCsv(r.totalClasses),
        escapeCsv(r.maxClassesTerm ?? ''),
        escapeCsv(`${pct}%`),
        escapeCsv(`${r.targetPercentage}%`),
        escapeCsv(r.lastMarkedDate || '—')
      ].join(',')
    );
  });

  lines.push(
    '',
    '--- PERSONAL TASKS & DEADLINES ---',
    'Title,Subject,Type,Priority,Status,Due Date,Due Time,Notes'
  );

  tasks.forEach((t) => {
    lines.push(
      [
        escapeCsv(t.title),
        escapeCsv(t.subject),
        escapeCsv(t.type),
        escapeCsv(t.priority),
        escapeCsv(t.status),
        escapeCsv(t.dueDate),
        escapeCsv(t.dueTime || ''),
        escapeCsv(t.description || t.notes || '')
      ].join(',')
    );
  });

  return lines.join('\r\n');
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

export const SUBJECT_LIMITS: Record<string, { credits: number; maxClasses: number }> = {
  'Macroeconomics': { credits: 3, maxClasses: 20 },
  'Industry and Competitive Landscape Analysis': { credits: 1.5, maxClasses: 10 },
  'Managerial Communication II': { credits: 1.5, maxClasses: 10 },
  'Management Accounting for Decision Making': { credits: 3, maxClasses: 20 },
  'Value, Risk and Capital Markets': { credits: 1.5, maxClasses: 10 },
  'Marketing Management 2': { credits: 3, maxClasses: 20 },
  'Organizational Behaviour 2': { credits: 3, maxClasses: 20 },
  'Storytelling with Data': { credits: 1.5, maxClasses: 10 },
  'Modelling & Optimization for Business Decisions': { credits: 3, maxClasses: 20 }
};

const SUBJECT_SHORTCODE_MAP: Record<string, string> = {
  'ma': 'Macroeconomics',
  'macroeconomics': 'Macroeconomics',
  'managerial accounting (ma)': 'Macroeconomics',
  'icla': 'Industry and Competitive Landscape Analysis',
  'indian culture & leadership approach (icla)': 'Industry and Competitive Landscape Analysis',
  'mc-ii': 'Managerial Communication II',
  'mc': 'Managerial Communication II',
  'madm': 'Management Accounting for Decision Making',
  'management accounting for decision making (madm)': 'Management Accounting for Decision Making',
  'vrc': 'Value, Risk and Capital Markets',
  'verbal reasoning & communication (vrc)': 'Value, Risk and Capital Markets',
  'mm-ii': 'Marketing Management 2',
  'mm-i': 'Marketing Management 2',
  'mm': 'Marketing Management 2',
  'marketing management ii': 'Marketing Management 2',
  'marketing management ii (mm-ii)': 'Marketing Management 2',
  'marketing management i (mm-i)': 'Marketing Management 2',
  'ob-ii': 'Organizational Behaviour 2',
  'ob': 'Organizational Behaviour 2',
  'organizational behaviour ii': 'Organizational Behaviour 2',
  'organizational behaviour ii (ob-ii)': 'Organizational Behaviour 2',
  'std': 'Storytelling with Data',
  'strategic management & design (std)': 'Storytelling with Data',
  'mobd': 'Modelling & Optimization for Business Decisions',
  'managing organizational behaviour & dynamics (mobd)': 'Modelling & Optimization for Business Decisions'
};

export function resolveCanonicalSubjectName(subjectOrCode: string): string {
  if (!subjectOrCode) return '';
  const trimmed = subjectOrCode.trim();
  const mapped = SUBJECT_SHORTCODE_MAP[trimmed.toLowerCase()];
  return mapped || trimmed;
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
    localStorage.removeItem(STORAGE_KEYS.TASKS_SAFETY_BACKUP);
    localStorage.removeItem(STORAGE_KEYS.USER_ATTENDANCE);
    localStorage.removeItem(STORAGE_KEYS.ATTENDANCE_SAFETY_BACKUP);
    localStorage.removeItem(STORAGE_KEYS.NOTIFIED_CLASSES);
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
