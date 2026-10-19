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
  Compass,
  Bell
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
import { ClassCard } from '../cards/ClassCard';
import { TaskCard } from '../cards/TaskCard';
import { DeadlineCard } from '../cards/DeadlineCard';
import { ActivityCard } from '../cards/ActivityCard';
import { StudyMaterialCard } from '../cards/StudyMaterialCard';
import { TabId } from '../common/NavigationTabs';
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
  onUndoAttendance?: (subjectName: string, previousStatus: 'attended' | 'missed') => void;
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
  onUndoAttendance,
  onNavigateTab,
  onToggleTaskStatus,
  onOpenPlaceCom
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 sm:space-y-10 pb-16"
    >
      {/* 1. FOCUSED HERO COMMAND HUB (Single Dominant Anchor) */}
      <section className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-5 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            {/* Clean Unboxed Metadata Kicker */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">
              <span>{formattedDisplayDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                Division {division}
              </span>
              <span aria-hidden="true">·</span>
              <span>{groupName}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-white font-display">
              {greeting}
            </h1>

            <p className="mt-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              {getHeroSubtext()}
            </p>
          </div>

          {/* Unboxed Academic Telemetry & External Study Drive Action */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 lg:pt-0">
            <div>
              <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Task Completion
              </div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums text-neutral-950 dark:text-white">
                  {taskProgress.percentage}%
                </span>
                <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                  ({taskProgress.completed}/{taskProgress.total} · {pendingTasksCount} due)
                </span>
              </div>
            </div>

            <a
              href={studyMaterialDriveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-900 dark:text-neutral-100 transition-colors cursor-pointer"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-neutral-500" />
              <span>Study Material Drive ↗</span>
            </a>
          </div>
        </div>

        {/* DOMINANT FOCAL ANCHOR: Current / Up Next Lecture */}
        {nextLecture ? (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  nextLectureStatus === 'ongoing'
                    ? 'bg-emerald-500 text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                }`}
              >
                <Compass className="w-5 h-5" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                  <span className="font-sans font-semibold text-neutral-800 dark:text-neutral-200">
                    {nextLectureStatus === 'ongoing'
                      ? 'Happening Now'
                      : nextLectureStatus === 'completed'
                      ? 'Last Lecture Today'
                      : 'Next Lecture'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {nextLecture.startTime} – {nextLecture.endTime}
                  </span>
                  {nextLectureMinutesAway > 0 && nextLectureMinutesAway <= 120 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                        <Bell className="w-3 h-3" />
                        <span>Starts in {nextLectureMinutesAway}m</span>
                      </span>
                    </>
                  )}
                </div>

                <h2 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white font-display truncate mt-0.5">
                  {nextLecture.fullSubjectName || nextLecture.subject}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs shrink-0">
              <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-800 dark:text-neutral-200">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span>{nextLecture.classroom}</span>
              </span>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">
                {nextLecture.faculty}
              </span>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('timetable')}
                className="font-semibold text-neutral-950 dark:text-white hover:underline cursor-pointer"
              >
                Full Schedule →
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span>No lectures scheduled for Division {division} today.</span>
            <button
              type="button"
              onClick={() => onNavigateTab('timetable')}
              className="font-semibold text-neutral-900 dark:text-neutral-100 hover:underline cursor-pointer"
            >
              View Weekly Timetable →
            </button>
          </div>
        )}

        {/* Upcoming Examination Notice (Unboxed inline row) */}
        {nextExam && (
          <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Award className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                Upcoming Exam (
                {nextExam.daysAway === 0
                  ? 'Today'
                  : nextExam.daysAway === 1
                  ? 'Tomorrow'
                  : `in ${nextExam.daysAway} days`}
                ):
              </span>
              <span className="font-bold text-neutral-950 dark:text-white truncate">
                {nextExam.subject} ({nextExam.examName})
              </span>
            </div>
            <div className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400 shrink-0">
              {nextExam.date} · {nextExam.startTime}–{nextExam.endTime} · {nextExam.location}
            </div>
          </div>
        )}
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
                <div className="py-8 text-center flex flex-col items-center justify-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500">
                  <Sparkles className="w-5 h-5 text-amber-500 mb-2 opacity-80" />
                  <span>You're all caught up for today.</span>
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

              <div className="space-y-2.5">
                {todayTasks.slice(0, 3).map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleStatus={onToggleTaskStatus}
                  />
                ))}
              </div>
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

          {renderClubEventsSection()}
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
                <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl">
                  No pre-reads or tasks specifically due tomorrow.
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

          {renderClubEventsSection()}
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
                <div className="py-8 text-center flex flex-col items-center justify-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500">
                  <Sparkles className="w-5 h-5 text-amber-500 mb-2 opacity-80" />
                  <span>No specific tasks due tomorrow. Rest well.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tomorrowTasks.map((t) => (
                    <TaskCard key={t.id} task={t} onToggleStatus={onToggleTaskStatus} />
                  ))}
                </div>
              )}
            </section>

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
      <div id="sip-placements-section" className="pt-4 scroll-mt-24">
        <SipPlacementsSection
          placements={placements}
          currentDateString={dateString}
          onNavigateTab={onNavigateTab}
          onOpenPlaceCom={onOpenPlaceCom}
        />
      </div>

      {/* 4. STUDY MATERIAL & CASE DRIVE */}
      <StudyMaterialCard driveUrl={studyMaterialDriveUrl} />
    </motion.div>
  );
};
