import React from 'react';
import { MapPin, Clock, ExternalLink, Calendar, Sparkles } from 'lucide-react';
import { ClubActivity } from '../../types';
import { buildActivityCalendarEvent } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';

interface ActivityCardProps {
  activity: ClubActivity;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity }) => {
  const calendarEvent = buildActivityCalendarEvent(activity);

  return (
    <div
      className={`border rounded-2xl p-4 transition-all duration-150 shadow-2xs ${
        activity.isImportant
          ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/80 hover:border-amber-300'
          : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
              {activity.clubName}
            </span>
            {activity.isImportant && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                <Sparkles className="w-2.5 h-2.5" />
                Featured
              </span>
            )}
          </div>
          <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 leading-snug">
            {activity.title}
          </h4>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed whitespace-pre-line">
            {activity.description}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="flex items-center gap-1 font-mono font-medium text-neutral-700 dark:text-neutral-300">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            {activity.date}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1 font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5 text-neutral-400" />
            {activity.time}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            {activity.location}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <AddToCalendarButton event={calendarEvent} label="Calendar" compact />

          {activity.registrationLink && (
            <a
              href={activity.registrationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-[11px] font-semibold hover:opacity-90 transition-opacity"
            >
              <span>Register</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
