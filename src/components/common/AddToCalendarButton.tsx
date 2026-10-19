import React, { useState, useRef, useEffect } from 'react';
import { CalendarPlus, Check, BellRing, ExternalLink, Download } from 'lucide-react';
import {
  CalendarEventInput,
  getGoogleCalendarUrl,
  downloadIcsCalendarFile
} from '../../utils/calendarExport';
import { triggerHaptic } from '../../utils/haptics';

interface AddToCalendarButtonProps {
  event: CalendarEventInput;
  label?: string;
  compact?: boolean;
  variant?: 'default' | 'inverted' | 'subtle';
  className?: string;
}

export const AddToCalendarButton: React.FC<AddToCalendarButtonProps> = ({
  event,
  label = 'Add to Calendar',
  compact = false,
  variant = 'default',
  className = ''
}) => {
  const [open, setOpen] = useState(false);
  const [exportedType, setExportedType] = useState<'google' | 'apple' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleGoogleCalendar = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('success');
    const url = getGoogleCalendarUrl(event);
    window.open(url, '_blank', 'noopener,noreferrer');
    setExportedType('google');
    setOpen(false);
    setTimeout(() => setExportedType(null), 2500);
  };

  const handleAppleIcsCalendar = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('success');
    downloadIcsCalendarFile(event);
    setExportedType('apple');
    setOpen(false);
    setTimeout(() => setExportedType(null), 2500);
  };

  const baseButtonStyles =
    variant === 'inverted'
      ? 'bg-white/15 hover:bg-white/25 text-white dark:bg-neutral-900/15 dark:hover:bg-neutral-900/25 dark:text-neutral-900 border border-white/20 dark:border-neutral-900/20'
      : variant === 'subtle'
      ? 'bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 border border-neutral-200/80 dark:border-neutral-700'
      : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-200/70 dark:border-neutral-700/80';

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerHaptic('light');
          setOpen((prev) => !prev);
        }}
        title="Add to Google or Apple Calendar with 30-min lock-screen alarm"
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all cursor-pointer active:scale-95 ${
          compact
            ? 'px-2.5 py-1.5 min-h-[30px] text-[11px]'
            : 'px-3 py-1.5 min-h-[32px] text-xs'
        } ${baseButtonStyles}`}
      >
        {exportedType ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Added (30m Alarm)</span>
          </>
        ) : (
          <>
            <CalendarPlus className="w-3.5 h-3.5 shrink-0 opacity-85" />
            <span>{label}</span>
          </>
        )}
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-full mb-1.5 z-40 w-60 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-xl p-2 text-left animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="px-2.5 py-1.5 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <BellRing className="w-3 h-3 shrink-0" />
            <span>30-Min Prior Lock-Screen Alarm</span>
          </div>

          <div className="mt-1 space-y-1">
            <button
              type="button"
              onClick={handleGoogleCalendar}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-neutral-100 transition-colors cursor-pointer"
            >
              <div className="flex flex-col text-left">
                <span>Google Calendar</span>
                <span className="text-[10px] font-normal text-neutral-500 dark:text-neutral-400">
                  Instant web & Android sync
                </span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleAppleIcsCalendar}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-neutral-100 transition-colors cursor-pointer"
            >
              <div className="flex flex-col text-left">
                <span>Apple / Outlook (.ics)</span>
                <span className="text-[10px] font-normal text-neutral-500 dark:text-neutral-400">
                  Native iOS/Mac 30m alarm
                </span>
              </div>
              <Download className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
