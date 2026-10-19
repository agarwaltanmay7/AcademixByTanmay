import React from 'react';
import { Clock, MapPin, FileText } from 'lucide-react';
import { Examination } from '../../types';
import { buildExamCalendarEvent } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';

interface ExamCardProps {
  exam: Examination & { daysAway?: number };
  highlightNearest?: boolean;
}

export const ExamCard: React.FC<ExamCardProps> = ({ exam, highlightNearest = false }) => {
  const calendarEvent = buildExamCalendarEvent(exam);

  return (
    <div
      className={`rounded-xl p-4 transition-all duration-150 border ${
        highlightNearest
          ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 border-neutral-900 dark:border-neutral-100 shadow-sm'
          : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-neutral-200 dark:border-neutral-800'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div
            className={`flex items-center gap-2 text-xs mb-1 ${
              highlightNearest
                ? 'text-neutral-300 dark:text-neutral-700'
                : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            <span className="font-mono tabular-nums">{exam.date}</span>
            <span aria-hidden="true">·</span>
            <span>{exam.examName}</span>
            {exam.daysAway !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold tabular-nums">
                  {exam.daysAway === 0
                    ? 'Today'
                    : exam.daysAway === 1
                    ? 'Tomorrow'
                    : `In ${exam.daysAway} days`}
                </span>
              </>
            )}
          </div>
          <h4 className="text-base font-semibold tracking-tight">{exam.subject}</h4>
        </div>
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-y-2 gap-x-4 text-xs mt-3 pt-3 border-t ${
          highlightNearest
            ? 'border-neutral-800 dark:border-neutral-200/50 text-neutral-300 dark:text-neutral-700'
            : 'border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
        }`}
      >
        <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4">
          <span className="flex items-center gap-1 font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5 opacity-70" />
            {exam.startTime} – {exam.endTime}
          </span>
          {exam.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 opacity-70" />
              {exam.location}
            </span>
          )}
        </div>

        <AddToCalendarButton
          event={calendarEvent}
          label="Calendar (30m Alarm)"
          compact
          variant={highlightNearest ? 'inverted' : 'default'}
        />
      </div>

      {exam.instructions && (
        <div
          className={`mt-2.5 text-[11px] leading-relaxed flex items-start gap-1.5 ${
            highlightNearest
              ? 'text-neutral-400 dark:text-neutral-600'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <FileText className="w-3 h-3 shrink-0 mt-0.5 opacity-70" />
          <span>{exam.instructions}</span>
        </div>
      )}
    </div>
  );
};
