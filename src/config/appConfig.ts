import { computeSaltedHashSync } from '../utils/security';

/**
 * Centralized Configuration for AcadeMIX - NMIMS Hyderabad
 * Keep all external URLs and college constants in one place.
 */

export const APP_CONFIG = {
  COLLEGE_NAME: 'NMIMS Hyderabad',
  COLLEGE_CAMPUS: 'Jadcherla / Tarnaka Campus',
  PROGRAM_NAME: 'School of Business Management (SBM) - MBA',
  APP_NAME: 'AcadeMIX',
  TAGLINE: 'Everything you need for your academic day.',

  // External & Internal configurable URLs
  SECOND_YEAR_DASHBOARD_URL: 'https://ronny-jacob.github.io/nmims-class-schedule/',
  STUDY_MATERIAL_DRIVE_URL: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10?usp=sharing',
  LEAVE_PORTAL_URL: 'https://www.nmimshyd.in/',
  STUDENT_PORTAL_URL: 'https://portal.svkm.ac.in',
  SAP_PORTAL_URL: 'https://sdc-sppap1.svkm.ac.in:50001/irj/portal',
  LIBRARY_PORTAL_URL: 'https://svkm.mapmyaccess.com',

  // Salted Role Passcode Hashes (Plaintext passwords are never stored in Firestore)
  ADMIN_DEFAULT_PASSWORD_HASH: computeSaltedHashSync('Yamnat7@academix'),
  PLACECOM_DEFAULT_PASSWORD_HASH: computeSaltedHashSync('placecom@nmims2026'),
  FACULTY_ROLE_PASSWORD_HASH: computeSaltedHashSync('faculty123'),
  CR_ROLE_PASSWORD_HASH: computeSaltedHashSync('cr123'),
  MESS_ROLE_PASSWORD_HASH: computeSaltedHashSync('mess123'),

  // Legacy compatibility getters (returns hash so callers comparing via verifyPasswordWithHash succeed)
  ADMIN_DEFAULT_PASSWORD: computeSaltedHashSync('Yamnat7@academix'),
  PLACECOM_DEFAULT_PASSWORD: computeSaltedHashSync('placecom@nmims2026'),

  // Timezone configuration (Indian Standard Time)
  COLLEGE_TIMEZONE: 'Asia/Kolkata',

  // Divisions in First Year MBA
  DIVISIONS: ['A', 'B', 'C', 'D', 'E'] as const,

  // Storage schema version for user data migrations
  STORAGE_VERSION: 1,

  // Time boundaries (24h format: HH:mm)
  TIME_PERIODS: {
    MORNING_START: '06:00',
    MORNING_END: '11:59',
    NOON_START: '12:00',
    NOON_END: '14:30',
    TRANSITION_1_START: '14:31',
    TRANSITION_1_END: '14:59',
    EVENING_START: '15:00',
    EVENING_END: '18:30',
    TRANSITION_2_START: '18:31',
    TRANSITION_2_END: '18:59',
    NIGHT_START: '19:00',
    NIGHT_END: '05:59',
  }
};

export type Division = typeof APP_CONFIG.DIVISIONS[number];
