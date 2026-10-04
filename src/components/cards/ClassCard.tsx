import React from 'react';
import { motion } from 'motion/react';
import { MapPin, User, Clock, BookOpen, BarChart3, TrendingUp, Users, HeartHandshake, Laptop, Briefcase, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { ClassSession, ClassStatus, AttendanceRecord } from '../../types';

interface ClassCardProps {
  session: ClassSession;
  status?: ClassStatus;
  attendanceRecord?: AttendanceRecord;
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
}

// Student-friendly subject color accents & icons matching NMIMS timetable
const getSubjectTheme = (subject: string, isRescheduled?: boolean, isPlacementActivity?: boolean) => {
  if (isRescheduled) {
    return {
      barColor: 'bg-amber-500',
      badgeBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700/60',
      icon: Clock
    };
  }
  if (isPlacementActivity || subject.toLowerCase().includes('placement')) {
    return {
      barColor: 'bg-slate-400 dark:bg-slate-600',
      badgeBg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      icon: Briefcase
    };
  }
  const s = subject.toLowerCase();
  if (s.includes('mm') || s.includes('market')) {
    return {
      barColor: 'bg-rose-500',
      badgeBg: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
      icon: BarChart3
    };
  }
  if (s.includes('ma') || s.includes('madm') || s.includes('account') || s.includes('financ')) {
    return {
      barColor: 'bg-emerald-500',
      badgeBg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
      icon: BookOpen
    };
  }
  if (s.includes('mobd') || s.includes('ob') || s.includes('behavior')) {
    return {
      barColor: 'bg-purple-500',
      badgeBg: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/60',
      icon: Users
    };
  }
  if (s.includes('std') || s.includes('strat')) {
    return {
      barColor: 'bg-blue-500',
      badgeBg: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60',
      icon: TrendingUp
    };
  }
  if (s.includes('icla') || s.includes('culture') || s.includes('leader')) {
    return {
      barColor: 'bg-teal-500',
      badgeBg: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-800/60',
      icon: HeartHandshake
    };
  }
  if (s.includes('vrc') || s.includes('verbal')) {
    return {
      barColor: 'bg-indigo-500',
      badgeBg: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60',
      icon: Laptop
    };
  }
  return {
    barColor: 'bg-indigo-500',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60',
    icon: Laptop
  };
};

export const ClassCard: React.FC<ClassCardProps> = ({
  session,
  status = 'upcoming',
  attendanceRecord,
  onLogAttendance
}) => {
  const theme = getSubjectTheme(session.subject, session.isRescheduled, session.isPlacementActivity);
  const SubjectIcon = theme.icon;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 350, damping: 28, mass: 0.9 }}
      className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 transition-all duration-150 border select-none cursor-default shadow-2xs will-change-transform transform-gpu ${
        status === 'ongoing'
          ? 'bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 border-neutral-900 dark:border-neutral-200 shadow-md ring-2 ring-emerald-500/20'
          : status === 'completed'
          ? 'bg-neutral-50/60 dark:bg-neutral-900/40 text-neutral-500 dark:text-neutral-500 border-neutral-200/60 dark:border-neutral-800/60 opacity-75'
          : session.isRescheduled
          ? 'bg-amber-50/40 dark:bg-amber-950/20 text-neutral-900 dark:text-neutral-100 border-amber-200/70 dark:border-amber-800/50 hover:shadow-xs'
          : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-xs'
      }`}
    >
      {/* Subject accent stripe */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1.5 ${
          status === 'ongoing' ? 'bg-emerald-400' : theme.barColor
        }`}
      />

      <div className="flex items-start justify-between gap-3 mb-2.5 pl-1.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums mb-1">
            <span
              className={
                status === 'ongoing'
                  ? 'text-neutral-200 dark:text-neutral-800 font-bold'
                  : 'text-neutral-500 dark:text-neutral-400 font-medium'
              }
            >
              {session.startTime} – {session.endTime}
            </span>

            {status === 'ongoing' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-emerald-400 dark:text-emerald-600 bg-emerald-950/60 dark:bg-emerald-100 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dark:bg-emerald-600 animate-ping"></span>
                HAPPENING NOW
              </span>
            )}

            {status === 'completed' && (
              <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-sans">
                · Completed
              </span>
            )}

            {session.isRescheduled && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-200 bg-amber-100 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700/60 px-2 py-0.5 rounded-md">
                Rescheduled Class
              </span>
            )}

            {session.isPlacementActivity && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-2 py-0.5 rounded-md">
                Placement Activity
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div>
              <h4 className="text-base sm:text-lg font-bold tracking-tight leading-snug">
                {session.subject}
              </h4>
              {session.fullSubjectName && session.fullSubjectName !== session.subject && (
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-normal mt-0.5">
                  {session.fullSubjectName}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean student session type badge */}
        {session.sessionType && (
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg border shrink-0 ${
              status === 'ongoing'
                ? 'bg-white/10 dark:bg-black/10 border-white/20 dark:border-black/20 text-neutral-200 dark:text-neutral-800'
                : theme.badgeBg
            }`}
          >
            {session.sessionType}
          </span>
        )}
      </div>

      <div
        className={`flex flex-wrap items-center gap-y-2 gap-x-4 text-xs mt-3.5 pt-3 pl-1.5 border-t ${
          status === 'ongoing'
            ? 'border-neutral-800 dark:border-neutral-200/50 text-neutral-300 dark:text-neutral-700'
            : 'border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
        }`}
      >
        <div className="flex items-center gap-1.5 truncate">
          <User className="w-3.5 h-3.5 shrink-0 opacity-75" />
          <span className="font-medium truncate">{session.faculty}</span>
        </div>

        <div className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-500 opacity-90" />
          <span className="font-semibold text-neutral-900 dark:text-neutral-100 truncate">
            {session.classroom}
          </span>
        </div>
      </div>

      {/* 1-Tap Attendance Logger */}
      {onLogAttendance && !session.isPlacementActivity && (
        <div className="mt-2.5 pt-2.5 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 pl-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
            {attendanceRecord && attendanceRecord.totalClasses > 0 ? (
              <span>
                Term Status:{' '}
                <strong
                  className={
                    attendanceRecord.attendedClasses / attendanceRecord.totalClasses >= 0.8
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }
                >
                  {Math.round((attendanceRecord.attendedClasses / attendanceRecord.totalClasses) * 100)}%
                </strong>{' '}
                ({attendanceRecord.attendedClasses}/{attendanceRecord.totalClasses})
              </span>
            ) : (
              <span>Mark Attendance:</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onLogAttendance(session.subject, 'attended');
              }}
              title="Mark session as Attended"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-semibold transition-colors cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>Attended</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onLogAttendance(session.subject, 'missed');
              }}
              title="Mark session as Missed / Bunked"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-[11px] font-semibold transition-colors cursor-pointer active:scale-95"
            >
              <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
              <span>Missed</span>
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
