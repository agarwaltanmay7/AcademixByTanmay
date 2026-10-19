import { APP_CONFIG, Division } from '../config/appConfig';
import { ClassSession } from '../types';

export interface CampusRoomStatus {
  roomName: string;
  shortCode: string;
  floorOrWing: string;
  roomType: 'Lecture Hall' | 'Syndicate / Group Room';
  isFree: boolean;
  /** If currently occupied, the active ClassSession */
  currentSession?: ClassSession;
  /** If currently free, the next ClassSession later today (if any) */
  nextSession?: ClassSession;
  /** Human-readable status summary, e.g., "Free until 13:45" or "Free for rest of the day" or "Frees up at 12:45" */
  statusLabel: string;
  /** Minutes remaining free (if nextSession exists) */
  freeMinutesRemaining?: number;
  /** All sessions scheduled in this room on the selected day */
  daySessions: ClassSession[];
}

export interface StandardCampusSlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  isBreakOrEvening?: boolean;
}

export const STANDARD_NMIMS_SLOTS: StandardCampusSlot[] = [
  { id: 'slot-1', label: 'Session I (Morning)', startTime: '09:30', endTime: '11:00' },
  { id: 'slot-2', label: 'Session II (Pre-Lunch)', startTime: '11:15', endTime: '12:45' },
  {
    id: 'slot-lunch',
    label: 'Lunch & Quick Sync Hour',
    startTime: '12:45',
    endTime: '13:45',
    isBreakOrEvening: true
  },
  { id: 'slot-3', label: 'Session III (Post-Lunch)', startTime: '13:45', endTime: '15:15' },
  { id: 'slot-4', label: 'Session IV (Afternoon)', startTime: '15:30', endTime: '17:00' },
  { id: 'slot-5', label: 'Session V (Late Afternoon)', startTime: '17:15', endTime: '18:45' },
  {
    id: 'slot-evening',
    label: 'Evening Committee & Case Slot',
    startTime: '18:45',
    endTime: '20:15',
    isBreakOrEvening: true
  }
];

export interface CrossDivisionSlotMatch {
  slot: StandardCampusSlot;
  day: string;
  selectedDivisions: Division[];
  freeDivisions: Division[];
  busyDivisions: Array<{
    division: Division;
    session: ClassSession;
  }>;
  isAllSelectedFree: boolean;
  freeRatio: number;
  /** Lecture halls that are completely unoccupied during this slot */
  availableClassrooms: string[];
}

function timeToMinutes(t: string): number {
  const [h, m] = (t || '00:00').split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

function intervalsOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  const sA = timeToMinutes(startA);
  const eA = timeToMinutes(endA);
  const sB = timeToMinutes(startB);
  const eB = timeToMinutes(endB);
  return sA < eB && sB < eA;
}

/**
 * Extracts all canonical classrooms from the timetable + core NMIMS Hyderabad rooms.
 */
export function getAllCampusRooms(timetable: ClassSession[]): Array<{
  roomName: string;
  shortCode: string;
  floorOrWing: string;
  roomType: 'Lecture Hall' | 'Syndicate / Group Room';
}> {
  const coreLectureHalls = [
    'L01, 2nd floor',
    'L02, 2nd floor',
    'L03, 2nd floor',
    'L04, 2nd floor',
    'L05, 2nd floor'
  ];

  const roomSet = new Set<string>(coreLectureHalls);
  timetable.forEach((cls) => {
    const clean = (cls.classroom || '').trim();
    if (
      clean &&
      clean.toLowerCase() !== 'tba' &&
      clean.toLowerCase() !== 'online' &&
      !clean.toLowerCase().includes('zoom')
    ) {
      roomSet.add(clean);
    }
  });

  const rooms = Array.from(roomSet)
    .sort((a, b) => a.localeCompare(b))
    .map((roomName) => {
      const parts = roomName.split(',').map((p) => p.trim());
      const shortCode = parts[0] || roomName;
      const floorOrWing = parts[1] ? `${parts[1]} · Academic Block` : 'Academic Block · Jadcherla';
      return {
        roomName,
        shortCode,
        floorOrWing,
        roomType: 'Lecture Hall' as const
      };
    });

  // Also include the 2 dedicated Syndicate / Group Discussion spaces in the Academic/Library wing
  const syndicateRooms = [
    {
      roomName: 'Syndicate Room 1, Library Wing',
      shortCode: 'SR-01',
      floorOrWing: 'Library Wing · Group Study',
      roomType: 'Syndicate / Group Room' as const
    },
    {
      roomName: 'Syndicate Room 2, Library Wing',
      shortCode: 'SR-02',
      floorOrWing: 'Library Wing · Case Prep',
      roomType: 'Syndicate / Group Room' as const
    }
  ];

  return [...rooms, ...syndicateRooms];
}

/**
 * Computes live or slot-based classroom availability across the entire NMIMS Hyderabad timetable.
 */
export function computeClassroomAvailability(
  timetable: ClassSession[],
  dayName: string,
  checkStartTime: string,
  checkEndTime?: string
): CampusRoomStatus[] {
  const allRooms = getAllCampusRooms(timetable);
  const dayClasses = timetable.filter(
    (c) => c.day.trim().toLowerCase() === dayName.trim().toLowerCase()
  );

  const startMins = timeToMinutes(checkStartTime);
  // If checking a specific point in time (e.g. Live Now at 10:15), check a 15-min window or exact containment
  const effectiveEndTime =
    checkEndTime ||
    `${String(Math.floor(Math.min(1439, startMins + 1) / 60)).padStart(2, '0')}:${String(
      Math.min(1439, startMins + 1) % 60
    ).padStart(2, '0')}`;

  return allRooms.map((room) => {
    const roomSessions = dayClasses
      .filter((c) => (c.classroom || '').trim().toLowerCase() === room.roomName.toLowerCase())
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    // Find if any session overlaps with [checkStartTime, effectiveEndTime]
    const activeSession = roomSessions.find((s) => {
      if (checkEndTime) {
        return intervalsOverlap(s.startTime, s.endTime, checkStartTime, checkEndTime);
      }
      const sStart = timeToMinutes(s.startTime);
      const sEnd = timeToMinutes(s.endTime);
      return startMins >= sStart && startMins < sEnd;
    });

    // Find next upcoming session after checkStartTime
    const nextSession = roomSessions.find((s) => timeToMinutes(s.startTime) > startMins);

    if (activeSession) {
      // Find when this room actually becomes free (accounting for back-to-back classes)
      let freeAt = activeSession.endTime;
      for (const s of roomSessions) {
        if (timeToMinutes(s.startTime) >= timeToMinutes(activeSession.startTime)) {
          if (timeToMinutes(s.startTime) <= timeToMinutes(freeAt) + 15) {
            if (timeToMinutes(s.endTime) > timeToMinutes(freeAt)) {
              freeAt = s.endTime;
            }
          }
        }
      }

      return {
        ...room,
        isFree: false,
        currentSession: activeSession,
        nextSession,
        statusLabel: `Occupied by Div ${activeSession.division} · Frees at ${freeAt}`,
        daySessions: roomSessions
      };
    }

    if (nextSession) {
      const diffMins = Math.max(0, timeToMinutes(nextSession.startTime) - startMins);
      return {
        ...room,
        isFree: true,
        nextSession,
        freeMinutesRemaining: diffMins,
        statusLabel: `Free until ${nextSession.startTime} (Div ${nextSession.division} ${nextSession.subject})`,
        daySessions: roomSessions
      };
    }

    return {
      ...room,
      isFree: true,
      statusLabel:
        roomSessions.length === 0
          ? 'Free all day (No lectures scheduled)'
          : 'Free for the rest of the day',
      daySessions: roomSessions
    };
  });
}

/**
 * Computes Cross-Division Common Free Slots for any combination of Divisions (e.g. Div A + Div C + Div E)
 * on a given day, along with which Lecture Halls are empty during each slot.
 */
export function computeCrossDivisionFreeSlots(
  timetable: ClassSession[],
  selectedDivisions: Division[],
  dayName: string
): CrossDivisionSlotMatch[] {
  const activeDivs: Division[] =
    selectedDivisions.length > 0 ? selectedDivisions : [...APP_CONFIG.DIVISIONS];

  const dayClasses = timetable.filter(
    (c) => c.day.trim().toLowerCase() === dayName.trim().toLowerCase()
  );

  const lectureHalls = getAllCampusRooms(timetable).filter((r) => r.roomType === 'Lecture Hall');

  return STANDARD_NMIMS_SLOTS.map((slot) => {
    const freeDivisions: Division[] = [];
    const busyDivisions: Array<{ division: Division; session: ClassSession }> = [];

    activeDivs.forEach((div) => {
      const overlappingSession = dayClasses.find(
        (c) =>
          c.division === div &&
          intervalsOverlap(c.startTime, c.endTime, slot.startTime, slot.endTime)
      );

      if (overlappingSession) {
        busyDivisions.push({ division: div, session: overlappingSession });
      } else {
        freeDivisions.push(div);
      }
    });

    // Also find which lecture halls (L01-L05) have zero classes during this slot across ALL divisions
    const availableClassrooms = lectureHalls
      .filter((room) => {
        const occupiedInSlot = dayClasses.some(
          (c) =>
            (c.classroom || '').trim().toLowerCase() === room.roomName.toLowerCase() &&
            intervalsOverlap(c.startTime, c.endTime, slot.startTime, slot.endTime)
        );
        return !occupiedInSlot;
      })
      .map((r) => r.shortCode);

    return {
      slot,
      day: dayName,
      selectedDivisions: activeDivs,
      freeDivisions,
      busyDivisions,
      isAllSelectedFree: busyDivisions.length === 0,
      freeRatio: activeDivs.length > 0 ? freeDivisions.length / activeDivs.length : 1,
      availableClassrooms
    };
  });
}
