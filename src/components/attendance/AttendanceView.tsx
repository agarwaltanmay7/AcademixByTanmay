import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Minus, AlertTriangle, Target, CheckCircle2, ShieldAlert } from 'lucide-react';
import { AttendanceRecord } from '../../types';
import { sharedDataService } from '../../services/dataService';
import { getStoredAttendance, saveStoredAttendance } from '../../services/storage';
import { triggerHaptic } from '../../utils/haptics';

const SUBJECT_LIMITS: Record<string, { credits: number; maxClasses: number }> = {
  'Macroeconomics': { credits: 3, maxClasses: 20 },
  'Industry and Competitive Landscape Analysis': { credits: 1.5, maxClasses: 10 },
  'Managerial Communication II': { credits: 1.5, maxClasses: 10 },
  'Management Accounting for Decision Making': { credits: 3, maxClasses: 20 },
  'Value, Risk and Capital Markets': { credits: 1.5, maxClasses: 10 },
  'Marketing Management 2': { credits: 3, maxClasses: 20 },
  'Organizational Behaviour 2': { credits: 3, maxClasses: 20 },
  'Storytelling with Data': { credits: 1.5, maxClasses: 10 },
  'Modelling & Optimization for Business Decisions': { credits: 3, maxClasses: 20 }
};

interface AttendanceViewProps {
  attendanceRecords?: AttendanceRecord[];
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({ attendanceRecords }) => {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const stored = attendanceRecords && attendanceRecords.length > 0 ? attendanceRecords : getStoredAttendance();
    const timetable = sharedDataService.getTimetable();
    
    const EXCLUDED_SUBJECTS = new Set([
      'MA', 'MOBD', 'OB-II', 'MADM', 'MM-II', 
      'Placement Activity', 'STD', 'ICLA', 'VRC', 'MM-I', 'MC-II'
    ]);
    
    // Extract unique subjects from the timetable, ignoring shortcodes
    const uniqueSubjects = new Set(
      timetable
        .map(t => t.subject)
        .filter(sub => !EXCLUDED_SUBJECTS.has(sub))
    );
    
    // Ensure all defined subjects from the term are included even if missing from this week's timetable
    Object.keys(SUBJECT_LIMITS).forEach(sub => uniqueSubjects.add(sub));
    
    // Merge stored attendance with newly found subjects
    const merged: AttendanceRecord[] = Array.from(uniqueSubjects).map(sub => {
      const existing = stored.find(a => a.subjectName === sub);
      const limits = SUBJECT_LIMITS[sub];
      
      if (existing) {
        // If limits were added/updated later, backfill them
        if (limits && existing.maxClassesTerm !== limits.maxClasses) {
          return { ...existing, maxClassesTerm: limits.maxClasses, credits: limits.credits, targetPercentage: 80 };
        }
        return existing;
      }
      
      return {
        subjectCode: sub,
        subjectName: sub,
        attendedClasses: 0,
        totalClasses: 0,
        targetPercentage: 80,
        maxClassesTerm: limits?.maxClasses,
        credits: limits?.credits
      };
    });

    // Also include any subjects that might have been removed from timetable but still have attendance
    // UNLESS they are in the excluded list
    stored.forEach(s => {
      if (!merged.find(m => m.subjectName === s.subjectName) && !EXCLUDED_SUBJECTS.has(s.subjectName)) {
        merged.push(s);
      }
    });

    setAttendance(merged);
  }, []);

  const updateAttendance = (subjectName: string, field: 'attended' | 'total', change: number) => {
    triggerHaptic('light');
    setAttendance(prev => {
      const updated = prev.map(record => {
        if (record.subjectName === subjectName) {
          let newAttended = record.attendedClasses;
          let newTotal = record.totalClasses;

          if (field === 'attended') {
            newAttended = Math.max(0, record.attendedClasses + change);
            if (newAttended > newTotal) newTotal = newAttended; // Can't attend more than total
          } else {
            newTotal = Math.max(0, record.totalClasses + change);
            if (newAttended > newTotal) newAttended = newTotal; // Can't attend more than total
          }

          // Cap total at maxClassesTerm if it exists
          if (record.maxClassesTerm && newTotal > record.maxClassesTerm) {
            newTotal = record.maxClassesTerm;
            if (newAttended > newTotal) newAttended = newTotal;
          }

          return { ...record, attendedClasses: newAttended, totalClasses: newTotal };
        }
        return record;
      });
      saveStoredAttendance(updated);
      return updated;
    });
  };

  const calculateStatus = (record: AttendanceRecord) => {
    const percent = record.totalClasses === 0 ? 100 : Math.round((record.attendedClasses / record.totalClasses) * 100);
    const target = record.targetPercentage; // 80%
    
    if (record.maxClassesTerm) {
      // 80% End-term Eligibility Math
      const requiredToPass = Math.ceil(record.maxClassesTerm * (target / 100)); // 16 for 3cr, 8 for 1.5cr
      const maxMissesAllowed = record.maxClassesTerm - requiredToPass; // 4 for 3cr, 2 for 1.5cr
      const missedSoFar = record.totalClasses - record.attendedClasses;
      const safeMissesRemaining = maxMissesAllowed - missedSoFar;
      
      const isEligible = safeMissesRemaining >= 0;
      
      return { 
        percent, 
        safeMissesRemaining, 
        maxMissesAllowed,
        missedSoFar,
        safe: isEligible && percent >= target,
        isEligible,
        requiredToPass
      };
    } else {
      // Fallback for subjects without known limits
      const canMiss = Math.floor((record.attendedClasses * 100 / target) - record.totalClasses);
      let needToAttend = 0;
      if (percent < target) {
        needToAttend = Math.ceil(((record.totalClasses * (target / 100)) - record.attendedClasses) / (1 - (target / 100)));
      }
      return { 
        percent, 
        safeMissesRemaining: Math.max(0, canMiss), 
        maxMissesAllowed: 0,
        missedSoFar: record.totalClasses - record.attendedClasses,
        needToAttend, 
        safe: percent >= target,
        isEligible: percent >= target,
        requiredToPass: 0
      };
    }
  };

  return (
    <div className="w-full h-full p-4 sm:p-6 lg:p-8 space-y-6 animate-in fade-in pb-32">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Attendance Tracker</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Track eligibility for End-Term Exams (min. 80% required).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {attendance.map((record) => {
          const status = calculateStatus(record);
          
          return (
            <motion.div
              key={record.subjectName}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between will-change-transform transform-gpu"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 pr-4">
                    <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 leading-tight">
                      {record.subjectName}
                    </h3>
                    {record.maxClassesTerm && (
                      <div className="text-[10px] font-semibold text-neutral-400 dark:text-neutral-500 mt-1 tracking-wide uppercase">
                        {record.credits} Credits · {record.maxClassesTerm} Classes Total
                      </div>
                    )}
                  </div>
                  
                  {/* Apple Fitness Style Radial Ring */}
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg className="w-14 h-14 transform -rotate-90">
                      <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="5" fill="transparent" className="text-neutral-100 dark:text-neutral-800/60" />
                      <motion.circle 
                        cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="5" fill="transparent"
                        strokeDasharray={2 * Math.PI * 24}
                        initial={{ strokeDashoffset: 2 * Math.PI * 24 }}
                        animate={{ strokeDashoffset: 2 * Math.PI * 24 - (Math.min(100, status.percent) / 100) * (2 * Math.PI * 24) }}
                        transition={{ duration: 1.2, type: "spring", bounce: 0, damping: 20 }}
                        className={status.safe ? "text-emerald-500" : "text-rose-500"}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[11px] font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
                      {status.percent}%
                    </span>
                  </div>
                </div>

                {/* Insights */}
                <div className="text-xs font-medium mb-5 min-h-[2.5rem]">
                  {record.totalClasses === 0 ? (
                    <span className="text-neutral-500">No classes recorded yet.</span>
                  ) : record.maxClassesTerm ? (
                    status.isEligible ? (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Safe zone. You can afford to miss {status.safeMissesRemaining} more {status.safeMissesRemaining === 1 ? 'class' : 'classes'} this term.
                      </span>
                    ) : (
                      <span className="text-rose-600 dark:text-rose-400">
                        Exam Eligibility at Risk! You've missed {status.missedSoFar} classes. The maximum allowed is {status.maxMissesAllowed}.
                      </span>
                    )
                  ) : (
                    status.safe ? (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        On track. You can afford to miss {status.safeMissesRemaining} more {status.safeMissesRemaining === 1 ? 'class' : 'classes'}.
                      </span>
                    ) : (
                      <span className="text-rose-600 dark:text-rose-400">
                        Danger zone! Attend the next {status.needToAttend} {status.needToAttend === 1 ? 'class' : 'classes'} to reach {record.targetPercentage}%.
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Counters */}
              <div className="grid grid-cols-2 gap-3 mt-auto">
                <div className="flex flex-col items-center bg-neutral-50 dark:bg-neutral-950 rounded-2xl p-2 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-2">Attended</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateAttendance(record.subjectName, 'attended', -1)} className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-lg font-bold w-6 text-center tabular-nums">{record.attendedClasses}</span>
                    <button onClick={() => updateAttendance(record.subjectName, 'attended', 1)} className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center bg-neutral-50 dark:bg-neutral-950 rounded-2xl p-2 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-2">Conducted</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateAttendance(record.subjectName, 'total', -1)} className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-lg font-bold w-6 text-center tabular-nums">
                      {record.totalClasses}{record.maxClassesTerm ? <span className="text-xs text-neutral-400">/{record.maxClassesTerm}</span> : ''}
                    </span>
                    <button onClick={() => updateAttendance(record.subjectName, 'total', 1)} className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
