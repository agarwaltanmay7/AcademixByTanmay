import React from 'react';
import { MapPin, Clock, ExternalLink } from 'lucide-react';
import { ClubActivity } from '../../types';

interface ActivityCardProps {
  activity: ClubActivity;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity }) => {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 transition-all duration-150 hover:border-neutral-300 dark:hover:border-neutral-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1">
            {activity.clubName}
          </div>
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
            {activity.title}
          </h4>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
            {activity.description}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-mono tabular-nums">
            <Clock className="w-3 h-3 opacity-70" />
            {activity.time}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 opacity-70" />
            {activity.location}
          </span>
        </div>

        {activity.registrationLink && (
          <a
            href={activity.registrationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-900 dark:text-neutral-100 hover:underline"
          >
            <span>Register</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
};
