import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  CheckCircle2,
  Coffee,
  Calendar,
  BookOpen,
  Award,
  ChevronRight,
  Sparkles,
  MapPin,
  FolderGit2,
  Compass,
  Bell,
  Siren,
  Phone,
  DoorOpen,
  Users,
  Target,
  Plus,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { Division } from '../../config/appConfig';
import {
  TimePeriod,
  ClassSession,
  DailyMenu,
  StudentTask,
  DeadlineItem,
  ClubActivity,
  CollegeHoliday,
  Examination,
  StudentGroup,
  PortalLink,
  AttendanceRecord,
  PlacementCompany
} from '../../types';
import {
  getContextualGreeting,
  getCurrentMeal,
  getTodayClasses,
  getRemainingClasses,
  getTomorrowClasses,
  getTodayTasks,
  getTomorrowTasks,
  getTodayDeadlines,
  getNextExam,
  getClassStatus,
  getMinutesUntilClass,
  calculateTaskProgress
} from '../../utils/timeUtils';
import { MealCard } from '../cards/MealCard';
import { ClassCard, getSessionLogForToday, saveSessionLogForToday } from '../cards/ClassCard';
import { TaskCard } from '../cards/TaskCard';
import { DeadlineCard } from '../cards/DeadlineCard';
import { ActivityCard } from '../cards/ActivityCard';
import { StudyMaterialCard } from '../cards/StudyMaterialCard';
import { TabId } from '../common/NavigationTabs';
import { SipPlacementsSection } from './SipPlacementsSection';
import { computeClassroomAvailability } from '../../utils/campusSpaceUtils';
import { buildExamCalendarEvent } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';

interface TimeDashboardProps {
  division: Division;
  groupName: string;
  studentName?: string;
  dateObj: Date;
  dateString: string;
  timeString: string;
  dayOfWeek: string;
  formattedDisplayDate: string;
  nextDayOfWeek: string;
  nextDateString: string;
  activePeriod: TimePeriod;
  menus: DailyMenu[];
  timetable: ClassSession[];
  tasks: StudentTask[];
  deadlines: DeadlineItem[];
  activities: ClubActivity[];
  holidays: CollegeHoliday[];
  exams: Examination[];
  groups: StudentGroup[];
  portals: PortalLink[];
  placements?: PlacementCompany[];
  studyMaterialDriveUrl: string;
  attendanceRecords?: AttendanceRecord[];
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
  onUndoAttendance?: (subjectName: string, previousStatus: 'attended' | 'missed') => void;
  onNavigateTab: (tab: TabId, subView?: string) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onOpenPlaceCom?: () => void;
  onOpenSos?: () => void;
}

export const TimeDashboard: React.FC<TimeDashboardProps> = ({
  division,
  groupName,
  studentName,
  dateString,
  timeString,
  dayOfWeek,
  formattedDisplayDate,
  nextDayOfWeek,
  nextDateString,
  activePeriod,
  menus,
  timetable,
  tasks,
  deadlines,
  activities,
  exams,
  portals,
  placements = [],
  studyMaterialDriveUrl,
  attendanceRecords,
  onLogAttendance,
  onUndoAttendance,
  onNavigateTab,
  onToggleTaskStatus,
  onOpenPlaceCom,
  onOpenSos
}) => {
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

  const greeting = getContextualGreeting(activePeriod, studentName);
  const currentMeal = getCurrentMeal(menus, activePeriod, dayOfWeek);
  const todayClasses = getTodayClasses(timetable, division, dayOfWeek);
  const remainingClasses = getRemainingClasses(timetable, division, dayOfWeek, timeString);
  const tomorrowClasses = getTomorrowClasses(timetable, division, nextDayOfWeek);
  const todayTasks = getTodayTasks(tasks, dateString);
  const tomorrowTasks = getTomorrowTasks(tasks, nextDateString);
  const taskProgress = calculateTaskProgress(tasks);
  const todayDeadlines = getTodayDeadlines(deadlines, division, dateString);
  const nextExam = getNextExam(exams, dateString);

  // Club Activities sorting (Today & upcoming first, featured, then past)
  const safeActivities = activities || [];
  const [showAllActivities, setShowAllActivities] = useState(false);

  const sortedActivities = useMemo(() => {
    return [...safeActivities].sort((a, b) => {
      const isPastA = a.date < dateString ? 1 : 0;
      const isPastB = b.date < dateString ? 1 : 0;
      if (isPastA !== isPastB) return isPastA - isPastB;

      const isTodayA = a.date === dateString ? 1 : 0;
      const isTodayB = b.date === dateString ? 1 : 0;
      if (isTodayA !== isTodayB) return isTodayB - isTodayA;

      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;

      if (isPastA === 1) {
        return b.date.localeCompare(a.date);
      }
      return a.date.localeCompare(b.date);
    });
  }, [safeActivities, dateString]);

  const hasTodayActivity = sortedActivities.some((a) => a.date === dateString);

  // Single-elevation Upcoming Exams section for Today tab
  const sortedExams = useMemo(() => {
    const safeExams = exams || [];
    const upcoming = safeExams
      .filter((e) => e.date >= dateString)
      .sort((a, b) => a.date.localeCompare(b.date));
    const past = safeExams
      .filter((e) => e.date < dateString)
      .sort((a, b) => b.date.localeCompare(a.date));
    return [...upcoming, ...past];
  }, [exams, dateString]);

  const renderUpcomingExamsSection = () => (
    <section id="upcoming-exams-box" className="space-y-3.5 pt-2">
      <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
        <div>
          <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
            Upcoming Examinations
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {sortedExams.length} scheduled · Official Term Exam Schedule
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('exams')}
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer shrink-0 hover:underline"
        >
          All Exams →
        </button>
      </div>

      {sortedExams.length === 0 ? (
        <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-4">
          No examinations currently scheduled.
        </div>
      ) : (
        <div className="space-y-2.5">
          {sortedExams.slice(0, 3).map((exam) => {
            const isUpcoming = exam.date >= dateString;
            return (
              <div
                key={exam.id}
                className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-2 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
                      {exam.date} · {exam.startTime} – {exam.endTime}
                    </div>
                    <h4 className="text-sm font-bold text-neutral-950 dark:text-white font-display mt-0.5">
                      {exam.subject}
                    </h4>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {exam.examName}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                      isUpcoming
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                    }`}
                  >
                    {exam.date === dateString ? 'Today' : isUpcoming ? 'Upcoming' : 'Completed'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">{exam.location}</span>
                  </div>
                  <AddToCalendarButton
                    event={buildExamCalendarEvent(exam)}
                    label="Calendar"
                    compact
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );

  // Single-elevation Club Events section (no nested card-within-card wrapper)
  const renderClubEventsSection = (customTitle?: string) => {
    const title =
      customTitle ||
      (hasTodayActivity
        ? 'Clubs & Committees Today'
        : 'Clubs & Committees Events');

    const visibleActivities = showAllActivities
      ? sortedActivities
      : sortedActivities.slice(0, 4);

    return (
      <section id="clubs-events-box" className="space-y-3.5 pt-2">
        <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
          <div>
            <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
              {title}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {sortedActivities.length} scheduled · Competitions, workshops &amp; talks
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('exams')}
            className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer shrink-0 hover:underline"
          >
            All Events →
          </button>
        </div>

        {sortedActivities.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-4">
            <p className="font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
              No committee events currently scheduled
            </p>
            <p className="text-[11px] text-neutral-500">
              New flagship events, guest lectures, and competitions will appear here once announced.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleActivities.map((act) => (
              <ActivityCard key={act.id} activity={act} />
            ))}

            {sortedActivities.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllActivities(!showAllActivities)}
                className="w-full py-2 text-center text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer underline underline-offset-2"
              >
                {showAllActivities
                  ? 'Show fewer events'
                  : `View all ${sortedActivities.length} events`}
              </button>
            )}
          </div>
        )}
      </section>
    );
  };

  // Immediate next or ongoing lecture for the student
  const nextLecture =
    remainingClasses.length > 0
      ? remainingClasses[0]
      : todayClasses.length > 0
      ? todayClasses[0]
      : null;

  const nextLectureStatus = nextLecture
    ? getClassStatus(nextLecture.startTime, nextLecture.endTime, timeString)
    : null;

  const nextLectureMinutesAway =
    nextLecture && nextLectureStatus === 'upcoming'
      ? getMinutesUntilClass(nextLecture.startTime, timeString)
      : -1;

  const getHeroSubtext = () => {
    if (activePeriod === 'morning') {
      const count = todayClasses.length;
      return count === 0
        ? 'No lectures scheduled today. Great morning to catch up on case pre-reads.'
        : `${count} ${count === 1 ? 'lecture' : 'lectures'} scheduled today for Division ${division}.`;
    } else if (activePeriod === 'noon') {
      const remainingCount = remainingClasses.length;
      return remainingCount === 0
        ? 'All scheduled classes for today are complete. Lunch is served in the dining hall.'
        : `${remainingCount} remaining ${remainingCount === 1 ? 'lecture' : 'lectures'} today for Division ${division}.`;
    } else if (activePeriod === 'transition_1') {
      return 'Afternoon break. Evening snacks & tea open at 5:30 PM in the dining hall.';
    } else if (activePeriod === 'evening') {
      const tomCount = tomorrowClasses.length;
      return `Evening prep window · ${tomCount} ${tomCount === 1 ? 'lecture' : 'lectures'} lined up for tomorrow (${nextDayOfWeek}).`;
    } else if (activePeriod === 'transition_2') {
      return 'Pre-dinner window · Dining hall opens at 8:00 PM.';
    } else {
      const tomCount = tomorrowClasses.length;
      return tomCount === 0
        ? `No classes scheduled tomorrow (${nextDayOfWeek}). Rest well and recharge.`
        : `Tomorrow (${nextDayOfWeek}) has ${tomCount} ${tomCount === 1 ? 'lecture' : 'lectures'} for Division ${division}.`;
    }
  };

  const pendingTasksCount = tasks.filter((t) => t.status !== 'Completed').length;

  // Compute live free classrooms right now across Div A-E timetable
  const liveFreeRooms = useMemo(() => {
    return computeClassroomAvailability(timetable, dayOfWeek, timeString).filter((r) => r.isFree);
  }, [timetable, dayOfWeek, timeString]);

  // Overall Attendance Health Summary across subjects
  const overallAttendanceStats = useMemo(() => {
    const records = attendanceRecords || [];
    const totalAttended = records.reduce((acc, r) => acc + r.attendedClasses, 0);
    const totalConducted = records.reduce((acc, r) => acc + r.totalClasses, 0);
    const percentage =
      totalConducted > 0 ? Math.round((totalAttended / totalConducted) * 100) : 100;
    const subjectsBelow80 = records.filter(
      (r) => r.totalClasses > 0 && (r.attendedClasses / r.totalClasses) * 100 < 80
    ).length;
    return {
      percentage,
      totalAttended,
      totalConducted,
      subjectsBelow80,
      isSafe: percentage >= 80 && subjectsBelow80 === 0
    };
  }, [attendanceRecords]);

  // Hero Spotlight 1-Tap Attendance state synced with ClassCard daily storage
  const [heroLoggedStatus, setHeroLoggedStatus] = useState<'attended' | 'missed' | null>(() =>
    nextLecture ? getSessionLogForToday(nextLecture.id) : null
  );

  useEffect(() => {
    if (nextLecture) {
      setHeroLoggedStatus(getSessionLogForToday(nextLecture.id));
    } else {
      setHeroLoggedStatus(null);
    }
  }, [nextLecture?.id, attendanceRecords]);

  const handleHeroMarkAttendance = (choice: 'attended' | 'missed') => {
    if (!nextLecture || !onLogAttendance) return;
    onLogAttendance(nextLecture.subject, choice);
    saveSessionLogForToday(nextLecture.id, choice);
    setHeroLoggedStatus(choice);
  };

  const handleHeroUndoAttendance = () => {
    if (!nextLecture || !heroLoggedStatus) return;
    if (onUndoAttendance) {
      onUndoAttendance(nextLecture.subject, heroLoggedStatus);
    }
    saveSessionLogForToday(nextLecture.id, null);
    setHeroLoggedStatus(null);
  };

  // Compute progress percentage of ongoing lecture or countdown proximity for upcoming lecture
  const nextLectureProgressPct = useMemo(() => {
    if (!nextLecture) return 0;
    const toMins = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    const startMins = toMins(nextLecture.startTime);
    const endMins = toMins(nextLecture.endTime);
    const currMins = toMins(timeString);
    if (nextLectureStatus === 'ongoing' && endMins > startMins) {
      return Math.min(100, Math.max(8, Math.round(((currMins - startMins) / (endMins - startMins)) * 100)));
    }
    if (nextLectureStatus === 'completed') return 100;
    if (nextLectureMinutesAway > 0 && nextLectureMinutesAway <= 60) {
      return Math.min(95, Math.max(12, Math.round(((60 - nextLectureMinutesAway) / 60) * 100)));
    }
    return 0;
  }, [nextLecture, nextLectureStatus, timeString, nextLectureMinutesAway]);

  const nextLectureRecord = nextLecture ? getRecordForSubject(nextLecture.subject) : undefined;
  const nextLectureSubjPct =
    nextLectureRecord && nextLectureRecord.totalClasses > 0
      ? Math.round((nextLectureRecord.attendedClasses / nextLectureRecord.totalClasses) * 100)
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 sm:space-y-10 pb-16"
    >
      {/* 1. ASYMMETRIC BENTO HERO COMMAND HUB (7-Col Primary Lecture Anchor + 5-Col 2x2 Status Grid) */}
      <section aria-label="Academic Command Hub" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* LEFT 7 COLUMNS: Contextual Greeting + Dominant "Happening Now / Next Lecture" Spotlight */}
        <div className="lg:col-span-7 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-2xs flex flex-col justify-between gap-5">
          {/* Top Header Row: Institutional Kicker, Greeting & Study Drive */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">
                <span>{formattedDisplayDate}</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-rose-700 dark:text-rose-400">
                  Division {division}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                  {groupName}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-white font-display">
                {greeting}
              </h1>

              <p className="mt-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                {getHeroSubtext()}
              </p>
            </div>

            <a
              href={studyMaterialDriveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-900 dark:text-neutral-100 border border-neutral-200/60 dark:border-neutral-700/60 transition-colors cursor-pointer shrink-0"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0" />
              <span>Study Drive ↗</span>
            </a>
          </div>

          {/* Primary Spotlight: Happening Now / Up Next Lecture with 1-Tap Attendance */}
          {nextLecture ? (
            <div
              className={`rounded-2xl p-4 sm:p-5 border transition-colors ${
                nextLectureStatus === 'ongoing'
                  ? 'bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 border-neutral-900 dark:border-neutral-200 shadow-sm'
                  : 'bg-[#F8F8F7] dark:bg-neutral-800/60 text-neutral-900 dark:text-neutral-100 border-neutral-200/90 dark:border-neutral-700/80'
              }`}
            >
              {/* Status & Time Kicker */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                  <span
                    className={`inline-flex items-center gap-1.5 font-sans font-bold uppercase tracking-wider text-[11px] ${
                      nextLectureStatus === 'ongoing'
                        ? 'text-emerald-400 dark:text-emerald-600'
                        : nextLectureStatus === 'completed'
                        ? 'text-neutral-500'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {nextLectureStatus === 'ongoing' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dark:bg-emerald-600 animate-ping" />
                    )}
                    <span>
                      {nextLectureStatus === 'ongoing'
                        ? 'Live Lecture Now'
                        : nextLectureStatus === 'completed'
                        ? 'Last Lecture Today'
                        : 'Up Next Lecture'}
                    </span>
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span className="font-semibold">
                    {nextLecture.startTime} – {nextLecture.endTime}
                  </span>
                </div>

                {nextLectureMinutesAway > 0 && nextLectureMinutesAway <= 120 ? (
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] font-bold text-amber-600 dark:text-amber-400">
                    <Bell className="w-3 h-3" />
                    <span>Starts in {nextLectureMinutesAway}m</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('timetable', 'day')}
                    className={`text-xs font-semibold hover:underline cursor-pointer ${
                      nextLectureStatus === 'ongoing'
                        ? 'text-neutral-300 dark:text-neutral-700'
                        : 'text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    Full Schedule →
                  </button>
                )}
              </div>

              {/* Lecture Subject Title & Metadata */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight font-display leading-snug truncate">
                    {nextLecture.fullSubjectName || nextLecture.subject}
                  </h2>
                  <div
                    className={`flex flex-wrap items-center gap-2 text-xs mt-1 ${
                      nextLectureStatus === 'ongoing'
                        ? 'text-neutral-300 dark:text-neutral-700'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span
                        className={
                          nextLectureStatus === 'ongoing'
                            ? 'text-white dark:text-neutral-950'
                            : 'text-neutral-900 dark:text-neutral-100'
                        }
                      >
                        {nextLecture.classroom}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{nextLecture.faculty}</span>
                    {nextLectureSubjPct !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[11px]">
                          Subj Att:{' '}
                          <strong
                            className={
                              nextLectureSubjPct >= 80
                                ? nextLectureStatus === 'ongoing'
                                  ? 'text-emerald-400 dark:text-emerald-600'
                                  : 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-500'
                            }
                          >
                            {nextLectureSubjPct}%
                          </strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* 1-Tap Hero Attendance Action */}
                {onLogAttendance && !nextLecture.isPlacementActivity && (
                  <div className="flex items-center gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-200/60 dark:border-neutral-700/60">
                    {heroLoggedStatus ? (
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            heroLoggedStatus === 'attended'
                              ? nextLectureStatus === 'ongoing'
                                ? 'text-emerald-400 dark:text-emerald-600'
                                : 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-500'
                          }`}
                        >
                          {heroLoggedStatus === 'attended' ? (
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
                            onClick={handleHeroUndoAttendance}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium underline underline-offset-2 opacity-80 hover:opacity-100 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Undo</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleHeroMarkAttendance('attended')}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer active:scale-95"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Attended</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHeroMarkAttendance('missed')}
                          className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                            nextLectureStatus === 'ongoing'
                              ? 'border-neutral-700 dark:border-neutral-300 text-neutral-300 dark:text-neutral-700 hover:text-rose-400'
                              : 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Missed</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Visual Progress / Proximity Bar */}
              {nextLectureProgressPct > 0 && (
                <div className="mt-3.5 pt-2.5 border-t border-neutral-200/50 dark:border-neutral-700/50">
                  <div className="w-full h-1 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        nextLectureStatus === 'ongoing' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${nextLectureProgressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl p-4 sm:p-5 bg-[#F8F8F7] dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-neutral-950 dark:text-white font-display">
                    No lectures scheduled for Division {division} today
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Use Empty Rooms or Cross-Div Matcher to plan group case work.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('timetable', 'week')}
                className="text-xs font-bold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer self-start sm:self-center shrink-0"
              >
                Weekly Matrix →
              </button>
            </div>
          )}
        </div>

        {/* RIGHT 5 COLUMNS: Compact 2x2 Quick-Status Bento Grid */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
          {/* BENTO TILE 1: Attendance Health (with 80% NMIMS Mandatory Threshold) */}
          <button
            type="button"
            onClick={() => onNavigateTab('attendance')}
            className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 rounded-2xl p-4 text-left flex flex-col justify-between transition-all cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                Attendance Health
              </span>
              <Target
                className={`w-4 h-4 shrink-0 ${
                  overallAttendanceStats.isSafe
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              />
            </div>

            <div className="my-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-neutral-950 dark:text-white">
                  {overallAttendanceStats.percentage}%
                </span>
                <span
                  className={`text-[10px] font-mono font-bold uppercase ${
                    overallAttendanceStats.isSafe
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {overallAttendanceStats.isSafe ? 'Safe ≥80%' : 'Alert <80%'}
                </span>
              </div>

              {/* 4px Progress Bar with 80% Mandatory Threshold Marker */}
              <div className="relative h-1.5 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden mt-2">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    overallAttendanceStats.isSafe ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, overallAttendanceStats.percentage))}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-neutral-950/50 dark:bg-white/60"
                  title="80% NMIMS Mandatory Minimum"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
              <span>
                {overallAttendanceStats.totalAttended}/{overallAttendanceStats.totalConducted} classes
              </span>
              <span className="font-sans font-semibold text-neutral-700 dark:text-neutral-300 group-hover:underline">
                Tracker →
              </span>
            </div>
          </button>

          {/* BENTO TILE 2: Tasks & Pre-reads Due */}
          <button
            type="button"
            onClick={() => onNavigateTab('tasks')}
            className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 rounded-2xl p-4 text-left flex flex-col justify-between transition-all cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                Tasks &amp; Pre-reads
              </span>
              <CheckCircle2 className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
            </div>

            <div className="my-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-neutral-950 dark:text-white">
                  {pendingTasksCount}
                </span>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  pending
                </span>
              </div>

              <div className="h-1.5 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-rose-700 dark:bg-rose-400 rounded-full transition-all duration-300"
                  style={{ width: `${taskProgress.percentage}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
              <span>
                {taskProgress.completed}/{taskProgress.total} done ({taskProgress.percentage}%)
              </span>
              <span className="font-sans font-semibold text-neutral-700 dark:text-neutral-300 group-hover:underline">
                Tasks →
              </span>
            </div>
          </button>

          {/* BENTO TILE 3: Empty Rooms Right Now (Deep-linked to TimetableView 'rooms') */}
          <button
            type="button"
            onClick={() => onNavigateTab('timetable', 'rooms')}
            className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 hover:border-emerald-500/50 rounded-2xl p-4 text-left flex flex-col justify-between transition-all cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                Empty Rooms Now
              </span>
              <DoorOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </div>

            <div className="my-1.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {liveFreeRooms.length}
                </span>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  vacant now
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                {liveFreeRooms.slice(0, 3).map((room) => (
                  <span
                    key={room.roomName}
                    className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold"
                  >
                    {room.shortCode}
                  </span>
                ))}
                {liveFreeRooms.length > 3 && (
                  <span className="text-[10px] font-mono text-neutral-400">
                    +{liveFreeRooms.length - 3}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold pt-1">
              <span>Room Finder</span>
              <span className="group-hover:translate-x-0.5 transition-transform">→</span>
            </div>
          </button>

          {/* BENTO TILE 4: Cross-Div Free-Slot Matcher & Next Exam Countdown */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
            {nextExam ? (
              <>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 truncate">
                    Next Exam ({nextExam.daysAway === 0 ? 'Today' : nextExam.daysAway === 1 ? 'Tomorrow' : `${nextExam.daysAway}d`})
                  </span>
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                </div>

                <div className="my-1.5 min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-neutral-950 dark:text-white font-display truncate">
                    {nextExam.subject}
                  </div>
                  <div className="text-[10px] font-mono tabular-nums text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {nextExam.date} · {nextExam.startTime}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('group', 'matcher')}
                    className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer truncate"
                    title="Open Cross-Division Free-Slot Matcher"
                  >
                    Slot Matcher →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('exams')}
                    className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white cursor-pointer shrink-0"
                  >
                    Exams →
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateTab('group', 'matcher')}
                className="h-full text-left flex flex-col justify-between cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                    Team Collaboration
                  </span>
                  <Users className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
                </div>
                <div className="my-1.5">
                  <div className="text-sm font-bold text-neutral-950 dark:text-white font-display">
                    Cross-Div Slot Matcher
                  </div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-2">
                    Find common free hours across Div A–E
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 group-hover:underline">
                  Match Free Slots →
                </div>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. DYNAMIC TIME-BASED WORKSPACE (Flattened Single-Elevation Sections) */}

      {/* MORNING (6:00 AM – 11:59 AM) */}
      {activePeriod === 'morning' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 font-display">
                    Today's Lecture Schedule · Division {division}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  Weekly View →
                </button>
              </div>

              {todayClasses.length === 0 ? (
                <div className="py-10 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 flex flex-col items-center justify-center">
                  <Coffee className="w-7 h-7 text-emerald-500 mb-2.5 opacity-80" />
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100 mb-0.5">
                    Zero Classes Today
                  </span>
                  <span>A great day to catch up on pre-reads or relax.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayClasses.map((cls) => {
                    const status = getClassStatus(cls.startTime, cls.endTime, timeString);
                    return (
                      <ClassCard
                        key={cls.id}
                        session={cls}
                        status={status}
                        currentTimeString={timeString}
                        attendanceRecord={getRecordForSubject(cls.subject)}
                        onLogAttendance={onLogAttendance}
                        onUndoAttendance={onUndoAttendance}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            {todayDeadlines.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                  <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                    Due Today
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">
                    {todayDeadlines.length} pending
                  </span>
                </div>
                <div className="space-y-2.5">
                  {todayDeadlines.map((dl) => (
                    <DeadlineCard key={dl.id} deadline={dl} isToday={true} />
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-3.5">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                  Pre-reads &amp; Academic Tasks
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  Manage →
                </button>
              </div>

              {todayTasks.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center justify-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500 space-y-2.5">
                  <Sparkles className="w-5 h-5 text-amber-500 opacity-80" />
                  <div>
                    <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                      You're all caught up for today
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      Log a new case pre-read or find a quiet room for group prep.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigateTab('tasks')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 font-semibold text-xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Task or Pre-read</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('timetable', 'rooms')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold text-xs transition-colors cursor-pointer"
                    >
                      <DoorOpen className="w-3.5 h-3.5" />
                      <span>Empty Rooms</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {todayTasks.slice(0, 3).map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggleStatus={onToggleTaskStatus}
                    />
                  ))}
                </div>
              )}
            </section>

            {renderUpcomingExamsSection()}

            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* NOON (12:00 PM – 2:30 PM) */}
      {activePeriod === 'noon' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 font-display">
                    Remaining Classes Today
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                  {remainingClasses.length} remaining
                </span>
              </div>

              {remainingClasses.length === 0 ? (
                <div className="py-10 text-center bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4">
                  <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 font-display">
                    No classes remaining for today
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    All scheduled lecture sessions for {dayOfWeek} are complete.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {remainingClasses.map((cls) => {
                    const status = getClassStatus(cls.startTime, cls.endTime, timeString);
                    return (
                      <ClassCard
                        key={cls.id}
                        session={cls}
                        status={status}
                        currentTimeString={timeString}
                        attendanceRecord={getRecordForSubject(cls.subject)}
                        onLogAttendance={onLogAttendance}
                        onUndoAttendance={onUndoAttendance}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="space-y-3.5">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                  Academic Tasks
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  View all →
                </button>
              </div>

              {todayTasks.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center justify-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500 space-y-2.5">
                  <Sparkles className="w-5 h-5 text-amber-500 opacity-80" />
                  <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                    All tasks completed for today
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('tasks')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Task or Pre-read</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {todayTasks.slice(0, 3).map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggleStatus={onToggleTaskStatus}
                    />
                  ))}
                </div>
              )}
            </section>

            {todayDeadlines.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                  <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                    Deadlines Today
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {todayDeadlines.map((dl) => (
                    <DeadlineCard key={dl.id} deadline={dl} isToday={true} />
                  ))}
                </div>
              </section>
            )}

            {renderUpcomingExamsSection()}

            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* TRANSITION 1 (2:30 PM – 3:00 PM) */}
      {activePeriod === 'transition_1' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <div className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between">
              <div>
                <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1 font-display">
                  Tomorrow's Schedule ({nextDayOfWeek})
                </h4>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Division {division} has {tomorrowClasses.length} lectures tomorrow. Take a break and review your case studies early.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('timetable')}
                className="mt-4 text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 cursor-pointer self-start"
              >
                <span>Preview Tomorrow's Classes</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {renderUpcomingExamsSection()}
            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* EVENING (3:00 PM – 6:30 PM) */}
      {activePeriod === 'evening' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 font-display">
                    Academic Preparation for Tomorrow ({nextDayOfWeek})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  Task List →
                </button>
              </div>

              {tomorrowTasks.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center justify-center text-xs text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl space-y-2.5">
                  <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                    No pre-reads or tasks specifically due tomorrow
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('tasks')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Pre-read for {nextDayOfWeek}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tomorrowTasks.map((t) => (
                    <TaskCard key={t.id} task={t} onToggleStatus={onToggleTaskStatus} />
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            {renderUpcomingExamsSection()}

            {renderClubEventsSection('Evening Club & Committee Events')}

            <section className="space-y-3.5">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                  Tomorrow's Sessions ({nextDayOfWeek})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  View →
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {tomorrowClasses.slice(0, 3).map((cls) => (
                  <div
                    key={cls.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between"
                  >
                    <span className="font-bold text-neutral-800 dark:text-neutral-200 truncate">
                      {cls.fullSubjectName || cls.subject}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400 shrink-0 ml-2">
                      {cls.startTime}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TRANSITION 2 (6:30 PM – 7:00 PM) */}
      {activePeriod === 'transition_2' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <div className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between">
              <div>
                <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1 font-display">
                  Tomorrow's Overview ({nextDayOfWeek})
                </h4>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Division {division} has {tomorrowClasses.length} lectures scheduled starting tomorrow morning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('timetable')}
                className="mt-4 text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 cursor-pointer self-start"
              >
                <span>Open Timetable</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {renderUpcomingExamsSection()}
            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* NIGHT (7:00 PM ONWARDS) */}
      {activePeriod === 'night' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 font-display">
                    Tomorrow's Lectures · {nextDayOfWeek} (Division {division})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  Weekly View →
                </button>
              </div>

              {tomorrowClasses.length === 0 ? (
                <div className="py-10 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 flex flex-col items-center justify-center">
                  No classes scheduled tomorrow ({nextDayOfWeek}). Enjoy your break.
                </div>
              ) : (
                <div className="space-y-3">
                  {tomorrowClasses.map((cls) => (
                    <ClassCard
                      key={cls.id}
                      session={cls}
                      status="upcoming"
                      attendanceRecord={getRecordForSubject(cls.subject)}
                      onLogAttendance={onLogAttendance}
                      onUndoAttendance={onUndoAttendance}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="space-y-3.5">
              <div className="flex items-baseline justify-between border-b border-neutral-200/70 dark:border-neutral-800 pb-2.5">
                <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                  Pre-reads for Tomorrow
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer hover:underline"
                >
                  Manage →
                </button>
              </div>

              {tomorrowTasks.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center justify-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500 space-y-2.5">
                  <Sparkles className="w-5 h-5 text-amber-500 opacity-80" />
                  <span>No specific tasks due tomorrow. Rest well.</span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('tasks')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Task for Tomorrow</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tomorrowTasks.map((t) => (
                    <TaskCard key={t.id} task={t} onToggleStatus={onToggleTaskStatus} />
                  ))}
                </div>
              )}
            </section>

            {renderUpcomingExamsSection()}

            {renderClubEventsSection()}

            <section className="space-y-3">
              <div className="border-b border-neutral-200/70 dark:border-neutral-800 pb-2">
                <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50 font-display">
                  Quick Access Portals
                </h3>
              </div>
              <div className="space-y-2">
                {portals.slice(0, 3).map((portal) => (
                  <a
                    key={portal.id}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 flex items-center justify-between text-xs text-neutral-800 dark:text-neutral-200 transition-colors"
                  >
                    <span className="font-semibold truncate">{portal.name}</span>
                    <span className="text-neutral-400">↗</span>
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 3. DEDICATED SIP & PLACEMENTS SECTION */}
      <div id="sip-placements-section" className="pt-2 scroll-mt-24">
        <SipPlacementsSection
          placements={placements}
          currentDateString={dateString}
          onNavigateTab={onNavigateTab}
          onOpenPlaceCom={onOpenPlaceCom}
        />
      </div>

      {/* 4. 24x7 CAMPUS SOS & EMERGENCY DIRECT DIAL BAR */}
      <section className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-rose-200/60 dark:border-rose-900/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Siren className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-950 dark:text-rose-100 font-display">
                24x7 Campus SOS &amp; Emergency Direct Dial
              </h3>
              <p className="text-[11px] sm:text-xs text-rose-700/80 dark:text-rose-300/80">
                Tap any number below to place an immediate direct phone call
              </p>
            </div>
          </div>

          {onOpenSos && (
            <button
              type="button"
              onClick={onOpenSos}
              className="w-full sm:w-auto min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer transition-colors shrink-0 active:scale-97"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>All Emergency &amp; Warden Numbers</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
          <a
            href="tel:8790656478"
            className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-1.5 transition-colors active:scale-98"
          >
            <div className="min-w-0">
              <div className="font-bold text-neutral-900 dark:text-white truncate text-[11px] sm:text-xs">
                Campus Ambulance
              </div>
              <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5 text-[11px] sm:text-xs">
                87906 56478
              </div>
            </div>
            <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 shrink-0" />
          </a>

          <a
            href="tel:9963756049"
            className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-1.5 transition-colors active:scale-98"
          >
            <div className="min-w-0">
              <div className="font-bold text-neutral-900 dark:text-white truncate text-[11px] sm:text-xs">
                Health Center
              </div>
              <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5 text-[11px] sm:text-xs">
                99637 56049
              </div>
            </div>
            <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 shrink-0" />
          </a>

          <a
            href="tel:7347546314"
            className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-1.5 transition-colors active:scale-98"
          >
            <div className="min-w-0">
              <div className="font-bold text-neutral-900 dark:text-white truncate text-[11px] sm:text-xs">
                Security Gate 1
              </div>
              <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5 text-[11px] sm:text-xs">
                73475 46314
              </div>
            </div>
            <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 shrink-0" />
          </a>

          <a
            href="tel:7980692214"
            className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-1.5 transition-colors active:scale-98"
          >
            <div className="min-w-0">
              <div className="font-bold text-neutral-900 dark:text-white truncate text-[11px] sm:text-xs">
                Admin Officer
              </div>
              <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5 text-[11px] sm:text-xs">
                79806 92214
              </div>
            </div>
            <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 shrink-0" />
          </a>
        </div>
      </section>

      {/* 6. STUDY MATERIAL & CASE DRIVE */}
      <StudyMaterialCard driveUrl={studyMaterialDriveUrl} />
    </motion.div>
  );
};
