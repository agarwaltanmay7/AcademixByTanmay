import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import { StudentTask } from '../../types';

interface TaskCardProps {
  task: StudentTask;
  onToggleStatus: (taskId: string) => void;
  onDelete?: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggleStatus, onDelete }) => {
  const isCompleted = task.status === 'Completed';

  const priorityColor: Record<string, string> = {
    Urgent: 'text-rose-600 dark:text-rose-400',
    High: 'text-amber-600 dark:text-amber-400',
    Medium: 'text-neutral-600 dark:text-neutral-400',
    Low: 'text-neutral-500 dark:text-neutral-500'
  };

  return (
    <motion.div
      layout
      drag="x"
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.15}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 65) {
          onToggleStatus(task.id);
        }
      }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 350, damping: 32, mass: 0.9 }}
      className={`group relative rounded-xl p-3.5 sm:p-4 transition-colors duration-150 border select-none touch-pan-y will-change-transform transform-gpu ${
        isCompleted
          ? 'bg-neutral-50/60 dark:bg-neutral-900/40 border-neutral-200/60 dark:border-neutral-800/60'
          : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 shadow-2xs'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Apple style spring checkbox */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => onToggleStatus(task.id)}
          aria-label={isCompleted ? 'Mark task as incomplete' : 'Mark task as completed'}
          className={`mt-0.5 w-6 h-6 min-h-[28px] min-w-[28px] rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 border ${
            isCompleted
              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 border-transparent'
              : 'border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-200'
          }`}
        >
          <AnimatePresence mode="wait">
            {isCompleted && (
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4">
                <motion.path
                  d="M5 13L9 17L19 7"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  exit={{ pathLength: 0 }}
                  transition={{ duration: 0.3, type: "tween", ease: "easeOut" }}
                />
              </svg>
            )}
          </AnimatePresence>
        </motion.button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              className={`text-sm font-medium tracking-tight transition-colors ${
                isCompleted
                  ? 'line-through text-neutral-400 dark:text-neutral-500'
                  : 'text-neutral-900 dark:text-neutral-100'
              }`}
            >
              {task.title}
            </h4>

            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task.id);
                }}
                className="opacity-70 hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-neutral-400 hover:text-rose-500 text-xs transition-opacity cursor-pointer p-1 shrink-0"
                title="Delete task"
              >
                Delete
              </button>
            )}
          </div>

          {task.description && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 text-[11px] text-neutral-500 dark:text-neutral-400">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">{task.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{task.type}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${priorityColor[task.priority] || ''}`}>
                {task.priority}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Due {task.dueDate}</span>
            </div>
            <span className="sm:hidden text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
              Swipe to {isCompleted ? 'reopen' : 'complete'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
