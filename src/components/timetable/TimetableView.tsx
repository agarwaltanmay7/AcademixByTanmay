import React, { useState, useMemo, useEffect } from 'react';
import {
  Clock,
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  LayoutList,
  Grid3X3,
  DoorOpen,
  CalendarPlus,
  BookOpen,
  FolderOpen
} from 'lucide-react';
import { Division, APP_CONFIG } from '../../config/appConfig';
import { ClassSession, AttendanceRecord } from '../../types';
import { ClassCard } from '../cards/ClassCard';
import { getClassStatus } from '../../utils/timeUtils';
import { computeClassroomAvailability } from '../../utils/campusSpaceUtils';
import { CampusSpaceFinder } from './CampusSpaceFinder';
import { downloadWeeklyTimetableIcs } from '../../utils/calendarExport';
import { sharedDataService } from '../../services/dataService';
import { triggerHaptic } from '../../utils/haptics';

interface TimetableViewProps {
  timetable: ClassSession[];
  userDivision: Division;
  currentDay: string;
  currentTimeString: string;
  initialViewMode?: 'day' | 'week' | 'rooms';
  attendanceRecords?: AttendanceRecord[];
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
  onUndoAttendance?: (subjectName: string, previousStatus: 'attended' | 'missed') => void;
  timetableGoogleSheetUrl?: string;
  timetableGoogleSheetLastSynced?: string;
  onSyncGoogleSheet?: () => Promise<void>;
}

const TRIMESTER_COURSE_VAULT = [
  {
    code: 'MA',
    subject: 'Macroeconomics',
    credits: '3.0 Credits',
    items: ['Lecture Slides & Macro Models', 'RBI Monetary Policy Case Pack', 'Past Trimester PYQs']
  },
  {
    code: 'MADM',
    subject: 'Management Accounting for Decision Making',
    credits: '3.0 Credits',
    items: ['Costing & Variance Spreadsheets', 'HBS Case Study Pack', 'Practice Problem Set']
  },
  {
    code: 'MM-II',
    subject: 'Marketing Management 2',
    credits: '3.0 Credits',
    items: ['Brand Positioning Frameworks', 'Consumer GTM Case Decks', 'Kotler Chapter Summaries']
  },
  {
    code: 'OB-II',
    subject: 'Organizational Behaviour 2',
    credits: '3.0 Credits',
    items: ['Leadership & Culture Cases', 'Group Dynamics Readings', 'Exam Review Notes']
  },
  {
    code: 'MOBD',
    subject: 'Modelling & Optimization for Business Decisions',
    credits: '3.0 Credits',
    items: ['Excel Solver Templates', 'Linear Programming Cases', 'Lab Practice Sheets']
  },
  {
    code: 'VRC',
    subject: 'Value, Risk and Capital Markets',
    credits: '1.5 Credits',
    items: ['DCF & Bond Valuation Models', 'Capital Markets Deck', 'Formula Cheat Sheet']
  },
  {
    code: 'ICLA',
    subject: 'Industry and Competitive Landscape Analysis',
    credits: '1.5 Credits',
    items: ['Porter 5-Forces Templates', 'Sector Benchmarking Reports', 'Case Readings']
  },
  {
    code: 'STD',
    subject: 'Storytelling with Data',
    credits: '1.5 Credits',
    items: ['Dashboard Design Playbook', 'Data Visualization Datasets', 'Slide Makeovers']
  }
];

export const TimetableView: React.FC<TimetableViewProps> = ({
  timetable,
  userDivision,
  currentDay,
  currentTimeString,
  initialViewMode = 'day',
  attendanceRecords,
  onLogAttendance,
  onUndoAttendance,
  timetableGoogleSheetUrl,
  timetableGoogleSheetLastSynced,
  onSyncGoogleSheet
}) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const matrixDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const [selectedDay, setSelectedDay] = useState<string>(
    days.includes(currentDay) ? currentDay : 'Monday'
  );
  const [selectedDivision, setSelectedDivision] = useState<Division>(userDivision);
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'rooms'>(initialViewMode);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showResourceVault, setShowResourceVault] = useState(false);
  const [exportedIcsToast, setExportedIcsToast] = useState(false);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  const liveFreeRoomsCount = useMemo(() => {
    const rooms = computeClassroomAvailability(
      timetable,
      days.includes(currentDay) ? currentDay : 'Monday',
      currentTimeString || '10:00'
    );
    return rooms.filter((r) => r.isFree).length;
  }, [timetable, currentDay, currentTimeString]);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const handleManualSync = async () => {
    if (!onSyncGoogleSheet) return;
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      await onSyncGoogleSheet();
      setSyncFeedback('Timetable updated · Tasks & attendance intact');
      setTimeout(() => setSyncFeedback(null), 3500);
    } catch (e: any) {
      setSyncFeedback(e?.message || 'Sync failed');
      setTimeout(() => setSyncFeedback(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportDivisionIcs = () => {
    triggerHaptic('success');
    downloadWeeklyTimetableIcs(timetable, selectedDivision);
    setExportedIcsToast(true);
    setTimeout(() => setExportedIcsToast(false), 3000);
  };

  const getRecordForSubject = (subjectName: string) => {
    if (!attendanceRecords) return undefined;
    const subNorm = subjectName.trim().toLowerCase();
    return attendanceRecords.find((r) => {
      const recNorm = r.subjectName.toLowerCase();
      return (
        recNorm === subNorm ||
        r.subjectCode.toLowerCase() === subNorm ||
        subNorm.includes(recNorm) ||
        recNorm.includes(subNorm) ||
        (subNorm === 'ma' && recNorm === 'macroeconomics') ||
        (subNorm === 'icla' && recNorm.includes('industry and competitive')) ||
        (subNorm.startsWith('mc') && recNorm.includes('managerial communication')) ||
        (subNorm === 'madm' && recNorm.includes('management accounting')) ||
        (subNorm === 'vrc' && recNorm.includes('value, risk')) ||
        (subNorm.startsWith('mm') && recNorm.includes('marketing management')) ||
        (subNorm.startsWith('ob') && recNorm.includes('organizational behaviour')) ||
        (subNorm === 'std' && recNorm.includes('storytelling with data')) ||
        (subNorm === 'mobd' && recNorm.includes('modelling & optimization'))
      );
    });
  };

  const divisionClasses = useMemo(
    () => timetable.filter((c) => c.division === selectedDivision),
    [timetable, selectedDivision]
  );

  const classes = useMemo(
    () =>
      divisionClasses
        .filter((c) => c.day.toLowerCase() === selectedDay.toLowerCase())
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [divisionClasses, selectedDay]
  );

  const totalClassesThisWeek = divisionClasses.filter((c) => !c.isPlacementActivity).length;
  const masterDriveUrl = sharedDataService.getStudyMaterialUrl();

  // Compute unique time slots across the week for the Weekly Matrix View
  const weeklyTimeSlots = useMemo(() => {
    const slotsMap = new Map<string, { startTime: string; endTime: string }>();
    divisionClasses.forEach((cls) => {
      const key = `${cls.startTime}-${cls.endTime}`;
      if (!slotsMap.has(key)) {
        slotsMap.set(key, { startTime: cls.startTime, endTime: cls.endTime });
      }
    });
    if (slotsMap.size === 0) {
      return [
        { startTime: '09:30', endTime: '11:00' },
        { startTime: '11:15', endTime: '12:45' },
        { startTime: '13:45', endTime: '15:15' },
        { startTime: '15:30', endTime: '17:00' }
      ];
    }
    return Array.from(slotsMap.values()).sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
  }, [divisionClasses]);

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Controls Bar */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
              <span>SVKM's NMIMS · SBM Hyderabad</span>
              <span aria-hidden="true">·</span>
              <span>Trimester II</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {totalClassesThisWeek} lectures this week
              </span>
              {selectedDivision === userDivision && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-700 dark:text-rose-400 font-semibold">
                    Your Division ({userDivision})
                  </span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white font-display">
                Division {selectedDivision} Academic Schedule & Spaces
              </h2>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportDivisionIcs}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer whitespace-nowrap"
                  title="Export all weekly Division lectures to Apple Calendar, Google Calendar or Outlook (.ics)"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
                  <span>{exportedIcsToast ? 'Calendar .ics Downloaded!' : 'Sync to Calendar (.ics)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowResourceVault((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    showResourceVault
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Course Vault</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            {/* Day List / Week Matrix / Empty Rooms Segmented Toggle */}
            <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200/60 dark:border-neutral-700/60">
              <button
                type="button"
                onClick={() => setViewMode('day')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'day'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-2xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" />
                <span>Day List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'week'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-2xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>Week Matrix</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('rooms')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'rooms'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200'
                }`}
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>Empty Rooms ({liveFreeRoomsCount})</span>
              </button>
            </div>

            {/* Division Selector (for Day & Week modes) */}
            {(viewMode === 'day' || viewMode === 'week') && (
              <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200/60 dark:border-neutral-700/60">
                <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 px-2 shrink-0">
                  Div
                </span>
                {APP_CONFIG.DIVISIONS.map((div) => (
                  <button
                    key={div}
                    type="button"
                    onClick={() => setSelectedDivision(div)}
                    className={`flex-1 sm:flex-initial py-2 sm:py-1.5 px-2.5 sm:px-3 min-h-[36px] sm:min-h-0 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      selectedDivision === div
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-2xs'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                    }`}
                  >
                    {div}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* COURSE RESOURCE VAULT DRAWER */}
        {showResourceVault && (
          <div className="mt-5 pt-5 border-t border-neutral-100 dark:border-neutral-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-neutral-950 dark:text-white font-display">
                  Trimester II Course Resource Vault
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Direct access to centralized lecture slides, HBS case packs, spreadsheet models, and past papers
                </p>
              </div>
              <a
                href={masterDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Open Master Drive Repository ↗</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TRIMESTER_COURSE_VAULT.map((course) => (
                <a
                  key={course.code}
                  href={masterDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-neutral-50 hover:bg-neutral-100/80 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 border border-neutral-200/70 dark:border-neutral-700/60 transition-colors flex flex-col justify-between gap-2 group"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 dark:text-neutral-400 mb-1">
                      <span className="font-bold text-rose-700 dark:text-rose-400">{course.code}</span>
                      <span>{course.credits}</span>
                    </div>
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-white group-hover:underline leading-snug">
                      {course.subject}
                    </h4>
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 space-y-0.5 pt-1 border-t border-neutral-200/50 dark:border-neutral-700/50">
                    {course.items.map((it, idx) => (
                      <div key={idx} className="truncate">
                        · {it}
                      </div>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Day of Week Selector (7-column 1-tap grid on mobile, flex row on desktop) */}
        {viewMode === 'day' && (
          <div className="grid grid-cols-7 gap-1 sm:flex sm:space-x-1.5 sm:overflow-x-auto no-scrollbar mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-neutral-100 dark:border-neutral-800">
            {days.map((day) => {
              const isSelected = selectedDay === day;
              const isToday = currentDay.toLowerCase() === day.toLowerCase();

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-1 sm:px-3.5 py-2 sm:py-2 min-h-[38px] rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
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
        )}
      </div>

      {/* GOOGLE SHEET LIVE SYNC STATUS BAR */}
      {timetableGoogleSheetUrl && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0 text-xs">
              <span className="font-semibold text-neutral-900 dark:text-white">
                Master Timetable Google Sheet
              </span>
              <span aria-hidden="true" className="mx-1.5 text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">
                {timetableGoogleSheetLastSynced
                  ? `Last synced ${new Date(timetableGoogleSheetLastSynced).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : 'Live auto-sync enabled'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {syncFeedback && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {syncFeedback}
              </span>
            )}
            {onSyncGoogleSheet && (
              <button
                type="button"
                onClick={handleManualSync}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 cursor-pointer transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Sheet'}</span>
              </button>
            )}
            <a
              href={
                timetableGoogleSheetUrl.startsWith('http')
                  ? timetableGoogleSheetUrl
                  : `https://docs.google.com/spreadsheets/d/${timetableGoogleSheetUrl}`
              }
              target="_blank"
              rel="noreferrer"
              className="p-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
              title="Open spreadsheet in Google Sheets"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* MODE 3: EMPTY CLASSROOM FINDER */}
      {viewMode === 'rooms' ? (
        <CampusSpaceFinder
          key="rooms"
          timetable={timetable}
          userDivision={userDivision}
          currentDay={currentDay}
          currentTimeString={currentTimeString}
          initialMode="rooms"
          hideModeSwitcher
        />
      ) : viewMode === 'day' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 px-1 font-medium">
            <span>
              {classes.length} {classes.length === 1 ? 'Session' : 'Sessions'} on {selectedDay} · Division {selectedDivision}
            </span>
            {selectedDivision !== userDivision && (
              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                Viewing Division {selectedDivision} (Your division: {userDivision})
              </span>
            )}
          </div>

          {classes.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-12 text-center">
              <Clock className="w-7 h-7 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
              <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100 font-display">
                No classes scheduled
              </h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
                There are no lecture sessions scheduled for Division {selectedDivision} on {selectedDay}.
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
                    currentTimeString={isToday ? currentTimeString : undefined}
                    attendanceRecord={getRecordForSubject(session.subject)}
                    onLogAttendance={onLogAttendance}
                    onUndoAttendance={onUndoAttendance}
                  />
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* MODE 2: WEEKLY MATRIX GRID VIEW (Monday - Saturday) */
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl overflow-hidden">
          <div className="p-4 sm:px-6 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Weekly Matrix · Division {selectedDivision} (Click any day header to open Day List)
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
              Mon – Sat
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[780px]">
              <thead>
                <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40">
                  <th className="py-3 px-4 text-[11px] font-mono uppercase tracking-wider text-neutral-400 dark:text-neutral-500 w-32 border-r border-neutral-200/60 dark:border-neutral-800">
                    Time Slot
                  </th>
                  {matrixDays.map((day) => {
                    const isToday = currentDay.toLowerCase() === day.toLowerCase();
                    return (
                      <th
                        key={day}
                        onClick={() => {
                          setSelectedDay(day);
                          setViewMode('day');
                        }}
                        className={`py-3 px-3.5 text-xs font-bold cursor-pointer transition-colors border-r last:border-r-0 border-neutral-200/60 dark:border-neutral-800 ${
                          isToday
                            ? 'bg-emerald-500/5 text-emerald-700 dark:text-emerald-300'
                            : 'text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{day}</span>
                          {isToday && (
                            <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                              TODAY
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60 dark:divide-neutral-800">
                {weeklyTimeSlots.map((slot) => (
                  <tr key={`${slot.startTime}-${slot.endTime}`}>
                    <td className="py-3.5 px-4 align-top font-mono tabular-nums text-xs font-semibold text-neutral-600 dark:text-neutral-400 border-r border-neutral-200/60 dark:border-neutral-800 bg-neutral-50/30 dark:bg-neutral-950/20 whitespace-nowrap">
                      <div>{slot.startTime}</div>
                      <div className="text-[11px] text-neutral-400 dark:text-neutral-500 font-normal">
                        to {slot.endTime}
                      </div>
                    </td>

                    {matrixDays.map((day) => {
                      const isToday = currentDay.toLowerCase() === day.toLowerCase();
                      const cellSession = divisionClasses.find(
                        (c) =>
                          c.day.toLowerCase() === day.toLowerCase() &&
                          c.startTime === slot.startTime
                      );

                      const isOngoing =
                        isToday &&
                        cellSession &&
                        getClassStatus(
                          cellSession.startTime,
                          cellSession.endTime,
                          currentTimeString
                        ) === 'ongoing';

                      return (
                        <td
                          key={day}
                          className={`p-2.5 align-top border-r last:border-r-0 border-neutral-200/60 dark:border-neutral-800 ${
                            isToday ? 'bg-emerald-500/[0.02]' : ''
                          }`}
                        >
                          {cellSession ? (
                            <div
                              onClick={() => {
                                setSelectedDay(day);
                                setViewMode('day');
                              }}
                              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                                isOngoing
                                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-sm'
                                  : cellSession.isRescheduled
                                  ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/60 dark:border-amber-800/50 text-neutral-900 dark:text-neutral-100'
                                  : cellSession.isPlacementActivity
                                  ? 'bg-neutral-100/70 dark:bg-neutral-800/50 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                                  : 'bg-neutral-50/80 dark:bg-neutral-800/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 border-neutral-200/70 dark:border-neutral-700/60 text-neutral-900 dark:text-neutral-100'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="font-bold text-xs tracking-tight font-display truncate">
                                  {cellSession.subject}
                                </span>
                                {isOngoing && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dark:bg-emerald-600 animate-ping shrink-0" />
                                )}
                              </div>

                              <div
                                className={`text-[11px] truncate ${
                                  isOngoing
                                    ? 'text-neutral-300 dark:text-neutral-700'
                                    : 'text-neutral-500 dark:text-neutral-400'
                                }`}
                              >
                                {cellSession.classroom}
                              </div>
                              <div
                                className={`text-[10px] truncate mt-0.5 ${
                                  isOngoing
                                    ? 'text-neutral-400 dark:text-neutral-600'
                                    : 'text-neutral-400 dark:text-neutral-500'
                                }`}
                              >
                                {cellSession.faculty}
                              </div>
                            </div>
                          ) : (
                            <div className="h-full min-h-[56px] flex items-center justify-center text-[11px] text-neutral-300 dark:text-neutral-700 font-mono">
                              —
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
