import { Division } from '../config/appConfig';
import {
  TimePeriod,
  ClassSession,
  ClassStatus,
  DailyMenu,
  MealType,
  StudentTask,
  DeadlineItem,
  ClubActivity,
  CollegeHoliday,
  Examination
} from '../types';

/**
 * Returns current date and time string in Asia/Kolkata timezone (or client environment).
 */
export function getCollegeDateTime(dateOverride?: Date): {
  dateObj: Date;
  dateString: string; // YYYY-MM-DD
  timeString: string; // HH:mm
  dayOfWeek: string;  // 'Monday', 'Tuesday', etc.
  formattedDisplayDate: string; // 'Friday, 2 October'
  nextDayOfWeek: string;
  nextDateString: string;
} {
  const d = dateOverride || new Date();
  
  // Format options with Asia/Kolkata timezone
  const tz = 'Asia/Kolkata';
  
  try {
    const formatterDate = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
    const dateString = formatterDate.format(d); // YYYY-MM-DD

    const formatterTime = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
    const timeString = formatterTime.format(d); // HH:mm

    const formatterDay = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long' });
    const dayOfWeek = formatterDay.format(d);

    const formatterDisplay = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' });
    const formattedDisplayDate = formatterDisplay.format(d);

    // Tomorrow
    const tomorrow = new Date(d.getTime() + 24 * 60 * 60 * 1000);
    const nextDateString = formatterDate.format(tomorrow);
    const nextDayOfWeek = formatterDay.format(tomorrow);

    return {
      dateObj: d,
      dateString,
      timeString,
      dayOfWeek,
      formattedDisplayDate,
      nextDayOfWeek,
      nextDateString
    };
  } catch {
    // Fallback if Intl timeZone is unavailable
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateString = `${y}-${m}-${day}`;
    const timeString = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayOfWeek = days[d.getDay()];
    const formattedDisplayDate = `${dayOfWeek}, ${d.getDate()} ${months[d.getMonth()]}`;
    const nextD = new Date(d.getTime() + 86400000);
    const nextDateString = `${nextD.getFullYear()}-${String(nextD.getMonth() + 1).padStart(2, '0')}-${String(nextD.getDate()).padStart(2, '0')}`;
    const nextDayOfWeek = days[nextD.getDay()];

    return {
      dateObj: d,
      dateString,
      timeString,
      dayOfWeek,
      formattedDisplayDate,
      nextDayOfWeek,
      nextDateString
    };
  }
}

/**
 * Calculates current time period based on defined time ranges:
 * Morning: 06:00 - 11:59
 * Noon: 12:00 - 14:30
 * Transition 1: 14:31 - 14:59 (Afternoon buffer)
 * Evening: 15:00 - 18:30
 * Transition 2: 18:31 - 18:59 (Pre-dinner buffer)
 * Night: 19:00 - 05:59
 */
export function getCurrentTimePeriod(currentTimeStr: string, simulatedPeriod?: TimePeriod | 'live'): TimePeriod {
  if (simulatedPeriod && simulatedPeriod !== 'live') {
    return simulatedPeriod;
  }

  const [hours, minutes] = currentTimeStr.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes;

  // 06:00 = 360, 11:59 = 719
  if (totalMinutes >= 360 && totalMinutes < 720) {
    return 'morning';
  }
  // 12:00 = 720, 14:30 = 870
  if (totalMinutes >= 720 && totalMinutes <= 870) {
    return 'noon';
  }
  // 14:31 - 14:59 = 871 - 899
  if (totalMinutes > 870 && totalMinutes < 900) {
    return 'transition_1';
  }
  // 15:00 = 900, 18:30 = 1110
  if (totalMinutes >= 900 && totalMinutes <= 1110) {
    return 'evening';
  }
  // 18:31 - 18:59 = 1111 - 1139
  if (totalMinutes > 1110 && totalMinutes < 1140) {
    return 'transition_2';
  }
  // 19:00 - 23:59 (1140 - 1439) or 00:00 - 05:59 (0 - 359)
  return 'night';
}

/**
 * Returns a warm, contextual Apple-style greeting.
 */
export function getContextualGreeting(period: TimePeriod, studentName?: string): string {
  const nameSuffix = studentName?.trim() ? `, ${studentName.trim()}` : '';
  
  switch (period) {
    case 'morning':
      return `Good morning${nameSuffix}`;
    case 'noon':
    case 'transition_1':
      return `Good afternoon${nameSuffix}`;
    case 'evening':
      return `Good evening${nameSuffix}`;
    case 'transition_2':
    case 'night':
      return `Good night${nameSuffix}`;
    default:
      return `Welcome${nameSuffix}`;
  }
}

/**
 * Calculates whether a class session is ongoing, completed, or upcoming.
 */
export function getClassStatus(startTime: string, endTime: string, currentTime: string): ClassStatus {
  if (currentTime < startTime) {
    return 'upcoming';
  } else if (currentTime >= startTime && currentTime <= endTime) {
    return 'ongoing';
  } else {
    return 'completed';
  }
}

/**
 * Calculates how many minutes remain between current time (HH:mm) and class start time (HH:mm).
 * Returns positive number if upcoming, 0 if starting right now, negative if already started.
 */
export function getMinutesUntilClass(startTime: string, currentTime: string): number {
  if (!startTime || !currentTime) return -999;
  const [sH, sM] = startTime.split(':').map((v) => parseInt(v, 10) || 0);
  const [cH, cM] = currentTime.split(':').map((v) => parseInt(v, 10) || 0);
  const startMins = sH * 60 + sM;
  const currMins = cH * 60 + cM;
  return startMins - currMins;
}

/**
 * Filters today's classes for the student's selected division.
 */
export function getTodayClasses(
  timetable: ClassSession[],
  division: Division,
  currentDay: string
): ClassSession[] {
  return timetable
    .filter((c) => c.division === division && c.day.toLowerCase() === currentDay.toLowerCase())
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/**
 * Filters remaining classes today that have NOT already completed.
 */
export function getRemainingClasses(
  timetable: ClassSession[],
  division: Division,
  currentDay: string,
  currentTime: string
): ClassSession[] {
  return timetable
    .filter(
      (c) =>
        c.division === division &&
        c.day.toLowerCase() === currentDay.toLowerCase() &&
        c.endTime > currentTime
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/**
 * Retrieves tomorrow's schedule for division.
 */
export function getTomorrowClasses(
  timetable: ClassSession[],
  division: Division,
  nextDayOfWeek: string
): ClassSession[] {
  return timetable
    .filter((c) => c.division === division && c.day.toLowerCase() === nextDayOfWeek.toLowerCase())
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/**
 * Returns today's active meal based on time period.
 */
export function getCurrentMeal(
  menus: DailyMenu[],
  period: TimePeriod,
  dayOfWeek: string
): { mealType: MealType; title: string; items: string[]; nextMealNotice?: string } {
  // Find menu for today by dayOfWeek or fallback to first
  const todayMenu = menus.find((m) => m.dayName.toLowerCase() === dayOfWeek.toLowerCase()) || menus[0];

  if (!todayMenu) {
    return {
      mealType: 'breakfast',
      title: 'Breakfast',
      items: ['Menu will be updated soon by Dining Hall admin.']
    };
  }

  switch (period) {
    case 'morning':
      return {
        mealType: 'breakfast',
        title: "Today's Breakfast",
        items: todayMenu.breakfast,
        nextMealNotice: 'Lunch served at 12:00 PM'
      };
    case 'noon':
      return {
        mealType: 'lunch',
        title: "Today's Lunch",
        items: todayMenu.lunch,
        nextMealNotice: 'Snacks served at 3:00 PM'
      };
    case 'transition_1':
      return {
        mealType: 'snacks',
        title: "Upcoming Snacks (3:00 PM)",
        items: todayMenu.snacks,
        nextMealNotice: 'Dining hall opens shortly at 3:00 PM'
      };
    case 'evening':
      return {
        mealType: 'snacks',
        title: "Today's Snacks",
        items: todayMenu.snacks,
        nextMealNotice: 'Dinner served at 7:00 PM'
      };
    case 'transition_2':
      return {
        mealType: 'dinner',
        title: "Upcoming Dinner (7:00 PM)",
        items: todayMenu.dinner,
        nextMealNotice: 'Dinner opens at 7:00 PM'
      };
    case 'night':
    default:
      return {
        mealType: 'dinner',
        title: "Today's Dinner",
        items: todayMenu.dinner,
        nextMealNotice: 'Breakfast served tomorrow at 7:30 AM'
      };
  }
}

/**
 * Filters tasks due today or relevant for today.
 */
export function getTodayTasks(tasks: StudentTask[], currentDate: string): StudentTask[] {
  return tasks.filter((t) => t.dueDate === currentDate || (t.status !== 'Completed' && t.dueDate <= currentDate));
}

/**
 * Filters tasks due tomorrow.
 */
export function getTomorrowTasks(tasks: StudentTask[], nextDateString: string): StudentTask[] {
  return tasks.filter((t) => t.dueDate === nextDateString);
}

/**
 * Deadlines due today for the student's division.
 */
export function getTodayDeadlines(
  deadlines: DeadlineItem[],
  division: Division,
  currentDate: string
): DeadlineItem[] {
  return deadlines
    .filter(
      (d) =>
        (d.division === 'ALL' || d.division === division) &&
        d.dueDate === currentDate
    )
    .sort((a, b) => a.dueTime.localeCompare(b.dueTime));
}

/**
 * Upcoming deadlines (excluding past dates).
 */
export function getUpcomingDeadlines(
  deadlines: DeadlineItem[],
  division: Division,
  currentDate: string
): DeadlineItem[] {
  return deadlines
    .filter(
      (d) =>
        (d.division === 'ALL' || d.division === division) &&
        d.dueDate >= currentDate
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.dueTime.localeCompare(b.dueTime));
}

/**
 * Filter today's club activities.
 */
export function getTodayActivities(activities: ClubActivity[], currentDate: string): ClubActivity[] {
  return activities.filter((a) => a.date === currentDate);
}

/**
 * Calculate task completion metrics and breakdown.
 */
export function calculateTaskProgress(tasks: StudentTask[]): {
  total: number;
  completed: number;
  percentage: number;
  categories: {
    homework: { total: number; completed: number; percentage: number };
    preReads: { total: number; completed: number; percentage: number };
    assignments: { total: number; completed: number; percentage: number };
    other: { total: number; completed: number; percentage: number };
  };
} {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  const getCat = (type: string) => {
    const list = tasks.filter((t) => t.type === type);
    const done = list.filter((t) => t.status === 'Completed').length;
    const pct = list.length === 0 ? 0 : Math.round((done / list.length) * 100);
    return { total: list.length, completed: done, percentage: pct };
  };

  const getOther = () => {
    const list = tasks.filter((t) => t.type !== 'Homework' && t.type !== 'Pre-reads' && t.type !== 'Assignment');
    const done = list.filter((t) => t.status === 'Completed').length;
    const pct = list.length === 0 ? 0 : Math.round((done / list.length) * 100);
    return { total: list.length, completed: done, percentage: pct };
  };

  return {
    total,
    completed,
    percentage,
    categories: {
      homework: getCat('Homework'),
      preReads: getCat('Pre-reads'),
      assignments: getCat('Assignment'),
      other: getOther()
    }
  };
}

/**
 * Safari WebKit-safe date parser that normalizes YYYY-MM-DD and other date strings
 * without returning Invalid Date (NaN) on iOS/macOS Safari.
 */
export function parseSafeDate(dateStr?: string): Date {
  if (!dateStr || typeof dateStr !== 'string') return new Date();
  const clean = dateStr.trim();

  // Match YYYY-MM-DD or YYYY/MM/DD (with optional single-digit month/day)
  const ymdMatch = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10);
    const month = parseInt(ymdMatch[2], 10) - 1;
    const day = parseInt(ymdMatch[3], 10);
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  // Fallback: replace space before time with 'T' for Safari ISO compliance
  const isoNormalized = clean.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/, '$1T$2');
  const parsed = new Date(isoNormalized);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }

  return new Date();
}

/**
 * Computes upcoming holidays sorted by date with days remaining countdown.
 */
export function getUpcomingHolidays(
  holidays: CollegeHoliday[],
  currentDateStr: string
): Array<CollegeHoliday & { daysAway: number }> {
  const current = parseSafeDate(currentDateStr);

  return holidays
    .map((h) => {
      const hDate = parseSafeDate(h.date);
      const diffTime = hDate.getTime() - current.getTime();
      const daysAway = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { ...h, daysAway };
    })
    .filter((h) => h.daysAway >= 0)
    .sort((a, b) => a.daysAway - b.daysAway);
}

/**
 * Returns the nearest upcoming examination.
 */
export function getNextExam(
  exams: Examination[],
  currentDateStr: string
): (Examination & { daysAway: number }) | null {
  const current = parseSafeDate(currentDateStr);

  const upcoming = exams
    .map((e) => {
      const eDate = parseSafeDate(e.date);
      const diffTime = eDate.getTime() - current.getTime();
      const daysAway = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { ...e, daysAway };
    })
    .filter((e) => e.daysAway >= 0)
    .sort((a, b) => a.daysAway - b.daysAway);

  return upcoming.length > 0 ? upcoming[0] : null;
}

