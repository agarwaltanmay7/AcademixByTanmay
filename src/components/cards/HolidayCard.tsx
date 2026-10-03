import React from 'react';
import { Calendar } from 'lucide-react';
import { CollegeHoliday } from '../../types';

interface HolidayCardProps {
  holiday: CollegeHoliday & { daysAway: number };
}

export const HolidayCard: React.FC<HolidayCardProps> = ({ holiday }) => {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 transition-all duration-150 hover:border-neutral-300 dark:hover:border-neutral-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 mb-1">
            <span className="font-mono tabular-nums">{holiday.date}</span>
            <span aria-hidden="true">·</span>
            <span>{holiday.type || 'College Holiday'}</span>
          </div>
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {holiday.title}
          </h4>
          {holiday.description && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
              {holiday.description}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          <div className="text-xs font-semibold tabular-nums">
            {holiday.daysAway < 0 ? (
              <span className="text-neutral-400 dark:text-neutral-500 font-normal">Passed</span>
            ) : holiday.daysAway === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">Today</span>
            ) : holiday.daysAway === 1 ? (
              <span className="text-amber-600 dark:text-amber-400 font-bold">Tomorrow</span>
            ) : (
              <span className="text-neutral-900 dark:text-neutral-100">{holiday.daysAway} days away</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
