import { ClassSession, ClubActivity, Examination, GroupDeliverable, PlacementCompany } from '../types';

export interface CalendarEventInput {
  title: string;
  description: string;
  location: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm (24h) */
  startTime: string;
  /** HH:mm (24h) */
  endTime: string;
  /** Minutes before start for native VALARM reminder (default 30) */
  reminderMinutesBefore?: number;
}

/**
 * Normalizes a time string like '09:30', '17:30 - 19:00', '10:00 AM', etc. into HH:mm (24h).
 */
export function parseTimeRange(
  rawTime?: string,
  fallbackStart = '10:00',
  fallbackEnd = '11:30'
): { startTime: string; endTime: string } {
  if (!rawTime || !rawTime.trim()) {
    return { startTime: fallbackStart, endTime: fallbackEnd };
  }

  const parseSingleTime = (part: string, defaultVal: string): string => {
    const clean = part.trim().toUpperCase();
    const match = clean.match(/(\d{1,2})[:.](\d{2})\s*(AM|PM)?/);
    if (!match) {
      const hourOnly = clean.match(/(\d{1,2})\s*(AM|PM)/);
      if (hourOnly) {
        let h = parseInt(hourOnly[1], 10);
        const mer = hourOnly[2];
        if (mer === 'PM' && h < 12) h += 12;
        if (mer === 'AM' && h === 12) h = 0;
        return `${String(h).padStart(2, '0')}:00`;
      }
      return defaultVal;
    }
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridiem = match[3];

    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;

    return `${String(Math.min(23, Math.max(0, hours))).padStart(2, '0')}:${String(
      Math.min(59, Math.max(0, minutes))
    ).padStart(2, '0')}`;
  };

  const parts = rawTime.split(/[-–—to]+/i);
  const start = parseSingleTime(parts[0] || '', fallbackStart);

  if (parts.length > 1 && parts[1].trim()) {
    const end = parseSingleTime(parts[1], fallbackEnd);
    return { startTime: start, endTime: end };
  }

  // Add 90 minutes to start time if no end time provided
  const [sH, sM] = start.split(':').map((n) => parseInt(n, 10) || 0);
  const totalEndMins = Math.min(23 * 60 + 59, sH * 60 + sM + 90);
  const eH = Math.floor(totalEndMins / 60);
  const eM = totalEndMins % 60;
  return {
    startTime: start,
    endTime: `${String(eH).padStart(2, '0')}:${String(eM).padStart(2, '0')}`
  };
}

/**
 * Resolves the next occurrence YYYY-MM-DD for a given weekday name ('Monday', 'Tuesday', etc.)
 */
export function getNextDateForDayName(dayName: string): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const targetIdx = days.indexOf(dayName.trim().toLowerCase());
  const now = new Date();
  if (targetIdx === -1) {
    return now.toISOString().split('T')[0];
  }
  const currentIdx = now.getDay();
  let diff = targetIdx - currentIdx;
  if (diff < 0) diff += 7;
  const targetDate = new Date(now.getTime() + diff * 86400000);
  const y = targetDate.getFullYear();
  const m = String(targetDate.getMonth() + 1).padStart(2, '0');
  const d = String(targetDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats YYYY-MM-DD and HH:mm (Asia/Kolkata IST +05:30) into UTC YYYYMMDDTHHMMSSZ
 */
/**
 * Formats YYYY-MM-DD and HH:mm (Asia/Kolkata IST +05:30) into UTC YYYYMMDDTHHMMSSZ
 * Strictly normalizes single-digit months/days/hours for Safari WebKit ISO-8601 compliance.
 */
function toUtcCalendarTimestamp(dateStr: string, timeStr: string): string {
  try {
    const cleanDate = (dateStr || '').trim();
    const ymd = cleanDate.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    const isoDate = ymd
      ? `${ymd[1]}-${String(ymd[2]).padStart(2, '0')}-${String(ymd[3]).padStart(2, '0')}`
      : cleanDate;

    const rawTime = (timeStr || '10:00').trim();
    const hm = rawTime.match(/(\d{1,2}):(\d{2})/);
    const isoTime = hm
      ? `${String(hm[1]).padStart(2, '0')}:${hm[2]}`
      : '10:00';

    const isoWithIst = `${isoDate}T${isoTime}:00+05:30`;
    const parsed = new Date(isoWithIst);
    if (isNaN(parsed.getTime())) {
      throw new Error('Invalid date');
    }
    return parsed.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  } catch {
    const fallback = new Date();
    return fallback.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }
}

/**
 * Generates a Google Calendar template URL (pre-filled with IST timezone and event details).
 */
export function getGoogleCalendarUrl(event: CalendarEventInput): string {
  const startUtc = toUtcCalendarTimestamp(event.date, event.startTime);
  const endUtc = toUtcCalendarTimestamp(event.date, event.endTime);
  const reminderNote = `\n\n⏰ Reminder: Report 30 minutes prior (${event.startTime} IST) · Exported via AcadeMIX NMIMS Hyderabad`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${startUtc}/${endUtc}`,
    details: `${event.description}${reminderNote}`,
    location: event.location || 'NMIMS Hyderabad, Jadcherla Campus',
    ctz: 'Asia/Kolkata'
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates and opens/downloads an Apple / Outlook / Android native .ics calendar file
 * with a built-in 30-minute prior VALARM lock-screen notification.
 * On iOS / iPadOS Safari, opens data:text/calendar so the native Apple Calendar "Add Event"
 * modal pops up immediately with the 30-min lock-screen alarm pre-configured.
 */
export function downloadIcsCalendarFile(event: CalendarEventInput): void {
  const startUtc = toUtcCalendarTimestamp(event.date, event.startTime);
  const endUtc = toUtcCalendarTimestamp(event.date, event.endTime);
  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const alarmMinutes = event.reminderMinutesBefore ?? 30;

  const escapeIcsText = (str: string) =>
    (str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');

  const uid = `academix-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@nmimshyd.in`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AcadeMIX//NMIMS Hyderabad Student Companion//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(
      `${event.description}\n\nReporting Reminder: ${alarmMinutes} minutes before start time.`
    )}`,
    `LOCATION:${escapeIcsText(event.location || 'NMIMS Hyderabad, Jadcherla Campus')}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    `TRIGGER:-PT${alarmMinutes}M`,
    'ACTION:DISPLAY',
    `DESCRIPTION:Reminder: ${escapeIcsText(event.title)} starts in ${alarmMinutes} minutes (${event.location})`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  const icsContent = icsLines.join('\r\n');

  // Detect iOS / iPadOS Safari where data:text/calendar triggers the native iOS "Add to Calendar" sheet directly
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isIOS =
    /iphone|ipad|ipod/.test(ua) ||
    (typeof navigator !== 'undefined' &&
      navigator.platform === 'MacIntel' &&
      navigator.maxTouchPoints > 1);

  if (isIOS) {
    const dataUri = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent)}`;
    const link = document.createElement('a');
    link.href = dataUri;
    link.setAttribute('download', 'academix-event.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeFilename =
    event.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 45) || 'nmims-event';

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${safeFilename}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Helper builders for Exam, Club Activity, Placement, and Class Session
 */
export function buildExamCalendarEvent(exam: Examination): CalendarEventInput {
  return {
    title: `[NMIMS Exam] ${exam.subject} (${exam.examName})`,
    description: `${exam.examName} — ${exam.subject}${
      exam.instructions ? `\nInstructions: ${exam.instructions}` : ''
    }\nMandatory: Carry your NMIMS Student ID Card and report 30 minutes before start time.`,
    location: exam.location || 'NMIMS Hyderabad Examination Hall',
    date: exam.date,
    startTime: exam.startTime || '10:00',
    endTime: exam.endTime || '12:00',
    reminderMinutesBefore: 30
  };
}

export function buildActivityCalendarEvent(activity: ClubActivity): CalendarEventInput {
  const { startTime, endTime } = parseTimeRange(activity.time, '17:30', '19:00');
  return {
    title: `[${activity.clubName}] ${activity.title}`,
    description: `${activity.description || ''}${
      activity.registrationLink ? `\nRegistration Link: ${activity.registrationLink}` : ''
    }\nOrganized by: ${activity.clubName}`,
    location: activity.location || 'NMIMS Hyderabad Campus',
    date: activity.date,
    startTime,
    endTime,
    reminderMinutesBefore: 30
  };
}

export function buildPlacementCalendarEvent(
  company: PlacementCompany,
  mode: 'drive' | 'deadline' = 'drive'
): CalendarEventInput {
  if (mode === 'deadline') {
    const deadlineTime = company.formDeadlineTime || '23:59';
    // Set calendar block 1 hour before deadline
    const [h, m] = deadlineTime.split(':').map((n) => parseInt(n, 10) || 0);
    const startTotal = Math.max(0, h * 60 + m - 60);
    const startH = String(Math.floor(startTotal / 60)).padStart(2, '0');
    const startM = String(startTotal % 60).padStart(2, '0');
    return {
      title: `[Placement Deadline] ${company.companyName} — ${company.role}`,
      description: `Application Deadline for ${company.companyName} (${company.role} · ${company.sector}).\nSPOC: ${company.spoc.name} (${company.spoc.phone})${
        company.applicationLink ? `\nApply Link: ${company.applicationLink}` : ''
      }`,
      location: company.spoc.roomOrLocation || 'PlaceCom Portal · NMIMS Hyderabad',
      date: company.formDeadlineDate,
      startTime: `${startH}:${startM}`,
      endTime: deadlineTime,
      reminderMinutesBefore: 30
    };
  }

  const { startTime, endTime } = parseTimeRange(company.driveTime, '10:00', '12:00');
  return {
    title: `[Placement Drive] ${company.companyName} — ${company.role}`,
    description: `Corporate Placement Process / Pre-Placement Talk for ${company.companyName} (${company.role}).${
      company.driveScheduleNotes ? `\nSchedule Notes: ${company.driveScheduleNotes}` : ''
    }\nPlaceCom SPOC: ${company.spoc.name} (${company.spoc.phone})\nDress Code: Business Formals Mandatory · Report 30 minutes prior.`,
    location: company.driveVenue || 'NMIMS Hyderabad Campus',
    date: company.driveDate,
    startTime,
    endTime,
    reminderMinutesBefore: 30
  };
}

export function buildClassCalendarEvent(
  session: ClassSession,
  explicitDate?: string
): CalendarEventInput {
  const date = explicitDate || getNextDateForDayName(session.day);
  const subjectTitle = session.fullSubjectName || session.subject;
  return {
    title: `[Div ${session.division}] ${session.subject} — ${session.classroom}`,
    description: `${subjectTitle}\nFaculty: ${session.faculty}\nSession Type: ${
      session.sessionType || 'Core Lecture'
    }\nDivision ${session.division} · NMIMS SBM Hyderabad`,
    location: `${session.classroom}, NMIMS Hyderabad`,
    date,
    startTime: session.startTime,
    endTime: session.endTime,
    reminderMinutesBefore: 30
  };
}

export function buildGroupDeliverableCalendarEvent(
  deliverable: GroupDeliverable,
  projectTitle?: string
): CalendarEventInput {
  const deadlineTime = deliverable.dueTime || '23:59';
  const [h, m] = deadlineTime.split(':').map((n) => parseInt(n, 10) || 0);
  const startTotal = Math.max(0, h * 60 + m - 60);
  const startH = String(Math.floor(startTotal / 60)).padStart(2, '0');
  const startM = String(startTotal % 60).padStart(2, '0');

  return {
    title: `[Group Deliverable · Div ${deliverable.division} ${deliverable.groupName}] ${deliverable.title}`,
    description: `${projectTitle ? `Project: ${projectTitle}\n` : ''}Subject: ${deliverable.subject}\nTask Owner: ${deliverable.ownerName}${
      deliverable.reviewerName ? `\nReviewer: ${deliverable.reviewerName}` : ''
    }\nDeliverable Type: ${deliverable.deliverableType}\nDetails: ${deliverable.description || 'Complete deliverable before shared group deadline.'}`,
    location: `Division ${deliverable.division} · ${deliverable.groupName} Shared Workspace`,
    date: deliverable.dueDate,
    startTime: `${startH}:${startM}`,
    endTime: deadlineTime,
    reminderMinutesBefore: 30
  };
}

/**
 * Generates and downloads a multi-event .ics file containing all weekly lectures
 * for a given division with a 12-week recurring rule (RRULE:FREQ=WEEKLY;COUNT=12)
 * and a 20-minute prior VALARM notification.
 */
export function downloadWeeklyTimetableIcs(
  sessions: ClassSession[],
  division: string
): void {
  const activeSessions = sessions.filter(
    (s) => s.division === division && s.overrideStatus !== 'cancelled'
  );
  if (activeSessions.length === 0) return;

  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escapeIcsText = (str: string) =>
    (str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//AcadeMIX//NMIMS Hyderabad Division ${division} Timetable//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:NMIMS Division ${division} Timetable (AcadeMIX)`
  ];

  activeSessions.forEach((session, idx) => {
    const nextDate = session.overrideDate || getNextDateForDayName(session.day);
    const startUtc = toUtcCalendarTimestamp(nextDate, session.startTime);
    const endUtc = toUtcCalendarTimestamp(nextDate, session.endTime);
    const room = session.overrideRoom || session.classroom;
    const statusPrefix =
      session.overrideStatus === 'rescheduled'
        ? '[RESCHEDULED] '
        : session.overrideStatus === 'extra_class'
        ? '[EXTRA CLASS] '
        : session.overrideStatus === 'room_changed'
        ? '[ROOM CHANGED] '
        : '';

    const title = `${statusPrefix}[Div ${session.division}] ${session.subject} (${room})`;
    const desc = `${session.fullSubjectName || session.subject}\nFaculty: ${session.faculty}\nClassroom: ${room}\nSession Type: ${
      session.sessionType || 'Core Lecture'
    }${session.overrideNote ? `\nNote: ${session.overrideNote}` : ''}`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:academix-tt-${session.id}-${idx}-${Date.now()}@nmimshyd.in`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      'RRULE:FREQ=WEEKLY;COUNT=12',
      `SUMMARY:${escapeIcsText(title)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      `LOCATION:${escapeIcsText(`${room}, NMIMS Hyderabad`)}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT20M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Class in 20 mins: ${escapeIcsText(session.subject)} in ${escapeIcsText(room)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  const icsContent = lines.join('\r\n');

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isIOS =
    /iphone|ipad|ipod/.test(ua) ||
    (typeof navigator !== 'undefined' &&
      navigator.platform === 'MacIntel' &&
      navigator.maxTouchPoints > 1);

  if (isIOS) {
    const dataUri = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent)}`;
    const link = document.createElement('a');
    link.href = dataUri;
    link.setAttribute('download', `academix-div-${division.toLowerCase()}-timetable.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `academix-div-${division.toLowerCase()}-timetable.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}


