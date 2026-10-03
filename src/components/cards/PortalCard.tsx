import React from 'react';
import { ExternalLink, GraduationCap, CreditCard, DoorOpen, BookOpen, Briefcase } from 'lucide-react';
import { PortalLink } from '../../types';

interface PortalCardProps {
  portal: PortalLink;
}

export const PortalCard: React.FC<PortalCardProps> = ({ portal }) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5" />;
      case 'CreditCard':
        return <CreditCard className="w-5 h-5" />;
      case 'DoorOpen':
        return <DoorOpen className="w-5 h-5" />;
      case 'BookOpen':
        return <BookOpen className="w-5 h-5" />;
      case 'Briefcase':
      default:
        return <Briefcase className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 transition-all duration-150 hover:border-neutral-300 dark:hover:border-neutral-700 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
            {getIcon(portal.iconName)}
          </div>
          <span className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
            {portal.category}
          </span>
        </div>

        <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          {portal.name}
        </h4>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
          {portal.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
        <a
          href={portal.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-between w-full text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
        >
          <span>Open Portal</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
