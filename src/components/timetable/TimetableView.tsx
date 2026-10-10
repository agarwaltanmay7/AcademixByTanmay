import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Filter, Clock, MapPin, Sparkles, Info, FileSpreadsheet, RefreshCw, ExternalLink } from 'lucide-react';
import { Division, APP_CONFIG } from '../../config/appConfig';
import { ClassSession, AttendanceRecord } from '../../types';
import { ClassCard } from '../cards/ClassCard';
import { getClassStatus } from '../../utils/timeUtils';

interface TimetableViewProps {
  timetable: ClassSession[];
  userDivision: Division;
  currentDay: string;
  currentTimeString: string;
  attendanceRecords?: AttendanceRecord[];
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
  timetableGoogleSheetUrl?: string;
  timetableGoogleSheetLastSynced?: string;
  onSyncGoogleSheet?: () => Promise<void>;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  timetable,
  userDivision,
  currentDay,
  currentTimeString,
  attendanceRecords,
  onLogAttendance,
  timetableGoogleSheetUrl,
  timetableGoogleSheetLastSynced,
  onSyncGoogleSheet
}) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [selectedDay, setSelectedDay] = useState<string>(
    days.includes(currentDay) ? currentDay : 'Monday'
  );
  const [selectedDivision, setSelectedDivision] = useState<Division>(userDivision);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const handleManualSync = async () => {
    if (!onSyncGoogleSheet) return;
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      await onSyncGoogleSheet();
      setSyncFeedback('Timetable updated from Google Sheet!');
      setTimeout(() => setSyncFeedback(null), 3500);
    } catch (e: any) {
      setSyncFeedback(e?.message || 'Sync failed');
      setTimeout(() => setSyncFeedback(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const getRecordForSubject = (subjectName: string) => {
    if (!attendanceRecords) return undefined;
    const subNorm = subjectName.trim().toLowerCase();
    return attendanceRecords.find(
      (r) =>
        r.subjectName.toLowerCase() === subNorm ||
        r.subjectCode.toLowerCase() === subNorm ||
        subNorm.includes(r.subjectName.toLowerCase()) ||
        r.subjectName.toLowerCase().includes(subNorm)
    );
  };

  const classes = timetable
    .filter(
      (c) =>
        c.division === selectedDivision &&
        c.day.toLowerCase() === selectedDay.toLowerCase()
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalClassesThisWeek = timetable.filter(
    (c) => c.division === selectedDivision && !c.isPlacementActivity
  ).length;

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Division Filter */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1">
              <span>SVKM's NMIMS · SBM Hyderabad</span>
              {selectedDivision === userDivision && (
                <span className="text-emerald-600 dark:text-emerald-400">· Your Division ({userDivision})</span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Division {selectedDivision} Timetable
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              MBA (First Year), Trimester II, AY 2026-27 · Week: 5 – 11 October 2026
            </p>
          </div>

          {/* Division Selector (Full width on mobile for thumb friendliness) */}
          <div className="w-full sm:w-auto flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-2xl">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 px-2 shrink-0 hidden xs:inline">
              Div:
            </span>
            {APP_CONFIG.DIVISIONS.map((div) => (
              <motion.button
                key={div}
                whileTap={{ scale: 0.94 }}
                onClick={() => setSelectedDivision(div)}
                className={`flex-1 sm:flex-initial py-2 sm:py-1.5 px-3.5 text-xs font-bold rounded-xl transition-colors cursor-pointer text-center min-h-[36px] flex items-center justify-center ${
                  selectedDivision === div
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {div}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Day of Week Selector */}
        <div className="flex space-x-1.5 sm:space-x-2 overflow-x-auto no-scrollbar mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-neutral-100 dark:border-neutral-800">
          {days.map((day) => {
            const isSelected = selectedDay === day;
            const isToday = currentDay.toLowerCase() === day.toLowerCase();

            return (
              <motion.button
                key={day}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedDay(day)}
                className={`px-3.5 sm:px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer min-h-[36px] flex items-center ${
                  isSelected
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                    : 'bg-neutral-50 dark:bg-neutral-800/50 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span>{day}</span>
                  {isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Official Legend & Schedule Note */}
        <div className="mt-3 sm:mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>
              Total classes this week: <strong className="text-neutral-900 dark:text-white">{totalClassesThisWeek}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 dark:bg-amber-500"></span>
              <span className="text-[11px]">Amber = Rescheduled Class</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 dark:bg-slate-500"></span>
              <span className="text-[11px]">Grey = Placement Activity</span>
            </span>
          </div>
        </div>
      </div>

      {/* GOOGLE SHEET LIVE SYNC STATUS BAR */}
      {timetableGoogleSheetUrl && (
        <div className="bg-gradient-to-r from-emerald-50 via-white to-emerald-50/30 dark:from-emerald-950/20 dark:via-neutral-900 dark:to-emerald-950/10 border border-emerald-500/20 dark:border-emerald-500/30 rounded-2xl p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-900 dark:text-white">
                  Synced with Master Timetable Google Sheet
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Auto-updating
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {timetableGoogleSheetLastSynced
                  ? `Last updated: ${new Date(timetableGoogleSheetLastSynced).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}`
                  : 'Classes automatically update across all student devices'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {syncFeedback && (
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 animate-fade-in">
                {syncFeedback}
              </span>
            )}
            {onSyncGoogleSheet && (
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={handleManualSync}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition-colors shadow-2xs disabled:opacity-50"
                title="Fetch latest classes from Google Sheet now"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
              </motion.button>
            )}
            <a
              href={timetableGoogleSheetUrl.startsWith('http') ? timetableGoogleSheetUrl : `https://docs.google.com/spreadsheets/d/${timetableGoogleSheetUrl}`}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
              title="Open spreadsheet in Google Sheets"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Class list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 px-1 font-medium">
          <span>
            {classes.length} {classes.length === 1 ? 'Lecture' : 'Lectures'} on {selectedDay} (Division {selectedDivision})
          </span>
          {selectedDivision !== userDivision && (
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              (Viewing Division {selectedDivision} · Your division is {userDivision})
            </span>
          )}
        </div>

        {classes.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-12 text-center">
            <Clock className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
            <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              No classes scheduled
            </h4>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
              There are no lecture or workshop sessions for Division {selectedDivision} on {selectedDay}. Enjoy your day off!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classes.map((session) => {
              const isToday = currentDay.toLowerCase() === selectedDay.toLowerCase();
              const status = isToday
                ? getClassStatus(session.startTime, session.endTime, currentTimeString)
                : 'upcoming';

              return (
                <ClassCard
                  key={session.id}
                  session={session}
                  status={status}
                  attendanceRecord={getRecordForSubject(session.subject)}
                  onLogAttendance={onLogAttendance}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
