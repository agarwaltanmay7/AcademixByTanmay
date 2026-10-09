import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import {
  X,
  Sun,
  Moon,
  Laptop,
  Download,
  Upload,
  RotateCcw,
  Clock,
  Layers,
  Users,
  Check,
  AlertTriangle,
  ShieldCheck,
  Briefcase
} from 'lucide-react';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { TimePeriod, NmimsVerifiedUser } from '../../types';
import {
  exportUserDataAsJSON,
  restoreUserDataFromJSON,
  resetAcadeMIXUserData
} from '../../services/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: 'light' | 'dark' | 'system';
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  currentDivision: Division;
  onDivisionChange: (div: Division) => void;
  currentGroup: string;
  onGroupChange: (group: string) => void;
  studentName?: string;
  onStudentNameChange: (name: string) => void;
  simulatedTimePeriod: TimePeriod | 'live';
  onSimulatedTimeChange: (period: TimePeriod | 'live') => void;
  onResetComplete: () => void;
  onRestoreSuccess: () => void;
  availableGroups: string[];
  groupMembers?: string[];
  onRerunOnboarding?: () => void;
  onOpenAdmin?: () => void;
  onOpenPlaceCom?: () => void;
  nmimsUser?: NmimsVerifiedUser | null;
  onSignOutNmimsUser?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onThemeChange,
  currentDivision,
  onDivisionChange,
  currentGroup,
  onGroupChange,
  studentName,
  onStudentNameChange,
  simulatedTimePeriod,
  onSimulatedTimeChange,
  onResetComplete,
  onRestoreSuccess,
  availableGroups,
  groupMembers,
  onRerunOnboarding,
  onOpenAdmin,
  onOpenPlaceCom,
  nmimsUser,
  onSignOutNmimsUser
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState<{ message: string; isError: boolean } | null>(null);

  // Direct manipulation drag-to-dismiss handler
  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.y > 130 || info.velocity.y > 450) {
      onClose();
    }
  };

  const handleExportBackup = () => {
    const jsonStr = exportUserDataAsJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `academix_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = restoreUserDataFromJSON(content);
      if (res.success) {
        setRestoreStatus({ message: 'Backup restored successfully!', isError: false });
        setTimeout(() => {
          onRestoreSuccess();
          onClose();
        }, 800);
      } else {
        setRestoreStatus({ message: res.message, isError: true });
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmReset = () => {
    resetAcadeMIXUserData();
    setShowResetConfirm(false);
    onResetComplete();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          {/* Fluid Backdrop Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/40 dark:bg-black/60 backdrop-blur-md"
          />

          {/* Fluid Direct-Manipulation Sheet/Modal */}
          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.7 }}
            onDragEnd={handleDragEnd}
            initial={{ opacity: 0, y: 32, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 48, scale: 0.96 }}
            transition={{
              type: 'spring',
              damping: 26,
              stiffness: 280,
              mass: 0.8
            }}
            className="relative w-full max-w-xl max-h-[92vh] sm:max-h-[88vh] bg-white/60 dark:bg-neutral-950/60 backdrop-blur-3xl border border-white/50 dark:border-neutral-800/80 rounded-t-3xl sm:rounded-3xl p-4 sm:p-8 pb-safe sm:pb-8 shadow-2xl overflow-y-auto z-10 touch-pan-y"
          >
            {/* Grab handle indicator for touch physics */}
            <div className="w-12 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mb-4 sm:hidden shrink-0" />

            {/* Header */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-100 dark:border-neutral-800">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
                  Settings & Preferences
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Personalize your AcadeMIX student environment
                </p>
              </div>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="space-y-6 text-sm">
              {/* NMIMS VERIFIED ACCOUNT STATUS */}
              {nmimsUser && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-900/60 flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                          {nmimsUser.email}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          Verified
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 capitalize truncate">
                        {nmimsUser.name ? `${nmimsUser.name} · ` : ''}{nmimsUser.role} · NMIMS Institutional Access
                      </p>
                    </div>
                  </div>
                  {onSignOutNmimsUser && (
                    <button
                      type="button"
                      onClick={onSignOutNmimsUser}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 transition-colors shrink-0 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  )}
                </div>
              )}

              {/* 1. APPEARANCE */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                  Appearance
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'System', icon: Laptop }
                  ].map((mode) => {
                    const Icon = mode.icon;
                    const isSelected = currentTheme === mode.id;
                    return (
                      <motion.button
                        key={mode.id}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onThemeChange(mode.id as any)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs font-semibold'
                            : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700/60'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{mode.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 2. DIVISION & GROUP */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                    Change Division
                  </label>
                  <div className="grid grid-cols-5 gap-1">
                    {APP_CONFIG.DIVISIONS.map((div) => (
                      <motion.button
                        key={div}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => onDivisionChange(div)}
                        className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          currentDivision === div
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs'
                            : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        {div}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                    Change Group
                  </label>
                  <select
                    value={currentGroup}
                    onChange={(e) => onGroupChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                  >
                    {availableGroups.map((grp) => (
                      <option key={grp} value={grp}>
                        {grp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 3. STUDENT NAME IDENTIFIER */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                  Your Name (Personalized Context)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tanmay Agarwal"
                  value={studentName || ''}
                  onChange={(e) => onStudentNameChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400"
                />

                {/* Quick-select from official group roster */}
                {groupMembers && groupMembers.length > 0 && (
                  <div className="mt-3">
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-1.5 font-medium">
                      Select directly from {currentGroup} team roster:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {groupMembers.map((m) => {
                        const isCurrent = studentName === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => onStudentNameChange(m)}
                            className={`px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer border ${
                              isCurrent
                                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-transparent font-semibold shadow-2xs'
                                : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-neutral-400'
                            }`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {onRerunOnboarding && (
                  <button
                    type="button"
                    onClick={onRerunOnboarding}
                    className="mt-3 text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Change Division &amp; Group via Setup Wizard</span>
                    <span>→</span>
                  </button>
                )}
              </div>

              {/* 4. DYNAMIC TIME SIMULATOR */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Day Phase Preview
                  </label>
                  <span className="text-[11px] text-neutral-400">
                    Fluid time transitions
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {[
                    { id: 'live', label: 'Live Time' },
                    { id: 'morning', label: 'Morning' },
                    { id: 'noon', label: 'Noon' },
                    { id: 'evening', label: 'Evening' },
                    { id: 'night', label: 'Night' }
                  ].map((phase) => (
                    <motion.button
                      key={phase.id}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onSimulatedTimeChange(phase.id as TimePeriod | 'live')}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border text-center transition-colors cursor-pointer ${
                        simulatedTimePeriod === phase.id
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs font-semibold'
                          : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700/60'
                      }`}
                    >
                      {phase.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* 5. BACKUP & RESTORE PREFERENCES */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                  Backup & Restore Preferences
                </label>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3">
                  Export or restore your personal student preferences and tasks as a JSON file.
                </p>

                <div className="flex flex-wrap gap-2">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON Backup</span>
                  </motion.button>

                  <label className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Restore JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {restoreStatus && (
                  <p
                    className={`text-xs mt-2 ${
                      restoreStatus.isError ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {restoreStatus.message}
                  </p>
                )}
              </div>

              {/* 6. COMMITTEES & ADMIN CONSOLES */}
              {onOpenPlaceCom && (
                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Placement Committee (PlaceCom)
                      </label>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        Delegated access for student PlaceCom coordinators to schedule drives, deadlines & SPOCs.
                      </p>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        onClose();
                        onOpenPlaceCom();
                      }}
                      className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer shrink-0 ml-3"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>PlaceCom Portal</span>
                    </motion.button>
                  </div>
                </div>
              )}

              {onOpenAdmin && (
                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        College Administration
                      </label>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        Manage dining menus, division timetables, exams, and broadcast live to all students.
                      </p>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={onOpenAdmin}
                      className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold shadow-xs cursor-pointer shrink-0 ml-3"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Admin Console</span>
                    </motion.button>
                  </div>
                </div>
              )}

              {/* 7. RESET ACADEMIX */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                  Reset AcadeMIX
                </label>

                {!showResetConfirm ? (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setShowResetConfirm(true)}
                    className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset User Preferences & Return to Onboarding</span>
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 space-y-3"
                  >
                    <div className="flex items-start gap-2 text-rose-900 dark:text-rose-200 text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                      <div>
                        <strong className="font-semibold">Reset AcadeMIX?</strong>
                        <p className="mt-1 leading-relaxed">
                          This will remove your local division preference, group assignment, personal tasks, and return you to the landing onboarding screen. Centralized college timetables and menus will remain intact.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setShowResetConfirm(false)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleConfirmReset}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
                      >
                        Yes, Reset
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
