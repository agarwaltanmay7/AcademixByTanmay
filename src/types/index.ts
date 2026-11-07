import { Division } from '../config/appConfig';

export type AcademicYear = 'first_year' | 'second_year';

export type TimePeriod = 'morning' | 'noon' | 'transition_1' | 'evening' | 'transition_2' | 'night';

export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export interface MealPulseCounts {
  great: number;
  average: number;
  queue: number;
  updatedDate?: string; // YYYY-MM-DD
}

export interface MealRsvpCounts {
  eating: number;
  skipping: number;
  updatedDate?: string; // YYYY-MM-DD
}

export interface AdminAuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  section: string;
  action: string;
}

export interface DailyMenu {
  id: string;
  date: string; // YYYY-MM-DD
  dayName: string; // Monday, Tuesday, etc.
  breakfast: string[];
  lunch: string[];
  snacks: string[];
  dinner: string[];
  specialNote?: string;
  mealPulse?: Partial<Record<MealType, MealPulseCounts>>;
  mealRsvp?: Partial<Record<MealType, MealRsvpCounts>>;
}

export type ClassStatus = 'completed' | 'ongoing' | 'upcoming';

export type ClassOverrideStatus =
  | 'normal'
  | 'cancelled'
  | 'rescheduled'
  | 'room_changed'
  | 'extra_class';

export interface SubjectResourceLink {
  id: string;
  subject: string;
  title: string;
  category: 'Slides' | 'Case Study' | 'Reading' | 'PYQ / Exam' | 'Notes';
  url: string;
  updatedAt?: string;
}

export interface ClassSession {
  id: string;
  division: Division;
  day: string; // 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
  startTime: string; // '09:30'
  endTime: string; // '11:00'
  subject: string;
  subjectCode: string;
  faculty: string;
  classroom: string;
  sessionType?: 'Core Lecture' | 'Case Discussion' | 'Workshop' | 'Guest Session' | 'Tutorial' | string;
  isRescheduled?: boolean;
  isPlacementActivity?: boolean;
  fullSubjectName?: string;
  overrideStatus?: ClassOverrideStatus;
  overrideNote?: string;
  overrideRoom?: string;
  overrideDate?: string;
}

export type TaskType = 'Homework' | 'Pre-reads' | 'Assignment' | 'Case Study' | 'Other';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface StudentTask {
  id: string;
  title: string;
  subject: string;
  type: TaskType;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  status: TaskStatus;
  link?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
}

export interface DeadlineItem {
  id: string;
  title: string;
  subject: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  priority: TaskPriority;
  faculty?: string;
  link?: string;
  division?: Division | 'ALL';
}

export interface StudentGroup {
  id: string;
  division: Division;
  groupName: string; // 'Group 1', 'Group 2'
  members: string[];
  leader?: string;
  assignedProject?: string;
}

export type GroupDeliverableStatus = 'Not Started' | 'In Progress' | 'Under Review' | 'Completed';

export type GroupDeliverableType =
  | 'Presentation Deck'
  | 'Report / Doc'
  | 'Spreadsheet / Model'
  | 'Research / Survey'
  | 'Case Analysis'
  | 'Final Submission';

export interface GroupDeliverable {
  id: string;
  groupId: string;
  division: Division;
  groupName: string;
  title: string;
  subject: string;
  deliverableType: GroupDeliverableType;
  description: string;
  ownerName: string;
  reviewerName?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  status: GroupDeliverableStatus;
  progressPercent: number;
  deliverableLink?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface SharedGroupWorkspace {
  groupId: string;
  division: Division;
  groupName: string;
  projectTitle: string;
  projectSubject: string;
  masterDeadlineDate: string;
  masterDeadlineTime: string;
  sharedDriveLink?: string;
  deliverables: GroupDeliverable[];
  updatedAt: string;
  updatedBy?: string;
}

export interface CloudUserAccount {
  accountId: string;
  email?: string;
  studentName: string;
  year: AcademicYear;
  division: Division;
  group: string;
  theme?: 'light' | 'dark' | 'system';
  tasks: StudentTask[];
  attendance: AttendanceRecord[];
  updatedAt: string;
  lastDeviceId?: string;
}

export interface ClubActivity {
  id: string;
  title: string;
  clubName: string;
  date: string; // YYYY-MM-DD
  time: string; // '17:30 - 19:00'
  location: string;
  description: string;
  registrationLink?: string;
  isImportant?: boolean;
}

export interface CollegeHoliday {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description?: string;
  type?: 'National' | 'Festival' | 'Term Break';
}

export interface Examination {
  id: string;
  examName: string; // 'Trimester I End Term Exam'
  subject: string;
  date: string; // YYYY-MM-DD
  startTime: string; // '10:00'
  endTime: string; // '12:00'
  location: string; // 'Auditorium / Exam Hall B'
  instructions?: string;
}

export interface ImportantContact {
  id: string;
  name: string;
  designation: string;
  department: string;
  phoneNumber: string;
  email: string;
  office: string;
}

export interface PortalLink {
  id: string;
  name: string;
  description: string;
  url: string;
  category: 'Administration' | 'Academic' | 'ERP' | 'Resources';
  iconName: string;
}

export interface PlacementSpoc {
  name: string;
  role: string;
  phone: string;
  email?: string;
  roomOrLocation?: string;
}

export interface PlacementCompany {
  id: string;
  companyName: string;
  logoUrl?: string;
  sector: string;
  role: string;
  stipendOrCtc?: string;
  location?: string;
  eligibility?: string;
  driveDate: string; // YYYY-MM-DD
  driveTime?: string;
  driveVenue?: string;
  driveScheduleNotes?: string;
  formDeadlineDate: string; // YYYY-MM-DD
  formDeadlineTime?: string; // HH:mm
  applicationLink?: string;
  jobDescriptionLink?: string;
  pptLink?: string;
  websiteLink?: string;
  spoc: PlacementSpoc;
  status: 'Applications Open' | 'Shortlist Released' | 'Drive Scheduled' | 'Process Completed';
  batchTarget?: 'first_year' | 'second_year' | 'all';
  isImportant?: boolean;
}

export interface UserPreferences {
  year?: AcademicYear;
  division?: Division;
  group?: string;
  studentName?: string;
  theme: 'light' | 'dark' | 'system';
  deviceId: string;
  simulatedTimePeriod?: TimePeriod | 'live';
}

export interface AttendanceHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'attended' | 'missed';
  note?: string;
}

export interface AttendanceRecord {
  subjectCode: string;
  subjectName: string;
  attendedClasses: number;
  totalClasses: number;
  targetPercentage: number;
  maxClassesTerm?: number;
  credits?: number;
  lastMarkedDate?: string; // YYYY-MM-DD
  history?: AttendanceHistoryEntry[];
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  deviceId: string;
  preferences: UserPreferences;
  tasks: StudentTask[];
  attendance?: AttendanceRecord[];
}

export interface NmimsVerifiedUser {
  email: string;
  name: string;
  role: 'student' | 'faculty';
  verifiedAt: string;
  authMethod: 'google' | 'institutional_email';
  academicYear?: AcademicYear;
}

export interface AuthorizedUserRecord {
  email: string;
  name?: string;
  role?: 'student' | 'faculty';
  division?: string;
  batch?: string;
  addedAt?: string;
}
