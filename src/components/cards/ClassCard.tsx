import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, User, Bell, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { ClassSession, ClassStatus, AttendanceRecord } from '../../types';
import { getMinutesUntilClass } from '../../utils/timeUtils';
import { buildClassCalendarEvent } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';

interface ClassCardProps {
  session: ClassSession;
  status?: ClassStatus;
  currentTimeString?: string;
  attendanceRecord?: AttendanceRecord;
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
  onUndoAttendance?: (subjectName: string, previousStatus: 'attended' | 'missed') => void;
}

const DAILY_CLASS_LOG_KEY = 'academix_daily_session_attendance_log';

export function getSessionLogForToday(sessionId: string): 'attended' | 'missed' | null {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(DAILY_CLASS_LOG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed[`${todayKey}_${sessionId}`] || null;
  } catch {
    return null;
  }
}

export function saveSessionLogForToday(
  sessionId: string,
  status: 'attended' | 'missed' | null
): void {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(DAILY_CLASS_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (status === null) {
      delete parsed[`${todayKey}_${sessionId}`];
    } else {
      parsed[`${todayKey}_${sessionId}`] = status;
    }
    localStorage.setItem(DAILY_CLASS_LOG_KEY, JSON.stringify(parsed));
  } catch {}
}

export const ClassCard: React.FC<ClassCardProps> = ({
  session,
  status = 'upcoming',
  currentTimeString,
  attendanceRecord,
  onLogAttendance,
  onUndoAttendance
}) => {
  const [loggedToday, setLoggedToday] = useState<'attended' | 'missed' | null>(() =>
    getSessionLogForToday(session.id)
  );

  useEffect(() => {
    setLoggedToday(getSessionLogForToday(session.id));
  }, [session.id, attendanceRecord]);

  const minutesUntil =
    status === 'upcoming' && currentTimeString
      ? getMinutesUntilClass(session.startTime, currentTimeString)
      : -1;

  const isStartingSoon = minutesUntil > 0 && minutesUntil <= 60;

  const handleMark = (choice: 'attended' | 'missed') => {
    if (!onLogAttendance) return;
    onLogAttendance(session.subject, choice);
    saveSessionLogForToday(session.id, choice);
    setLoggedToday(choice);
  };

  const handleUndo = () => {
    if (!loggedToday) return;
    if (onUndoAttendance) {
      onUndoAttendance(session.subject, loggedToday);
    }
    saveSessionLogForToday(session.id, null);
    setLoggedToday(null);
  };

  const attendancePct =
    attendanceRecord && attendanceRecord.totalClasses > 0
      ? Math.round((attendanceRecord.attendedClasses / attendanceRecord.totalClasses) * 100)
      : null;
  const isSafeAttendance = attendancePct === null || attendancePct >= 80;

  const isCancelled = session.overrideStatus === 'cancelled';
  const isRescheduled =
    session.isRescheduled ||
    session.overrideStatus === 'rescheduled' ||
    session.overrideStatus === 'room_changed' ||
    session.overrideStatus === 'extra_class';
  const activeClassroom = session.overrideRoom || session.classroom;

  const canSwipeAttendance = Boolean(
    onLogAttendance && !session.isPlacementActivity && !loggedToday && !isCancelled
  );

  return (
    <motion.div
      drag={canSwipeAttendance ? 'x' : false}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.14}
      onDragEnd={(_, info) => {
        if (!canSwipeAttendance) return;
        if (info.offset.x > 65) {
          handleMark('attended');
        } else if (info.offset.x < -65) {
          handleMark('missed');
        }
      }}
      whileHover={{ y: -1 }}
      transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.9 }}
      className={`relative rounded-2xl p-4 sm:p-5 transition-all duration-150 border select-none touch-pan-y will-change-transform transform-gpu ${
        isCancelled
          ? 'bg-rose-50/40 dark:bg-rose-950/15 text-neutral-500 dark:text-neutral-400 border-rose-300/60 dark:border-rose-900/50 opacity-85'
          : status === 'ongoing'
          ? 'bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 border-neutral-900 dark:border-neutral-200 shadow-md ring-1 ring-emerald-500/30'
          : status === 'completed'
          ? 'bg-neutral-50/70 dark:bg-neutral-900/40 text-neutral-500 dark:text-neutral-400 border-neutral-200/60 dark:border-neutral-800/60 opacity-85'
          : isRescheduled
          ? 'bg-amber-50/30 dark:bg-amber-950/15 text-neutral-900 dark:text-neutral-100 border-amber-300/60 dark:border-amber-800/50'
          : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
      }`}
    >
      {/* Clean Unboxed Typographic Kicker (Zero-Pill Discipline) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums">
          <span
            className={
              isCancelled
                ? 'line-through text-rose-600/80 dark:text-rose-400/80 font-semibold'
                : status === 'ongoing'
                ? 'text-neutral-200 dark:text-neutral-800 font-bold'
                : 'text-neutral-600 dark:text-neutral-300 font-semibold'
            }
          >
            {session.startTime} – {session.endTime}
          </span>

          {session.sessionType && (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span
                className={`font-sans font-medium ${
                  isRescheduled
                    ? 'text-amber-700 dark:text-amber-400 font-semibold'
                    : status === 'ongoing'
                    ? 'text-neutral-300 dark:text-neutral-700'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {session.sessionType}
              </span>
            </>
          )}

          {isCancelled ? (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="font-sans font-bold text-rose-600 dark:text-rose-400">
                Cancelled
              </span>
            </>
          ) : session.overrideStatus === 'rescheduled' ? (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="font-sans font-bold text-amber-600 dark:text-amber-400">
                Rescheduled
              </span>
            </>
          ) : session.overrideStatus === 'room_changed' ? (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="font-sans font-bold text-amber-600 dark:text-amber-400">
                Room Changed
              </span>
            </>
          ) : session.overrideStatus === 'extra_class' ? (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="font-sans font-bold text-emerald-600 dark:text-emerald-400">
                Extra Make-up Class
              </span>
            </>
          ) : status === 'completed' ? (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="font-sans text-neutral-400 dark:text-neutral-500">
                Completed
              </span>
            </>
          ) : null}
        </div>

        {/* Live Status or Starting Soon Countdown */}
        {isCancelled ? (
          <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">
            NO LECTURE
          </span>
        ) : status === 'ongoing' ? (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold tracking-wider text-emerald-400 dark:text-emerald-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dark:bg-emerald-600 animate-ping" />
            LIVE NOW
          </span>
        ) : isStartingSoon ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
            <Bell className="w-3 h-3" />
            <span>Starts in {minutesUntil}m</span>
          </span>
        ) : null}
      </div>

      {/* Primary Subject Title */}
      <div>
        <h4
          className={`text-base sm:text-lg font-bold tracking-tight leading-snug font-display ${
            isCancelled ? 'line-through opacity-75' : ''
          }`}
        >
          {session.fullSubjectName || session.subject}
        </h4>
        {session.fullSubjectName && session.fullSubjectName !== session.subject && (
          <div
            className={`text-xs font-mono mt-0.5 ${
              status === 'ongoing'
                ? 'text-neutral-300 dark:text-neutral-700'
                : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            Code: {session.subject}
          </div>
        )}
        {session.overrideNote && (
          <div
            className={`mt-1.5 text-xs font-medium ${
              isCancelled
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            Note: {session.overrideNote}
          </div>
        )}
      </div>

      {/* Unboxed Faculty & Classroom Metadata Row */}
      <div
        className={`flex flex-wrap items-center gap-y-1.5 gap-x-3 text-xs mt-3 pt-3 border-t ${
          status === 'ongoing' && !isCancelled
            ? 'border-neutral-800 dark:border-neutral-200/40 text-neutral-300 dark:text-neutral-700'
            : 'border-neutral-100 dark:border-neutral-800/80 text-neutral-600 dark:text-neutral-400'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-500" />
          <span
            className={`font-semibold truncate ${
              status === 'ongoing' && !isCancelled
                ? 'text-white dark:text-neutral-950'
                : 'text-neutral-900 dark:text-neutral-100'
            }`}
          >
            {activeClassroom}
          </span>
        </div>

        <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
          ·
        </span>

        <div className="inline-flex items-center gap-1.5 truncate">
          <User className="w-3.5 h-3.5 shrink-0 opacity-75" />
          <span className="font-medium truncate">{session.faculty}</span>
        </div>

        {!isCancelled && (
          <AddToCalendarButton
            event={buildClassCalendarEvent(session)}
            label="Remind"
            compact
            variant={status === 'ongoing' ? 'inverted' : 'subtle'}
          />
        )}
      </div>

      {/* 1-Tap Attendance Logger with 4px Visual Progress Bar (80% NMIMS Threshold) & Undo */}
      {onLogAttendance && !session.isPlacementActivity && !isCancelled && (
        <div
          className={`mt-3 pt-2.5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
            status === 'ongoing'
              ? 'border-neutral-800 dark:border-neutral-200/40'
              : 'border-neutral-100 dark:border-neutral-800/80'
          }`}
        >
          <div className="flex-1 min-w-0">
            {attendanceRecord && attendanceRecord.totalClasses > 0 && attendancePct !== null ? (
              <div className="space-y-1.5 max-w-[240px]">
                <div className="flex items-center justify-between gap-2 font-mono tabular-nums text-[11px]">
                  <span
                    className={
                      status === 'ongoing'
                        ? 'text-neutral-300 dark:text-neutral-600'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }
                  >
                    Attendance:{' '}
                    <strong
                      className={
                        isSafeAttendance
                          ? status === 'ongoing'
                            ? 'text-emerald-400 dark:text-emerald-600'
                            : 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {attendancePct}%
                    </strong>{' '}
                    ({attendanceRecord.attendedClasses}/{attendanceRecord.totalClasses})
                  </span>
                  <span
                    className={`text-[10px] ${
                      status === 'ongoing'
                        ? 'text-neutral-400 dark:text-neutral-500'
                        : 'text-neutral-400 dark:text-neutral-500'
                    }`}
                    title="NMIMS 80% mandatory minimum attendance threshold"
                  >
                    Min 80%
                  </span>
                </div>

                {/* 4px Visual Progress Bar with 80% Threshold Marker */}
                <div
                  className={`relative h-1 w-full rounded-full overflow-hidden ${
                    status === 'ongoing'
                      ? 'bg-neutral-800 dark:bg-neutral-300'
                      : 'bg-neutral-100 dark:bg-neutral-800'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isSafeAttendance ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, attendancePct))}%` }}
                  />
                  {/* 80% Mandatory Threshold Marker Line */}
                  <div
                    className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-neutral-950/40 dark:bg-white/50"
                    title="80% Mandatory Threshold"
                  />
                </div>
              </div>
            ) : (
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Log session attendance (or swipe card):
              </span>
            )}
          </div>

          {loggedToday ? (
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  loggedToday === 'attended'
                    ? status === 'ongoing'
                      ? 'text-emerald-400 dark:text-emerald-600'
                      : 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {loggedToday === 'attended' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Marked Attended</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Marked Missed</span>
                  </>
                )}
              </span>

              {onUndoAttendance && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUndo();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white underline underline-offset-2 cursor-pointer"
                  title="Undo attendance mark for this session"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Undo</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMark('attended');
                }}
                title="Mark session as Attended (or swipe right on mobile)"
                className="inline-flex items-center justify-center gap-1 px-3.5 py-1.5 min-h-[34px] rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold transition-colors cursor-pointer active:scale-95"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Attended</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMark('missed');
                }}
                title="Mark session as Missed (or swipe left on mobile)"
                className="inline-flex items-center justify-center gap-1 px-3.5 py-1.5 min-h-[34px] rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-semibold transition-colors cursor-pointer active:scale-95"
              >
                <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Missed</span>
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
