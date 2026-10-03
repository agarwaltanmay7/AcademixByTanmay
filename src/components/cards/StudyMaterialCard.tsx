import React from 'react';
import { FolderGit2, ExternalLink } from 'lucide-react';

interface StudyMaterialCardProps {
  driveUrl: string;
}

export const StudyMaterialCard: React.FC<StudyMaterialCardProps> = ({ driveUrl }) => {
  return (
    <div className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 rounded-2xl p-6 transition-all duration-150 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-neutral-300 dark:text-neutral-700" />
            <h3 className="text-base font-semibold tracking-tight">Study Material & Drive</h3>
          </div>
          <p className="text-xs text-neutral-400 dark:text-neutral-600 max-w-xl leading-relaxed">
            Faculty presentations, lecture slide decks, syllabus outlines, Harvard Business Review case studies, and academic question archives in one shared repository.
          </p>
        </div>

        <a
          href={driveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer shadow-xs"
        >
          <span>Open Academic Drive</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
