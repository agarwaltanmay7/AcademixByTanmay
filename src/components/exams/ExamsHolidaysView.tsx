import React, { useState, useMemo } from 'react';
import { Award, Calendar, Clock, MapPin, Sparkles, Filter, FileSpreadsheet, RefreshCw, ExternalLink } from 'lucide-react';
import { Examination, CollegeHoliday, ClubActivity } from '../../types';
import { ExamCard } from '../cards/ExamCard';
import { HolidayCard } from '../cards/HolidayCard';
import { ActivityCard } from '../cards/ActivityCard';
import { getUpcomingHolidays, parseSafeDate } from '../../utils/timeUtils';

interface ExamsHolidaysViewProps {
  examinations: Examination[];
  holidays: CollegeHoliday[];
  activities?: ClubActivity[];
  currentDateString: string;
  clubsGoogleSheetUrl?: string;
  clubsGoogleSheetLastSynced?: string;
  onSyncGoogleSheet?: () => Promise<void>;
}

export const ExamsHolidaysView: React.FC<ExamsHolidaysViewProps> = ({
  examinations,
  holidays,
  activities = [],
  currentDateString,
  clubsGoogleSheetUrl,
  clubsGoogleSheetLastSynced,
  onSyncGoogleSheet
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'exams' | 'holidays' | 'events'>('exams');
  const [isRefreshingSheet, setIsRefreshingSheet] = useState<boolean>(false);

  const [holidayFilter, setHolidayFilter] = useState<'upcoming' | 'all'>('upcoming');
  const [eventFilter, setEventFilter] = useState<'upcoming' | 'all'>('upcoming');
  const [selectedClub, setSelectedClub] = useState<string>('ALL');

  const upcomingHolidays = getUpcomingHolidays(holidays, currentDateString);
  const currentDate = parseSafeDate(currentDateString);

  // Compute daysAway for all holidays
  const allHolidaysWithDays = holidays
    .map((h) => {
      const hDate = parseSafeDate(h.date);
      const diffTime = hDate.getTime() - currentDate.getTime();
      const daysAway = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { ...h, daysAway };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const displayedHolidays = holidayFilter === 'upcoming' ? upcomingHolidays : allHolidaysWithDays;

  // Compute daysAway for exams
  const examsWithDays = examinations
    .map((e) => {
      const eDate = parseSafeDate(e.date);
      const diffTime = eDate.getTime() - currentDate.getTime();
      const daysAway = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { ...e, daysAway };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  // Club & Committee Events filtering and sorting
  const clubNames = useMemo(() => {
    const set = new Set<string>();
    activities.forEach((a) => {
      if (a.clubName) set.add(a.clubName);
    });
    return Array.from(set).sort();
  }, [activities]);

  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => {
      const isPastA = a.date < currentDateString ? 1 : 0;
      const isPastB = b.date < currentDateString ? 1 : 0;
      if (isPastA !== isPastB) return isPastA - isPastB;

      const isTodayA = a.date === currentDateString ? 1 : 0;
      const isTodayB = b.date === currentDateString ? 1 : 0;
      if (isTodayA !== isTodayB) return isTodayB - isTodayA;

      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;

      if (isPastA === 1) return b.date.localeCompare(a.date);
      return a.date.localeCompare(b.date);
    });
  }, [activities, currentDateString]);

  const displayedActivities = useMemo(() => {
    return sortedActivities.filter((act) => {
      if (eventFilter === 'upcoming' && act.date < currentDateString) {
        return false;
      }
      if (selectedClub !== 'ALL' && act.clubName !== selectedClub) {
        return false;
      }
      return true;
    });
  }, [sortedActivities, eventFilter, selectedClub, currentDateString]);

  const upcomingEventsCount = activities.filter((a) => a.date >= currentDateString).length;

  return (
    <div className="space-y-6 pb-16">
      {/* Header with Segmented Switcher */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Examinations, Holidays & Events
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Official academic schedule, college holidays and club activities across NMIMS
            </p>
          </div>

          {/* Apple style sub-segmented control */}
          <div className="w-full sm:w-auto grid grid-cols-3 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl gap-0.5">
            <button
              onClick={() => setActiveSubTab('exams')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center min-h-[36px] flex items-center justify-center ${
                activeSubTab === 'exams'
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              Exams ({examinations.length})
            </button>

            <button
              onClick={() => setActiveSubTab('holidays')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center min-h-[36px] flex items-center justify-center ${
                activeSubTab === 'holidays'
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              Holidays ({upcomingHolidays.length})
            </button>

            <button
              onClick={() => setActiveSubTab('events')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center min-h-[36px] flex items-center justify-center gap-1 ${
                activeSubTab === 'events'
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Events ({activities.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* EXAMINATIONS TAB */}
      {activeSubTab === 'exams' && (
        <div className="space-y-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 px-1">
            Common examination timetable for MBA First Year (Trimester I). All examination guidelines and seating plans are enforced by the Exam Cell.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examsWithDays.map((exam, idx) => (
              <ExamCard key={exam.id} exam={exam} highlightNearest={idx === 0} />
            ))}
          </div>
        </div>
      )}

      {/* HOLIDAYS TAB */}
      {activeSubTab === 'holidays' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Official NMIMS Hyderabad 2026 Academic Calendar holiday list.
            </div>

            <div className="flex items-center p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl self-start sm:self-auto text-xs">
              <button
                onClick={() => setHolidayFilter('upcoming')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer min-h-[28px] ${
                  holidayFilter === 'upcoming'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white font-semibold shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                Upcoming ({upcomingHolidays.length})
              </button>

              <button
                onClick={() => setHolidayFilter('all')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer min-h-[28px] ${
                  holidayFilter === 'all'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white font-semibold shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                All 2026 Holidays ({allHolidaysWithDays.length})
              </button>
            </div>
          </div>

          {displayedHolidays.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-12 text-center text-xs text-neutral-500">
              No holidays found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {displayedHolidays.map((holiday) => (
                <HolidayCard key={holiday.id} holiday={holiday} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* CLUBS & COMMITTEES EVENTS TAB */}
      {activeSubTab === 'events' && (
        <div className="space-y-4">
          {clubsGoogleSheetUrl && (
            <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/20 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-emerald-950 dark:text-emerald-200 text-xs">
                      Live synced with Club Heads Google Sheet
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  {clubsGoogleSheetLastSynced && (
                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                      Updated {new Date(clubsGoogleSheetLastSynced).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                {onSyncGoogleSheet && (
                  <button
                    type="button"
                    onClick={async () => {
                      setIsRefreshingSheet(true);
                      try {
                        await onSyncGoogleSheet();
                      } finally {
                        setIsRefreshingSheet(false);
                      }
                    }}
                    disabled={isRefreshingSheet}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-[11px] cursor-pointer shadow-xs transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${isRefreshingSheet ? 'animate-spin' : ''}`} />
                    <span>{isRefreshingSheet ? 'Syncing...' : 'Refresh'}</span>
                  </button>
                )}

                <a
                  href={clubsGoogleSheetUrl.startsWith('http') ? clubsGoogleSheetUrl : `https://docs.google.com/spreadsheets/d/${clubsGoogleSheetUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium text-[11px] hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
                >
                  <span>Open Sheet</span>
                  <ExternalLink className="w-3 h-3 text-neutral-400" />
                </a>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                Official guest lectures, competitions, workshops & committee sessions.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto text-xs">
              {/* Club Dropdown Filter */}
              {clubNames.length > 1 && (
                <select
                  value={selectedClub}
                  onChange={(e) => setSelectedClub(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border-none text-xs font-semibold cursor-pointer outline-none min-h-[28px]"
                >
                  <option value="ALL">All Clubs / Committees</option>
                  {clubNames.map((club) => (
                    <option key={club} value={club}>
                      {club}
                    </option>
                  ))}
                </select>
              )}

              {/* Upcoming vs All Filter */}
              <div className="flex items-center p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
                <button
                  onClick={() => setEventFilter('upcoming')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer min-h-[28px] ${
                    eventFilter === 'upcoming'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white font-semibold shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  Upcoming ({upcomingEventsCount})
                </button>

                <button
                  onClick={() => setEventFilter('all')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer min-h-[28px] ${
                    eventFilter === 'all'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white font-semibold shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  All ({activities.length})
                </button>
              </div>
            </div>
          </div>

          {displayedActivities.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-12 text-center text-xs text-neutral-500 dark:text-neutral-400">
              <Sparkles className="w-8 h-8 text-neutral-400 mb-2 mx-auto opacity-50" />
              <p className="font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                No events match the selected filter
              </p>
              <p className="text-[11px] text-neutral-500">
                {eventFilter === 'upcoming'
                  ? 'Switch to "All" to view past workshops and guest sessions.'
                  : 'Check back soon for new club announcements.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {displayedActivities.map((act) => (
                <ActivityCard key={act.id} activity={act} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
