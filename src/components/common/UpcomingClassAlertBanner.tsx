import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, MapPin, User, Clock, ArrowRight, X } from 'lucide-react';
import { InAppClassAlert } from '../../services/notificationService';
import { triggerHaptic } from '../../utils/haptics';

interface UpcomingClassAlertBannerProps {
  alert: InAppClassAlert | null;
  onDismiss: () => void;
  onViewTimetable: () => void;
}

export const UpcomingClassAlertBanner: React.FC<UpcomingClassAlertBannerProps> = ({
  alert,
  onDismiss,
  onViewTimetable
}) => {
  useEffect(() => {
    if (!alert) return;

    // Auto-dismiss after 14 seconds
    const timer = setTimeout(() => {
      onDismiss();
    }, 14000);

    return () => clearTimeout(timer);
  }, [alert, onDismiss]);

  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          key={alert.id}
          initial={{ opacity: 0, y: -60, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -60, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="fixed top-3 sm:top-5 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-50 pointer-events-auto"
        >
        <div className="p-4 rounded-2xl bg-neutral-900/95 dark:bg-neutral-900/95 text-white backdrop-blur-2xl border border-amber-500/30 shadow-2xl space-y-3">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                <Bell className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                    Upcoming Class Alert
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                </div>
                <h4 className="text-sm font-bold text-white leading-snug">
                  {alert.subject}
                </h4>
              </div>
            </div>

            <button
              onClick={() => {
                triggerHaptic('light');
                onDismiss();
              }}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
              title="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-300">
            <div className="inline-flex items-center gap-1 font-semibold text-emerald-400">
              <Clock className="w-3.5 h-3.5" />
              <span>Starts at {alert.startTime} ({alert.minutesRemaining}m away)</span>
            </div>
            <div className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
              <span>Room {alert.classroom}</span>
            </div>
            <div className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-neutral-400" />
              <span className="truncate max-w-[160px]">{alert.faculty}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-800">
            <span className="text-[10px] text-neutral-400">
              NMIMS AcadeMIX Class Reminder
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  triggerHaptic('light');
                  onDismiss();
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-neutral-400 hover:text-white cursor-pointer transition-colors"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  triggerHaptic('medium');
                  onViewTimetable();
                  onDismiss();
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer transition-colors shadow-2xs"
              >
                <span>View Class</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
