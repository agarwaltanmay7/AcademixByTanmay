import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Plus, Minus, ArrowUpDown, Download, History, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { AttendanceRecord } from '../../types';
import { sharedDataService } from '../../services/dataService';
import {
  getStoredAttendance,
  saveStoredAttendance,
  SUBJECT_LIMITS,
  resolveCanonicalSubjectName,
  exportAttendanceAndTasksAsCSV
} from '../../services/storage';
import { triggerHaptic } from '../../utils/haptics';
import { CloudSyncBanner } from '../common/CloudSyncBanner';
import { Division } from '../../config/appConfig';
import { isProductionSecurityLockEnabled } from '../../utils/security';

interface AttendanceViewProps {
  attendanceRecords?: AttendanceRecord[];
  onLogAttendance?: (subjectName: string, status: 'attended' | 'missed') => void;
  onUpdateAttendance?: (records: AttendanceRecord[]) => void;
  studentName?: string;
  nmimsEmail?: string;
  division?: Division | null;
  group?: string | null;
  onOpenAccountSettings?: () => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  attendanceRecords,
  onUpdateAttendance,
  studentName,
  nmimsEmail,
  division,
  group,
  onOpenAccountSettings
}) => {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [sortMode, setSortMode] = useState<'priority' | 'alphabetical'>('priority');
  const [expandedHistorySub, setExpandedHistorySub] = useState<string | null>(null);
  const [showPinCheckIn, setShowPinCheckIn] = useState<boolean>(false);
  const [selectedPinSubject, setSelectedPinSubject] = useState<string>('Financial Accounting & Analysis');
  const [enteredClassroomPin, setEnteredClassroomPin] = useState<string>('');
  const [pinFeedback, setPinFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleDownloadCsv = () => {
    triggerHaptic('success');
    const csvStr = exportAttendanceAndTasksAsCSV();
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AcadeMIX_Attendance_Report_${todayIso}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const stored =
      attendanceRecords && attendanceRecords.length > 0
        ? attendanceRecords
        : getStoredAttendance();
    const timetable = sharedDataService.getTimetable();

    const EXCLUDED_SUBJECTS = new Set(['Placement Activity']);

    const uniqueSubjects = new Set(
      timetable
        .filter((t) => !t.isPlacementActivity && !EXCLUDED_SUBJECTS.has(t.subject))
        .map((t) => resolveCanonicalSubjectName(t.subject))
        .filter(Boolean)
    );

    Object.keys(SUBJECT_LIMITS).forEach((sub) => uniqueSubjects.add(sub));

    const normalizedMap = new Map<string, AttendanceRecord>();
    stored.forEach((rec) => {
      const canonical = resolveCanonicalSubjectName(rec.subjectName);
      if (!canonical || EXCLUDED_SUBJECTS.has(canonical)) return;
      const prev = normalizedMap.get(canonical);
      if (prev) {
        normalizedMap.set(canonical, {
          ...prev,
          attendedClasses: Math.max(prev.attendedClasses, rec.attendedClasses),
          totalClasses: Math.max(prev.totalClasses, rec.totalClasses)
        });
      } else {
        normalizedMap.set(canonical, {
          ...rec,
          subjectName: canonical
        });
      }
    });

    const merged: AttendanceRecord[] = Array.from(uniqueSubjects).map((sub) => {
      const existing = normalizedMap.get(sub);
      const limits = SUBJECT_LIMITS[sub];

      if (existing) {
        if (
          limits &&
          (existing.maxClassesTerm !== limits.maxClasses ||
            existing.credits !== limits.credits)
        ) {
          return {
            ...existing,
            maxClassesTerm: limits.maxClasses,
            credits: limits.credits,
            targetPercentage: 80
          };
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

    normalizedMap.forEach((rec, sub) => {
      if (!merged.find((m) => m.subjectName === sub)) {
        merged.push(rec);
      }
    });

    setAttendance(merged);
    const currentSerialized = JSON.stringify(attendanceRecords || []);
    const mergedSerialized = JSON.stringify(merged);
    if (currentSerialized !== mergedSerialized) {
      saveStoredAttendance(merged);
      if (onUpdateAttendance) {
        onUpdateAttendance(merged);
      }
    }
  }, [attendanceRecords]);

  const updateAttendance = (
    subjectName: string,
    field: 'attended' | 'total',
    change: number
  ) => {
    triggerHaptic('light');
    const now = new Date();
    const dateIso = now.toISOString().slice(0, 10);
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setAttendance((prev) => {
      const updated = prev.map((record) => {
        if (record.subjectName === subjectName) {
          let newAttended = record.attendedClasses;
          let newTotal = record.totalClasses;

          if (field === 'attended') {
            newAttended = Math.max(0, record.attendedClasses + change);
            if (newAttended > newTotal) newTotal = newAttended;
          } else {
            newTotal = Math.max(0, record.totalClasses + change);
            if (newAttended > newTotal) newAttended = newTotal;
          }

          if (record.maxClassesTerm && newTotal > record.maxClassesTerm) {
            newTotal = record.maxClassesTerm;
            if (newAttended > newTotal) newAttended = newTotal;
          }

          let nextHistory = Array.isArray(record.history) ? [...record.history] : [];
          let nextLastMarked = record.lastMarkedDate;
          if (change > 0) {
            nextLastMarked = dateIso;
            nextHistory = [
              {
                id: `att-${Date.now()}`,
                date: dateIso,
                time: timeStr,
                status: field === 'attended' ? ('attended' as const) : ('missed' as const)
              },
              ...nextHistory
            ].slice(0, 30);
          }

          return {
            ...record,
            attendedClasses: newAttended,
            totalClasses: newTotal,
            lastMarkedDate: nextLastMarked,
            history: nextHistory
          };
        }
        return record;
      });
      saveStoredAttendance(updated);
      if (onUpdateAttendance) {
        onUpdateAttendance(updated);
      }
      return updated;
    });
  };

  const calculateStatus = (record: AttendanceRecord) => {
    const percent =
      record.totalClasses === 0
        ? 100
        : Math.round((record.attendedClasses / record.totalClasses) * 100);
    const target = record.targetPercentage; // 80%

    if (record.maxClassesTerm) {
      const requiredToPass = Math.ceil(record.maxClassesTerm * (target / 100));
      const maxMissesAllowed = record.maxClassesTerm - requiredToPass;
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
      const canMiss = Math.floor(
        (record.attendedClasses * 100) / target - record.totalClasses
      );
      let needToAttend = 0;
      if (percent < target) {
        needToAttend = Math.ceil(
          (record.totalClasses * (target / 100) - record.attendedClasses) /
            (1 - target / 100)
        );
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

  // Summary metrics across all subjects
  const summaryStats = useMemo(() => {
    let totalAttended = 0;
    let totalHeld = 0;
    let atRiskCount = 0;
    let activeSubjectsCount = 0;

    attendance.forEach((rec) => {
      totalAttended += rec.attendedClasses;
      totalHeld += rec.totalClasses;
      if (rec.totalClasses > 0) {
        activeSubjectsCount++;
        const st = calculateStatus(rec);
        if (!st.safe) atRiskCount++;
      }
    });

    const overallPercent =
      totalHeld === 0 ? 100 : Math.round((totalAttended / totalHeld) * 100);

    return {
      overallPercent,
      totalAttended,
      totalHeld,
      atRiskCount,
      activeSubjectsCount
    };
  }, [attendance]);

  // Priority sorting: At-Risk (< 80%) first, then subjects with logged classes, then alphabetical
  const sortedAttendance = useMemo(() => {
    const list = [...attendance];
    if (sortMode === 'alphabetical') {
      return list.sort((a, b) => a.subjectName.localeCompare(b.subjectName));
    }
    return list.sort((a, b) => {
      const stA = calculateStatus(a);
      const stB = calculateStatus(b);

      const riskA = a.totalClasses > 0 && !stA.safe ? 1 : 0;
      const riskB = b.totalClasses > 0 && !stB.safe ? 1 : 0;
      if (riskA !== riskB) return riskB - riskA;

      const activeA = a.totalClasses > 0 ? 1 : 0;
      const activeB = b.totalClasses > 0 ? 1 : 0;
      if (activeA !== activeB) return activeB - activeA;

      if (a.totalClasses > 0 && b.totalClasses > 0 && stA.percent !== stB.percent) {
        return stA.percent - stB.percent;
      }

      return a.subjectName.localeCompare(b.subjectName);
    });
  }, [attendance, sortMode]);

  return (
    <div className="space-y-6 pb-20">
      {/* Cross-Device Cloud Account Sync Banner */}
      <CloudSyncBanner
        studentName={studentName}
        nmimsEmail={nmimsEmail}
        division={division}
        group={group}
        contextLabel="Attendance Records"
        onOpenAccountSettings={onOpenAccountSettings}
      />

      {/* Top Header & Term Eligibility Summary Bar */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
              NMIMS End-Term Eligibility · 80% Mandatory Threshold
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white font-display">
              Attendance Tracker
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShowPinCheckIn((prev) => !prev);
                setPinFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                showPinCheckIn
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
              }`}
              title="Verify live classroom attendance using the 4-digit Faculty PIN projected in class"
            >
              <QrCode className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
              <span>Verify Class PIN</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
              title="Download your Attendance & Tasks report as a CSV spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV Report</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSortMode((prev) =>
                  prev === 'priority' ? 'alphabetical' : 'priority'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500" />
              <span>
                Sort: {sortMode === 'priority' ? 'At-Risk & Active First' : 'A–Z Subject'}
              </span>
            </button>
          </div>
        </div>

        {/* LIVE CLASSROOM 4-DIGIT FACULTY PIN VERIFICATION DRAWER */}
        {showPinCheckIn && (
          <div className="mt-4 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-700/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-bold text-rose-700 dark:text-rose-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SVKM Anti-Proxy Classroom Verification · 60-Sec Rotating PIN</span>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Enter the 4-digit rotating PIN displayed on your professor&apos;s projector to mark verified SAP attendance.
                </p>
              </div>
              {!isProductionSecurityLockEnabled() ? (
                <button
                  type="button"
                  onClick={() => {
                    const live = sharedDataService.computeLiveClassroomPin(selectedPinSubject);
                    setEnteredClassroomPin(live.pin);
                    setPinFeedback(null);
                  }}
                  className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer self-start sm:self-auto"
                >
                  Sandbox Demo: Auto-Fill Projector PIN ({sharedDataService.computeLiveClassroomPin(selectedPinSubject).pin})
                </button>
              ) : (
                <span className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 self-start sm:self-auto">
                  Production Lock Active · Read 4-Digit PIN from Faculty Projector
                </span>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const isValid = sharedDataService.verifyLiveClassroomPin(
                  selectedPinSubject,
                  enteredClassroomPin
                );
                if (!isValid) {
                  triggerHaptic('medium');
                  setPinFeedback({
                    type: 'error',
                    text: 'Invalid or expired 60-second PIN. Check the classroom projector or tap Auto-Fill above.'
                  });
                  return;
                }
                triggerHaptic('success');
                updateAttendance(selectedPinSubject, 'attended', 1);
                setEnteredClassroomPin('');
                setPinFeedback({
                  type: 'success',
                  text: `Verified! Attendance logged for ${selectedPinSubject} (${studentName || 'Student'} · Div ${division || 'E'}).`
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"
            >
              <select
                value={selectedPinSubject}
                onChange={(e) => {
                  setSelectedPinSubject(e.target.value);
                  setPinFeedback(null);
                }}
                className="px-3 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 font-semibold focus:outline-none"
              >
                {attendance.map((rec) => (
                  <option key={rec.subjectName} value={rec.subjectName}>
                    {rec.subjectName}
                  </option>
                ))}
              </select>

              <input
                type="text"
                maxLength={4}
                value={enteredClassroomPin}
                onChange={(e) => setEnteredClassroomPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4-Digit PIN (e.g. 4829)"
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 font-mono font-bold tracking-widest text-center focus:outline-none"
              />

              <button
                type="submit"
                disabled={enteredClassroomPin.length !== 4}
                className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold transition-colors cursor-pointer disabled:opacity-40"
              >
                Verify &amp; Log Present
              </button>
            </form>

            {pinFeedback && (
              <p
                className={`text-xs font-medium ${
                  pinFeedback.type === 'success'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {pinFeedback.text}
              </p>
            )}
          </div>
        )}

        {/* Unboxed Tabular Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
          <div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Overall Attendance
            </div>
            <div
              className={`text-2xl font-bold font-mono tabular-nums mt-0.5 ${
                summaryStats.overallPercent >= 80
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {summaryStats.overallPercent}%
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Sessions Logged
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-neutral-950 dark:text-white mt-0.5">
              {summaryStats.totalAttended}
              <span className="text-sm font-normal text-neutral-400">
                /{summaryStats.totalHeld}
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Subjects Below 80%
            </div>
            <div
              className={`text-2xl font-bold font-mono tabular-nums mt-0.5 ${
                summaryStats.atRiskCount > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-neutral-950 dark:text-white'
              }`}
            >
              {summaryStats.atRiskCount}
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Active Courses
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-neutral-950 dark:text-white mt-0.5">
              {summaryStats.activeSubjectsCount}
              <span className="text-sm font-normal text-neutral-400">
                /{attendance.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedAttendance.map((record) => {
          const status = calculateStatus(record);
          const isAtRisk = record.totalClasses > 0 && !status.safe;

          return (
            <motion.div
              key={record.subjectName}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white dark:bg-neutral-900 border rounded-2xl p-5 flex flex-col justify-between transition-colors ${
                isAtRisk
                  ? 'border-rose-300 dark:border-rose-900/70'
                  : 'border-neutral-200/80 dark:border-neutral-800'
              }`}
            >
              <div>
                <div className="flex justify-between items-start gap-3 mb-3">
                  <div className="min-w-0">
                    {record.maxClassesTerm && (
                      <div className="text-[11px] font-mono tabular-nums text-neutral-500 dark:text-neutral-400 mb-1">
                        {record.credits} Credits · {record.maxClassesTerm} Sessions Term
                      </div>
                    )}
                    <h3 className="font-bold text-base text-neutral-950 dark:text-neutral-100 leading-snug font-display">
                      {record.subjectName}
                    </h3>
                  </div>

                  {/* Radial Ring */}
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg className="w-14 h-14 transform -rotate-90">
                      <circle
                        cx="28"
                        cy="28"
                        r="24"
                        stroke="currentColor"
                        strokeWidth="4.5"
                        fill="transparent"
                        className="text-neutral-100 dark:text-neutral-800"
                      />
                      <motion.circle
                        cx="28"
                        cy="28"
                        r="24"
                        stroke="currentColor"
                        strokeWidth="4.5"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 24}
                        initial={{ strokeDashoffset: 2 * Math.PI * 24 }}
                        animate={{
                          strokeDashoffset:
                            2 * Math.PI * 24 -
                            (Math.min(100, status.percent) / 100) * (2 * Math.PI * 24)
                        }}
                        transition={{ duration: 0.9, type: 'spring', bounce: 0 }}
                        className={status.safe ? 'text-emerald-500' : 'text-rose-500'}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-xs font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
                      {status.percent}%
                    </span>
                  </div>
                </div>

                {/* Eligibility Insight & Marked Today Indicator */}
                <div className="text-xs font-medium mb-4 min-h-[2.25rem] space-y-1.5">
                  <div>
                    {record.totalClasses === 0 ? (
                      <span className="text-neutral-400 dark:text-neutral-500">
                        No sessions logged yet · Max {record.maxClassesTerm ? Math.floor(record.maxClassesTerm * 0.2) : 4} misses allowed
                      </span>
                    ) : record.maxClassesTerm ? (
                      status.isEligible ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Eligible · {status.safeMissesRemaining} safe{' '}
                          {status.safeMissesRemaining === 1 ? 'miss' : 'misses'} remaining this term
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 font-semibold">
                          Eligibility Alert · Missed {status.missedSoFar} of {status.maxMissesAllowed} max allowed
                        </span>
                      )
                    ) : status.safe ? (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        On track · {status.safeMissesRemaining} safe{' '}
                        {status.safeMissesRemaining === 1 ? 'miss' : 'misses'} buffer
                      </span>
                    ) : (
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">
                        Attend next {status.needToAttend}{' '}
                        {status.needToAttend === 1 ? 'session' : 'sessions'} to reach {record.targetPercentage}%
                      </span>
                    )}
                  </div>

                  {/* Marked Today & Session History Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    {record.lastMarkedDate === todayIso ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Marked Today</span>
                      </span>
                    ) : record.lastMarkedDate ? (
                      <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                        Last logged: {record.lastMarkedDate}
                      </span>
                    ) : (
                      <span />
                    )}

                    {record.history && record.history.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedHistorySub((prev) =>
                            prev === record.subjectName ? null : record.subjectName
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                      >
                        <History className="w-3 h-3" />
                        <span>
                          {expandedHistorySub === record.subjectName
                            ? 'Hide Log'
                            : `History (${record.history.length})`}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Expandable Session History Log */}
                  {expandedHistorySub === record.subjectName &&
                    record.history &&
                    record.history.length > 0 && (
                      <div className="mt-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/70 dark:border-neutral-800 max-h-32 overflow-y-auto space-y-1">
                        {record.history.slice(0, 8).map((entry) => (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between text-[11px] font-mono"
                          >
                            <span className="text-neutral-600 dark:text-neutral-400">
                              {entry.date} · {entry.time}
                            </span>
                            <span
                              className={
                                entry.status === 'attended'
                                  ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                                  : 'text-rose-600 dark:text-rose-400 font-bold'
                              }
                            >
                              {entry.status === 'attended' ? 'Present (+1)' : 'Missed'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              </div>

              {/* Counters */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
                <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-950 rounded-xl px-2.5 sm:px-3 py-2 border border-neutral-200/60 dark:border-neutral-800">
                  <span className="text-[11px] text-neutral-500 font-medium">Attended</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateAttendance(record.subjectName, 'attended', -1)}
                      aria-label={`Decrease attended classes for ${record.subjectName}`}
                      className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all cursor-pointer active:scale-90 shadow-2xs"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-bold font-mono tabular-nums w-6 text-center">
                      {record.attendedClasses}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateAttendance(record.subjectName, 'attended', 1)}
                      aria-label={`Increase attended classes for ${record.subjectName}`}
                      className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all cursor-pointer active:scale-90 shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-950 rounded-xl px-2.5 sm:px-3 py-2 border border-neutral-200/60 dark:border-neutral-800">
                  <span className="text-[11px] text-neutral-500 font-medium">Total</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateAttendance(record.subjectName, 'total', -1)}
                      aria-label={`Decrease total classes for ${record.subjectName}`}
                      className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all cursor-pointer active:scale-90 shadow-2xs"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-bold font-mono tabular-nums w-6 text-center">
                      {record.totalClasses}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateAttendance(record.subjectName, 'total', 1)}
                      aria-label={`Increase total classes for ${record.subjectName}`}
                      className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all cursor-pointer active:scale-90 shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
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
