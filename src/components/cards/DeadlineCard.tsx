import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import { DeadlineItem } from '../../types';

interface DeadlineCardProps {
  deadline: DeadlineItem;
  isToday?: boolean;
}

export const DeadlineCard: React.FC<DeadlineCardProps> = ({ deadline, isToday = false }) => {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 transition-all duration-150 hover:border-neutral-300 dark:hover:border-neutral-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs mb-1">
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
              {deadline.subject}
            </span>
            <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">·</span>
            <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
              Due {deadline.dueTime}
            </span>
            {isToday && (
              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                · Today
              </span>
            )}
          </div>
          <h4 className="text-sm font-medium text-neutral-950 dark:text-neutral-50 leading-snug">
            {deadline.title}
          </h4>
          {deadline.description && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
              {deadline.description}
            </p>
          )}
        </div>

        {deadline.priority === 'Urgent' && (
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0">
            Urgent
          </span>
        )}
      </div>

      {deadline.faculty && (
        <div className="mt-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center justify-between">
          <span>Faculty: {deadline.faculty}</span>
          {deadline.link && (
            <a
              href={deadline.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-900 dark:text-neutral-100 hover:underline font-medium"
            >
              Open Link →
            </a>
          )}
        </div>
      )}
    </div>
  );
};
