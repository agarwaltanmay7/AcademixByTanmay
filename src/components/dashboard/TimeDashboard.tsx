import React, { useMemo, useState } from 'react';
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
  Utensils,
  Users,
  Compass,
  Zap,
  Info,
  Briefcase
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
  AttendanceRecord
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
  getTodayActivities,
  getNextExam,
  getClassStatus,
  calculateTaskProgress
} from '../../utils/timeUtils';
import { MealCard } from '../cards/MealCard';
import { ClassCard } from '../cards/ClassCard';
import { TaskCard } from '../cards/TaskCard';
import { DeadlineCard } from '../cards/DeadlineCard';
import { ActivityCard } from '../cards/ActivityCard';
import { StudyMaterialCard } from '../cards/StudyMaterialCard';
import { TabId } from '../common/NavigationTabs';
import { PlacementCompany } from '../../types';
import { SipPlacementsSection } from './SipPlacementsSection';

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
  onNavigateTab: (tab: TabId) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onOpenPlaceCom?: () => void;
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
  onNavigateTab,
  onToggleTaskStatus,
  onOpenPlaceCom
}) => {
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

  // Robust Club Activities sorting (Today & upcoming first, featured, then past)
  const safeActivities = activities || [];
  const [showAllActivities, setShowAllActivities] = useState(false);

  const sortedActivities = useMemo(() => {
    return [...safeActivities].sort((a, b) => {
      // 1. Active & upcoming events first (>= today), past events last
      const isPastA = a.date < dateString ? 1 : 0;
      const isPastB = b.date < dateString ? 1 : 0;
      if (isPastA !== isPastB) return isPastA - isPastB;

      // 2. Today's events next
      const isTodayA = a.date === dateString ? 1 : 0;
      const isTodayB = b.date === dateString ? 1 : 0;
      if (isTodayA !== isTodayB) return isTodayB - isTodayA;

      // 3. Featured / Important events next
      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;

      // 4. By date ascending for upcoming events; descending for past events
      if (isPastA === 1) {
        return b.date.localeCompare(a.date);
      }
      return a.date.localeCompare(b.date);
    });
  }, [safeActivities, dateString]);

  const hasTodayActivity = sortedActivities.some((a) => a.date === dateString);

  const renderClubEventsSection = (customTitle?: string) => {
    const title =
      customTitle ||
      (hasTodayActivity
        ? 'Clubs & Committees Today'
        : 'Clubs & Committees Events');

    const visibleActivities = showAllActivities ? sortedActivities : sortedActivities.slice(0, 4);

    return (
      <div
        id="clubs-events-box"
        className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-5 sm:p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none transition-all duration-300"
      >
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50 leading-tight">
                {title}
              </h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Competitions, workshops & guest talks
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 shrink-0">
              {sortedActivities.length} {sortedActivities.length === 1 ? 'event' : 'events'}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('exams')}
              className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer shrink-0 hover:underline"
            >
              All Events →
            </button>
          </div>
        </div>

        {sortedActivities.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 p-4">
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
                className="w-full py-2 text-center text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white bg-neutral-100/80 dark:bg-neutral-800/60 hover:bg-neutral-200/80 dark:hover:bg-neutral-700/60 rounded-xl transition-colors cursor-pointer"
              >
                {showAllActivities
                  ? 'Show fewer events ▴'
                  : `Show all ${sortedActivities.length} events ▾`}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderSipPlacementsSection = () => {
    return (
      <SipPlacementsSection
        placements={placements}
        currentDateString={dateString}
        onNavigateTab={onNavigateTab}
        onOpenPlaceCom={onOpenPlaceCom}
      />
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

  // Student greeting period icon
  const getPeriodIcon = () => {
    switch (activePeriod) {
      case 'morning':
        return '☀️';
      case 'noon':
      case 'transition_1':
        return '🌤️';
      case 'evening':
        return '🌅';
      case 'transition_2':
      case 'night':
      default:
        return '🌙';
    }
  };

  const getHeroSubtext = () => {
    if (activePeriod === 'morning') {
      const count = todayClasses.length;
      return count === 0
        ? "No classes scheduled for today. Great morning to catch up on pre-reads or chill at the cafeteria!"
        : `You have ${count} ${count === 1 ? 'lecture' : 'lectures'} today in Division ${division}. Grab breakfast before your first class!`;
    } else if (activePeriod === 'noon') {
      const remainingCount = remainingClasses.length;
      return remainingCount === 0
        ? "All scheduled classes for today are complete! Head over to the mess for hot lunch."
        : `You have ${remainingCount} remaining ${remainingCount === 1 ? 'class' : 'classes'} today. Keep going!`;
    } else if (activePeriod === 'transition_1') {
      return "Afternoon transition period. Evening snacks & hot tea will be served in the mess at 5:30 PM.";
    } else if (activePeriod === 'evening') {
      const tomCount = tomorrowClasses.length;
      return `Evening prep window. You have ${tomCount} ${tomCount === 1 ? 'class' : 'classes'} lined up for tomorrow (${nextDayOfWeek}). Review cases early!`;
    } else if (activePeriod === 'transition_2') {
      return "Pre-dinner transition. Dining hall opens at 8:00 PM with dinner spread.";
    } else {
      const tomCount = tomorrowClasses.length;
      return tomCount === 0
        ? `No classes scheduled for tomorrow (${nextDayOfWeek}). Rest well and recharge!`
        : `Tomorrow is ${nextDayOfWeek} with ${tomCount} ${tomCount === 1 ? 'class' : 'classes'} for Division ${division}. Get a good night's sleep!`;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 260,
        damping: 24,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, stiffness: 300, damping: 26, mass: 0.9 }
    }
  };

  const studentInitials = studentName
    ? studentName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'TA';

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 sm:space-y-8 pb-16"
    >
      {/* 1. STUDENT-FRIENDLY HERO COMMAND HUB */}
      <motion.section
        variants={itemVariants}
        className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-lg border border-white/50 dark:border-neutral-800/80 rounded-[2rem] p-4 sm:p-8 shadow-xl shadow-neutral-200/40 dark:shadow-none relative overflow-hidden"
      >
        {/* Subtle decorative campus ambient blur */}
        <div className={`absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 ${activePeriod === 'morning' ? 'bg-amber-400/10 dark:bg-amber-500/20' : activePeriod === 'noon' ? 'bg-sky-400/10 dark:bg-sky-500/20' : activePeriod === 'evening' ? 'bg-indigo-400/10 dark:bg-indigo-500/20' : activePeriod === 'night' ? 'bg-purple-500/10 dark:bg-purple-600/20' : 'bg-amber-400/5 dark:bg-amber-500/10'}`} />
        <div className={`absolute bottom-0 left-1/3 w-64 h-64 rounded-full blur-3xl pointer-events-none ${activePeriod === 'morning' ? 'bg-sky-400/10 dark:bg-sky-500/20' : activePeriod === 'noon' ? 'bg-emerald-400/10 dark:bg-emerald-500/20' : activePeriod === 'evening' ? 'bg-rose-400/10 dark:bg-rose-500/20' : activePeriod === 'night' ? 'bg-blue-600/10 dark:bg-blue-700/20' : 'bg-indigo-400/5 dark:bg-indigo-500/10'}`} />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-4 sm:gap-5">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            {/* Student friendly avatar */}
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center font-bold text-base sm:text-lg shadow-sm shrink-0">
              {studentInitials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 mb-1 font-medium">
                <span>{formattedDisplayDate}</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-neutral-800 dark:text-neutral-200">
                  Division {division}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-neutral-600 dark:text-neutral-400 truncate">{groupName}</span>
              </div>

              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tighter text-neutral-950 dark:text-white flex items-center gap-2">
                <span>{greeting}</span>
                <span className="text-xl sm:text-2xl">{getPeriodIcon()}</span>
              </h1>

              <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
                {getHeroSubtext()}
              </p>
            </div>
          </div>

          {/* Quick Academic Progress Widget */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center p-3 sm:p-4 bg-neutral-50 dark:bg-neutral-800/60 rounded-2xl border border-neutral-200/60 dark:border-neutral-700/60 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Academic Goal</span>
            </div>
            <div className="flex items-baseline gap-1.5 sm:mt-1">
              <span className="text-xl sm:text-2xl font-bold tabular-nums text-neutral-950 dark:text-white">
                {taskProgress.percentage}%
              </span>
              <span className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                ({taskProgress.completed}/{taskProgress.total} completed)
              </span>
            </div>
          </div>
        </div>

        {/* Next Lecture Banner — direct answer to "What's my next lecture?" */}
        {nextLecture && (
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-5 border-t border-neutral-100 dark:border-neutral-800/80">
            <div className="p-3 sm:p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/70 dark:border-neutral-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 flex flex-wrap items-center gap-1 sm:gap-1.5">
                    <span>
                      {nextLectureStatus === 'ongoing' ? 'Current Lecture' : 'Up Next'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                      {nextLecture.startTime} – {nextLecture.endTime}
                    </span>
                    {nextLectureStatus === 'ongoing' && (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded-full">
                        LIVE NOW
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-neutral-950 dark:text-white truncate">
                    {nextLecture.subject}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-neutral-200/60 dark:border-neutral-700/60">
                <span className="inline-flex items-center gap-1 text-neutral-700 dark:text-neutral-300 font-semibold bg-white dark:bg-neutral-900 px-2.5 py-1 rounded-xl border border-neutral-200 dark:border-neutral-700">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">{nextLecture.classroom}</span>
                </span>
                <button
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:underline cursor-pointer shrink-0"
                >
                  View Schedule →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Upcoming Examination Alert Banner */}
        {nextExam && (
          <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
            <div className="p-3 sm:p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <span>Upcoming Exam</span>
                    <span>·</span>
                    <span className="font-bold">
                      {nextExam.daysAway === 0
                        ? 'TODAY'
                        : nextExam.daysAway === 1
                        ? 'TOMORROW'
                        : `in ${nextExam.daysAway} days`}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-neutral-950 dark:text-white truncate">
                    {nextExam.subject}{' '}
                    <span className="font-normal text-neutral-600 dark:text-neutral-400">
                      ({nextExam.examName})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 shrink-0">
                <span className="font-mono bg-white/90 dark:bg-neutral-900/90 px-2.5 py-1 rounded-xl border border-amber-500/20 shadow-2xs">
                  {nextExam.date} · {nextExam.startTime}–{nextExam.endTime}
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-600 dark:text-neutral-400 bg-white/60 dark:bg-neutral-900/60 px-2.5 py-1 rounded-xl">
                  <MapPin className="w-3 h-3 text-rose-500" />
                  <span className="truncate max-w-[140px]">{nextExam.location}</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Student Survival Shortcuts Bar (Horizontal scroll on phone) */}
        <div className="mt-3 sm:mt-4 flex overflow-x-auto no-scrollbar items-center gap-2 pt-2 -mx-1 px-1">
          <a
            href={studyMaterialDriveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors shrink-0 cursor-pointer min-h-[36px]"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-neutral-500" />
            <span>Study Drive</span>
          </a>

          <button
            onClick={() => onNavigateTab('menu')}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors shrink-0 cursor-pointer min-h-[36px]"
          >
            <Utensils className="w-3.5 h-3.5 text-neutral-500" />
            <span>Mess Menu</span>
          </button>

          <button
            onClick={() => onNavigateTab('tasks')}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors shrink-0 cursor-pointer min-h-[36px]"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-neutral-500" />
            <span>Tasks ({tasks.filter((t) => t.status !== 'Completed').length} pending)</span>
          </button>

          <button
            onClick={() => onNavigateTab('group')}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors shrink-0 cursor-pointer min-h-[36px]"
          >
            <Users className="w-3.5 h-3.5 text-neutral-500" />
            <span>{groupName} Team</span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('sip-placements-section');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                el.classList.add('ring-2', 'ring-blue-500');
                setTimeout(() => el.classList.remove('ring-2', 'ring-blue-500'), 1500);
              } else {
                onNavigateTab('placements');
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-800 dark:text-blue-300 text-xs font-semibold border border-blue-500/20 transition-colors shrink-0 cursor-pointer min-h-[36px]"
          >
            <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>SIP & Placements ({placements.length})</span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('clubs-events-box');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.classList.add('ring-2', 'ring-amber-500');
                setTimeout(() => el.classList.remove('ring-2', 'ring-amber-500'), 1500);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-semibold border border-amber-500/20 transition-colors shrink-0 cursor-pointer min-h-[36px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Clubs & Events ({sortedActivities.length})</span>
          </button>
        </div>
      </motion.section>

      {/* 2. DYNAMIC TIME-BASED GRID */}

      {/* MORNING (6:00 AM – 11:59 AM) */}
      {activePeriod === 'morning' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="lg:col-span-2 space-y-6">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50">
                    Today's Lecture Schedule · Division {division}
                  </h3>
                </div>
                <button
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  Full Week →
                </button>
              </div>

              {todayClasses.length === 0 ? (
                <div className="py-12 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 flex flex-col items-center justify-center">
                  <Coffee className="w-8 h-8 text-emerald-500 mb-3 opacity-70" />
                  <span className="font-medium text-neutral-900 dark:text-neutral-100 mb-1">Zero Classes Today</span>
                  <span>A great day to catch up on pre-reads or relax!</span>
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
                        attendanceRecord={getRecordForSubject(cls.subject)}
                        onLogAttendance={onLogAttendance}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {todayDeadlines.length > 0 && (
              <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50 mb-3 flex items-center justify-between">
                  <span>Due Today</span>
                  <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                    {todayDeadlines.length} pending
                  </span>
                </h3>
                <div className="space-y-2.5">
                  {todayDeadlines.map((dl) => (
                    <DeadlineCard key={dl.id} deadline={dl} isToday={true} />
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50">
                  Pre-reads & Academic Tasks
                </h3>
                <button
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  Manage →
                </button>
              </div>

              {todayTasks.length === 0 ? (
                <div className="py-10 text-center flex flex-col items-center justify-center bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800">
                  <Sparkles className="w-6 h-6 text-amber-500 mb-2 opacity-80" />
                  You're all caught up for today!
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
            </div>

            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* NOON (12:00 PM – 2:30 PM) */}
      {activePeriod === 'noon' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="lg:col-span-2 space-y-6">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50">
                    Remaining Classes Today
                  </h3>
                </div>
                <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  {remainingClasses.length} remaining
                </span>
              </div>

              {remainingClasses.length === 0 ? (
                <div className="py-10 text-center bg-neutral-50 dark:bg-neutral-800/30 rounded-2xl p-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                    No classes remaining for today!
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    You have attended all scheduled lecture sessions for {dayOfWeek}. Time to relax or study.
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
                        attendanceRecord={getRecordForSubject(cls.subject)}
                        onLogAttendance={onLogAttendance}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50">
                  Academic Tasks
                </h3>
                <button
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  View all →
                </button>
              </div>

              <div className="space-y-2.5">
                {todayTasks.slice(0, 3).map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleStatus={onToggleTaskStatus}
                  />
                ))}
              </div>
            </div>

            {todayDeadlines.length > 0 && (
              <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50 mb-3">
                  Upcoming Deadlines Today
                </h3>
                <div className="space-y-2.5">
                  {todayDeadlines.map((dl) => (
                    <DeadlineCard key={dl.id} deadline={dl} isToday={true} />
                  ))}
                </div>
              </div>
            )}

            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* TRANSITION 1 (2:30 PM – 3:00 PM) */}
      {activePeriod === 'transition_1' && (
        <div className="space-y-6">
          <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 sm:p-8 shadow-lg shadow-neutral-200/40 dark:shadow-none">
            <h3 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 mb-1">
              Afternoon Transition
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
              Morning lectures have finished. High tea & evening snacks will open at 3:00 PM in the mess.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <MealCard
                title={currentMeal.title}
                mealType={currentMeal.mealType}
                items={currentMeal.items}
                nextMealNotice={currentMeal.nextMealNotice}
                onViewFullMenu={() => onNavigateTab('menu')}
              />

              <div className="bg-neutral-50 dark:bg-neutral-800/40 rounded-2xl p-6 border border-neutral-200/70 dark:border-neutral-700/60 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                    Tomorrow's Schedule ({nextDayOfWeek})
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Division {division} has {tomorrowClasses.length} lectures tomorrow. Take a break and review your case studies early.
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('timetable')}
                  className="mt-4 text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Preview Tomorrow's Classes</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* EVENING (3:00 PM – 6:30 PM) */}
      {activePeriod === 'evening' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="lg:col-span-2 space-y-6">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50">
                    Academic Preparation for Tomorrow ({nextDayOfWeek})
                  </h3>
                </div>
                <button
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  Task List →
                </button>
              </div>

              {tomorrowTasks.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800/30 rounded-2xl">
                  No pre-reads or tasks specifically due tomorrow. Great time to catch up on assignments!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tomorrowTasks.map((t) => (
                    <TaskCard key={t.id} task={t} onToggleStatus={onToggleTaskStatus} />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {renderClubEventsSection('Evening Club & Committee Events')}

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50">
                  Tomorrow's Sessions ({nextDayOfWeek})
                </h3>
                <button
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  View →
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {tomorrowClasses.slice(0, 3).map((cls) => (
                  <div
                    key={cls.id}
                    className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between"
                  >
                    <span className="font-bold text-neutral-800 dark:text-neutral-200 truncate">
                      {cls.subject}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400 shrink-0">
                      {cls.startTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRANSITION 2 (6:30 PM – 7:00 PM) */}
      {activePeriod === 'transition_2' && (
        <div className="space-y-6">
          <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 sm:p-8 shadow-lg shadow-neutral-200/40 dark:shadow-none">
            <h3 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 mb-1">
              Pre-Dinner Transition
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
              Dinner service opens in the hostel dining hall at 7:00 PM. Here is today's dinner menu.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <MealCard
                title={currentMeal.title}
                mealType={currentMeal.mealType}
                items={currentMeal.items}
                nextMealNotice={currentMeal.nextMealNotice}
                onViewFullMenu={() => onNavigateTab('menu')}
              />

              <div className="bg-neutral-50 dark:bg-neutral-800/40 rounded-2xl p-6 border border-neutral-200/70 dark:border-neutral-700/60 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                    Tomorrow's Overview ({nextDayOfWeek})
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Division {division} has {tomorrowClasses.length} lectures scheduled starting tomorrow morning.
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('timetable')}
                  className="mt-4 text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Timetable</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {renderClubEventsSection()}
          </div>
        </div>
      )}

      {/* NIGHT (7:00 PM ONWARDS) */}
      {activePeriod === 'night' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="lg:col-span-2 space-y-6">
            <MealCard
              title={currentMeal.title}
              mealType={currentMeal.mealType}
              items={currentMeal.items}
              nextMealNotice={currentMeal.nextMealNotice}
              onViewFullMenu={() => onNavigateTab('menu')}
            />

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-base font-bold text-neutral-950 dark:text-neutral-50">
                    Tomorrow's Lectures · {nextDayOfWeek} (Division {division})
                  </h3>
                </div>
                <button
                  onClick={() => onNavigateTab('timetable')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  Weekly View →
                </button>
              </div>

              {tomorrowClasses.length === 0 ? (
                <div className="py-12 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 flex flex-col items-center justify-center">
                  No classes scheduled tomorrow ({nextDayOfWeek}). Enjoy your break!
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
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50">
                  Pre-reads for Tomorrow
                </h3>
                <button
                  onClick={() => onNavigateTab('tasks')}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  Manage →
                </button>
              </div>

              {tomorrowTasks.length === 0 ? (
                <div className="py-10 text-center flex flex-col items-center justify-center bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800">
                  <Sparkles className="w-6 h-6 text-amber-500 mb-2 opacity-80" />
                  No specific tasks due tomorrow. Rest well!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tomorrowTasks.map((t) => (
                    <TaskCard key={t.id} task={t} onToggleStatus={onToggleTaskStatus} />
                  ))}
                </div>
              )}
            </div>

            {renderClubEventsSection()}

            <div className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-white/40 dark:border-neutral-800/60 rounded-[2rem] p-6 shadow-lg shadow-neutral-200/40 dark:shadow-none">
              <h3 className="text-sm font-bold text-neutral-950 dark:text-neutral-50 mb-3">
                Quick Access Portals
              </h3>
              <div className="space-y-2">
                {portals.slice(0, 3).map((portal) => (
                  <motion.a
                    key={portal.id}
                    whileTap={{ scale: 0.97 }}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-xs text-neutral-800 dark:text-neutral-200 transition-colors"
                  >
                    <span className="font-bold truncate">{portal.name}</span>
                    <span className="text-neutral-400">↗</span>
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. DEDICATED SIP & PLACEMENTS SECTION FOR FIRST YEAR DASHBOARD */}
      <div id="sip-placements-section" className="mt-8 sm:mt-10 scroll-mt-24">
        {renderSipPlacementsSection()}
      </div>

      {/* 4. PROMINENT STUDY MATERIAL & CASE DRIVE */}
      <StudyMaterialCard driveUrl={studyMaterialDriveUrl} />
    </motion.div>
  );
};
