import React, { useState } from 'react';
import { Award, Calendar, Clock, MapPin } from 'lucide-react';
import { Examination, CollegeHoliday } from '../../types';
import { ExamCard } from '../cards/ExamCard';
import { HolidayCard } from '../cards/HolidayCard';
import { getUpcomingHolidays } from '../../utils/timeUtils';

interface ExamsHolidaysViewProps {
  examinations: Examination[];
  holidays: CollegeHoliday[];
  currentDateString: string;
}

export const ExamsHolidaysView: React.FC<ExamsHolidaysViewProps> = ({
  examinations,
  holidays,
  currentDateString
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'exams' | 'holidays'>('exams');

  const [holidayFilter, setHolidayFilter] = useState<'upcoming' | 'all'>('upcoming');

  const upcomingHolidays = getUpcomingHolidays(holidays, currentDateString);

  // Compute daysAway for all holidays
  const allHolidaysWithDays = holidays
    .map((h) => {
      const hDate = new Date(h.date);
      const diffTime = hDate.getTime() - new Date(currentDateString).getTime();
      const daysAway = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { ...h, daysAway };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const displayedHolidays = holidayFilter === 'upcoming' ? upcomingHolidays : allHolidaysWithDays;

  // Compute daysAway for exams
  const currentDate = new Date(currentDateString);
  const examsWithDays = examinations
    .map((e) => {
      const eDate = new Date(e.date);
      const diffTime = eDate.getTime() - currentDate.getTime();
      const daysAway = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { ...e, daysAway };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6 pb-16">
      {/* Header with Segmented Switcher */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Examinations & Official Holidays
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Official academic calendar shared for all MBA divisions
            </p>
          </div>

          {/* Apple style sub-segmented control */}
          <div className="w-full sm:w-auto grid grid-cols-2 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
            <button
              onClick={() => setActiveSubTab('exams')}
              className={`px-3 sm:px-4 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center min-h-[36px] flex items-center justify-center ${
                activeSubTab === 'exams'
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              Exams ({examinations.length})
            </button>

            <button
              onClick={() => setActiveSubTab('holidays')}
              className={`px-3 sm:px-4 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center min-h-[36px] flex items-center justify-center ${
                activeSubTab === 'holidays'
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              Holidays ({upcomingHolidays.length})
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
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Upcoming ({upcomingHolidays.length})
              </button>

              <button
                onClick={() => setHolidayFilter('all')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer min-h-[28px] ${
                  holidayFilter === 'all'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white font-semibold shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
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
    </div>
  );
};
