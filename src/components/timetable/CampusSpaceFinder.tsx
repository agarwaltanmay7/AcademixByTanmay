import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  DoorOpen,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Building2,
  Sparkles
} from 'lucide-react';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { ClassSession } from '../../types';
import {
  computeClassroomAvailability,
  computeCrossDivisionFreeSlots,
  STANDARD_NMIMS_SLOTS
} from '../../utils/campusSpaceUtils';
import { getNextDateForDayName } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';
import { triggerHaptic } from '../../utils/haptics';

interface CampusSpaceFinderProps {
  timetable: ClassSession[];
  userDivision: Division;
  currentDay: string;
  currentTimeString: string;
  initialMode?: 'rooms' | 'matcher';
  hideModeSwitcher?: boolean;
}

export const CampusSpaceFinder: React.FC<CampusSpaceFinderProps> = ({
  timetable,
  userDivision,
  currentDay,
  currentTimeString,
  initialMode = 'rooms',
  hideModeSwitcher = false
}) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [activeSubMode, setActiveSubMode] = useState<'rooms' | 'matcher'>(initialMode);
  const [selectedDay, setSelectedDay] = useState<string>(
    days.includes(currentDay) ? currentDay : 'Monday'
  );

  // Room Finder Time Filter: 'live' or a specific slot index
  const [selectedSlotId, setSelectedSlotId] = useState<string>('live');

  // Cross-Division Matcher State: Default to user's division + at least 2 other divisions for immediate demo utility
  const [selectedDivisions, setSelectedDivisions] = useState<Division[]>(() => {
    const others = APP_CONFIG.DIVISIONS.filter((d) => d !== userDivision);
    return [userDivision, others[0] || 'A', others[1] || 'C'].sort() as Division[];
  });

  const [copiedSlotId, setCopiedSlotId] = useState<string | null>(null);

  const toggleDivision = (div: Division) => {
    triggerHaptic('light');
    setSelectedDivisions((prev) => {
      if (prev.includes(div)) {
        if (prev.length === 1) return prev; // Keep at least 1 division selected
        return prev.filter((d) => d !== div);
      }
      return [...prev, div].sort() as Division[];
    });
  };

  const selectAllDivisions = () => {
    triggerHaptic('medium');
    setSelectedDivisions([...APP_CONFIG.DIVISIONS]);
  };

  // Compute target check window for Empty Classroom Finder
  const roomCheckWindow = useMemo(() => {
    if (selectedSlotId === 'live') {
      return {
        startTime: currentTimeString || '10:00',
        endTime: undefined,
        label: `Live Now (${currentTimeString})`
      };
    }
    const found = STANDARD_NMIMS_SLOTS.find((s) => s.id === selectedSlotId);
    if (!found) {
      return {
        startTime: currentTimeString || '10:00',
        endTime: undefined,
        label: `Live Now (${currentTimeString})`
      };
    }
    return {
      startTime: found.startTime,
      endTime: found.endTime,
      label: `${found.startTime} – ${found.endTime}`
    };
  }, [selectedSlotId, currentTimeString]);

  const roomStatuses = useMemo(() => {
    return computeClassroomAvailability(
      timetable,
      selectedDay,
      roomCheckWindow.startTime,
      roomCheckWindow.endTime
    );
  }, [timetable, selectedDay, roomCheckWindow]);

  const freeRoomsCount = roomStatuses.filter((r) => r.isFree).length;

  // Compute Cross-Division Common Free Slots for selectedDay
  const crossDivisionSlots = useMemo(() => {
    return computeCrossDivisionFreeSlots(timetable, selectedDivisions, selectedDay);
  }, [timetable, selectedDivisions, selectedDay]);

  const commonFreeSlotsCount = crossDivisionSlots.filter((s) => s.isAllSelectedFree).length;

  const handleCopySlotSummary = (
    slotLabel: string,
    startTime: string,
    endTime: string,
    freeRooms: string[],
    slotId: string
  ) => {
    triggerHaptic('success');
    const divsText =
      selectedDivisions.length === 5
        ? 'All Divisions (A, B, C, D, E)'
        : `Divisions ${selectedDivisions.join(', ')}`;
    const roomSuggestion =
      freeRooms.length > 0 ? `Empty Classrooms: ${freeRooms.join(', ')}` : 'Venue: Library / Syndicate Room';
    const text = `📅 NMIMS Meeting / Case Sync (${selectedDay})\n🕒 Time: ${startTime} – ${endTime} (${slotLabel})\n👥 Free for: ${divsText}\n📍 ${roomSuggestion}`;
    navigator.clipboard.writeText(text);
    setCopiedSlotId(slotId);
    setTimeout(() => setCopiedSlotId(null), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Top Mode & Day Control Card */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Computed from Div A–E Master Timetable</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-neutral-950 dark:text-white font-display">
              {activeSubMode === 'rooms'
                ? 'Empty Classroom & Study Space Finder'
                : 'Cross-Division Free-Slot Matcher'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {activeSubMode === 'rooms'
                ? 'See which lecture halls (L01–L05) and syndicate rooms are unoccupied right now for quiet study or group discussions.'
                : 'Select divisions for your committee or case-competition team to find exact common free hours when everyone is out of class.'}
            </p>
          </div>

          {!hideModeSwitcher && (
            <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200/60 dark:border-neutral-700/60 shrink-0">
              <button
                type="button"
                onClick={() => setActiveSubMode('rooms')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeSubMode === 'rooms'
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-2xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>Empty Rooms ({freeRoomsCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSubMode('matcher')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeSubMode === 'matcher'
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-2xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Free-Slot Matcher</span>
              </button>
            </div>
          )}
        </div>

        {/* 7-Day Selector */}
        <div className="grid grid-cols-7 gap-1 sm:flex sm:space-x-1.5 sm:overflow-x-auto no-scrollbar mt-4 pt-3.5 border-t border-neutral-100 dark:border-neutral-800">
          {days.map((day) => {
            const isSelected = selectedDay.toLowerCase() === day.toLowerCase();
            const isToday = currentDay.toLowerCase() === day.toLowerCase();
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`px-1 sm:px-3.5 py-2 min-h-[38px] rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                  isSelected
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-2xs'
                    : 'bg-neutral-50 dark:bg-neutral-800/50 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <span className="sm:hidden">{day.slice(0, 3)}</span>
                <span className="hidden sm:inline">{day}</span>
                {isToday && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================
          SUB-MODE 1: EMPTY CLASSROOM FINDER (LIVE FROM TIMETABLE)
         ================================================================= */}
      {activeSubMode === 'rooms' && (
        <div className="space-y-4">
          {/* Time Window Filter Strip */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              <Clock className="w-4 h-4 text-neutral-400 shrink-0" />
              <span>Check Room Availability For:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSlotId('live')}
                className={`px-3 py-1.5 min-h-[32px] rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  selectedSlotId === 'live'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                <span>Right Now ({currentTimeString})</span>
              </button>

              {STANDARD_NMIMS_SLOTS.filter((s) => !s.isBreakOrEvening).map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`px-2.5 py-1.5 min-h-[32px] rounded-xl text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    selectedSlotId === slot.id
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-2xs'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                  }`}
                >
                  {slot.startTime}–{slot.endTime}
                </button>
              ))}
            </div>
          </div>

          {/* Room Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {roomStatuses.map((room) => (
              <motion.div
                key={room.roomName}
                layout
                className={`rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between ${
                  room.isFree
                    ? 'bg-white dark:bg-neutral-900 border-emerald-500/35 dark:border-emerald-500/30 shadow-2xs'
                    : 'bg-neutral-50/90 dark:bg-neutral-900/50 border-neutral-200/80 dark:border-neutral-800'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                          room.isFree
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                            : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {room.shortCode}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-950 dark:text-white leading-tight">
                          {room.roomName}
                        </h4>
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {room.floorOrWing}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                        room.isFree
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25'
                      }`}
                    >
                      {room.isFree ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>FREE</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" />
                          <span>IN USE</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Status Banner */}
                  <div
                    className={`p-3 rounded-xl text-xs mb-3 ${
                      room.isFree
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200 border border-emerald-500/15'
                        : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    <div className="font-semibold">{room.statusLabel}</div>
                    {!room.isFree && room.currentSession && (
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        {room.currentSession.fullSubjectName || room.currentSession.subject} ·{' '}
                        {room.currentSession.faculty} ({room.currentSession.startTime}–
                        {room.currentSession.endTime})
                      </div>
                    )}
                    {room.isFree && room.freeMinutesRemaining !== undefined && selectedSlotId === 'live' && (
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5 font-mono">
                        ~{room.freeMinutesRemaining} mins of uninterrupted study time
                      </div>
                    )}
                  </div>
                </div>

                {/* Day Occupancy Mini Timeline */}
                <div className="pt-2.5 border-t border-neutral-100 dark:border-neutral-800/80">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-1.5">
                    {selectedDay} Schedule ({room.daySessions.length} sessions)
                  </div>
                  {room.daySessions.length === 0 ? (
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      Open all day for group study & case prep
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {room.daySessions.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] font-mono text-neutral-700 dark:text-neutral-300"
                        >
                          <span className="font-bold">Div {s.division}</span>
                          <span>
                            {s.startTime}–{s.endTime}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================
          SUB-MODE 2: CROSS-DIVISION FREE-SLOT MATCHER (COMMITTEES & CASES)
         ================================================================= */}
      {activeSubMode === 'matcher' && (
        <div className="space-y-4">
          {/* Multi-Division Selector Bar */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Select Divisions in Your Committee or Case Team
                </h4>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                  Tap 2 or more divisions to highlight common free slots on{' '}
                  <span className="font-semibold text-neutral-900 dark:text-white">{selectedDay}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllDivisions}
                  className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
                >
                  All 5 Divisions (Committees)
                </button>
              </div>
            </div>

            {/* 5-Column Division Toggle Buttons */}
            <div className="grid grid-cols-5 gap-2">
              {APP_CONFIG.DIVISIONS.map((div) => {
                const isSelected = selectedDivisions.includes(div);
                const isUserDiv = div === userDivision;
                return (
                  <button
                    key={div}
                    type="button"
                    onClick={() => toggleDivision(div)}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
                      isSelected
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-neutral-950 dark:border-white shadow-xs'
                        : 'bg-neutral-50 dark:bg-neutral-800/50 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                    }`}
                  >
                    <span>Div {div}</span>
                    <span
                      className={`text-[10px] font-medium ${
                        isSelected
                          ? 'text-emerald-400 dark:text-emerald-600'
                          : 'text-neutral-400 dark:text-neutral-500'
                      }`}
                    >
                      {isSelected ? (isUserDiv ? 'You · Active' : 'Included') : 'Tap to add'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Summary Strip */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-neutral-600 dark:text-neutral-300">
                Matching for:{' '}
                <strong className="text-neutral-950 dark:text-white">
                  {selectedDivisions.map((d) => `Div ${d}`).join(' + ')}
                </strong>
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {commonFreeSlotsCount} Common Free {commonFreeSlotsCount === 1 ? 'Window' : 'Windows'} on{' '}
                {selectedDay}
              </span>
            </div>
          </div>

          {/* Slot-by-Slot Comparison Cards */}
          <div className="space-y-3">
            {crossDivisionSlots.map((match) => {
              const targetDate = getNextDateForDayName(selectedDay);
              const meetingEvent = {
                title: `[NMIMS Team Sync] Div ${selectedDivisions.join('/')} Meeting`,
                description: `Cross-Division Committee / Case Study Meeting for Divisions ${selectedDivisions.join(
                  ', '
                )}.\nSuggested Empty Classrooms: ${
                  match.availableClassrooms.join(', ') || 'Syndicate Room / Library'
                }`,
                location:
                  match.availableClassrooms.length > 0
                    ? `${match.availableClassrooms[0]}, 2nd floor · NMIMS Hyderabad`
                    : 'Library Syndicate Room · NMIMS Hyderabad',
                date: targetDate,
                startTime: match.slot.startTime,
                endTime: match.slot.endTime,
                reminderMinutesBefore: 30
              };

              return (
                <div
                  key={match.slot.id}
                  className={`rounded-2xl p-4 sm:p-5 border transition-all ${
                    match.isAllSelectedFree
                      ? 'bg-white dark:bg-neutral-900 border-emerald-500/40 dark:border-emerald-500/35 shadow-2xs'
                      : match.freeDivisions.length > 0
                      ? 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800'
                      : 'bg-neutral-50/80 dark:bg-neutral-900/40 border-neutral-200/60 dark:border-neutral-800/60 opacity-80'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm sm:text-base font-bold text-neutral-950 dark:text-white tabular-nums">
                          {match.slot.startTime} – {match.slot.endTime}
                        </span>
                        <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                          · {match.slot.label}
                        </span>

                        {match.isAllSelectedFree ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-bold">
                            <Sparkles className="w-3 h-3" />
                            <span>100% Common Free Slot ({match.freeDivisions.length}/{selectedDivisions.length} Divs Free)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-[11px] font-semibold">
                            <span>
                              {match.freeDivisions.length} of {selectedDivisions.length} Selected Divs Free
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Division Chips Breakdown */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {selectedDivisions.map((div) => {
                          const busyItem = match.busyDivisions.find((b) => b.division === div);
                          if (!busyItem) {
                            return (
                              <span
                                key={div}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold"
                              >
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                <span>Div {div}: Free</span>
                              </span>
                            );
                          }
                          return (
                            <span
                              key={div}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 text-xs font-medium"
                            >
                              <span>
                                Div {div}: In {busyItem.session.subject} ({busyItem.session.classroom.split(',')[0]})
                              </span>
                            </span>
                          );
                        })}
                      </div>

                      {/* Empty Classrooms Available During This Slot */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-neutral-600 dark:text-neutral-400">
                        <Building2 className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span>Empty Classrooms in this slot:</span>
                        {match.availableClassrooms.length > 0 ? (
                          match.availableClassrooms.map((roomCode) => (
                            <span
                              key={roomCode}
                              className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 font-mono text-[11px] font-bold text-neutral-800 dark:text-neutral-200"
                            >
                              {roomCode}
                            </span>
                          ))
                        ) : (
                          <span className="text-neutral-500">Use Syndicate Rooms (SR-01 / SR-02)</span>
                        )}
                      </div>
                    </div>

                    {/* Quick Share & Calendar Sync Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-neutral-100 dark:border-neutral-800">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySlotSummary(
                            match.slot.label,
                            match.slot.startTime,
                            match.slot.endTime,
                            match.availableClassrooms,
                            match.slot.id
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
                      >
                        {copiedSlotId === match.slot.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Copied Invite!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-neutral-500" />
                            <span>Copy Slot</span>
                          </>
                        )}
                      </button>

                      <AddToCalendarButton
                        event={meetingEvent}
                        label="Add Meeting"
                        compact
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
