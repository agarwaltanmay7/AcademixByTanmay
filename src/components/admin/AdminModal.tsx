import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import {
  X,
  ShieldCheck,
  Utensils,
  Calendar,
  Users,
  Award,
  Phone,
  Link,
  Plus,
  Trash2,
  CheckCircle2,
  Lock,
  RotateCcw,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';
import { sharedDataService, SharedCollegeData } from '../../services/dataService';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { ClassSession, CollegeHoliday, Examination } from '../../types';
import { getStoredAdminPassword, saveStoredAdminPassword } from '../../services/storage';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string>('');

  // Password Change Form State
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>('');
  const [newPasswordInput, setNewPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [passwordChangeError, setPasswordChangeError] = useState<string>('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string>('');

  const [activeAdminTab, setActiveAdminTab] = useState<
    'menus' | 'timetable' | 'groups' | 'exams' | 'holidays' | 'contacts' | 'config' | 'security'
  >('menus');

  const [sharedData, setSharedData] = useState<SharedCollegeData>(sharedDataService.getAllData());
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.y > 150 || info.velocity.y > 500) {
      onClose();
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stored = getStoredAdminPassword();
    const hasCustomPassword = localStorage.getItem('academix_admin_password') !== null;
    const isValid = enteredPin === stored;



    if (isValid) {
      setIsAuthenticated(true);
      setPinError('');
    } else {
      setPinError('Incorrect admin password. Please try again.');
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    const stored = getStoredAdminPassword();
    const hasCustomPassword = localStorage.getItem('academix_admin_password') !== null;
    const isCurrentValid = currentPasswordInput === stored;



    if (!isCurrentValid) {
      setPasswordChangeError('Current password is incorrect.');
      return;
    }

    if (!newPasswordInput || newPasswordInput.trim().length < 4) {
      setPasswordChangeError('New password must be at least 4 characters.');
      return;
    }

    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordChangeError('New password and confirmation do not match.');
      return;
    }

    saveStoredAdminPassword(newPasswordInput.trim());
    setPasswordChangeSuccess('Admin password updated successfully! Keep this password safe.');
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    notifySave('Admin password');
  };

  const notifySave = (label: string) => {
    setSaveSuccess(`${label} updated! All students will see changes immediately.`);
    setTimeout(() => setSaveSuccess(null), 3500);
  };

  const handleMenuItemChange = (
    menuIndex: number,
    slot: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    newItemsStr: string
  ) => {
    const updatedMenus = [...sharedData.menus];
    updatedMenus[menuIndex][slot] = newItemsStr.split('\n').filter((i) => i.trim().length > 0);
    sharedDataService.updateMenus(updatedMenus);
    setSharedData(sharedDataService.getAllData());
    notifySave('Menu');
  };

  const handleAddClass = (division: Division) => {
    const newClass: ClassSession = {
      id: 'cls-new-' + Date.now(),
      division,
      day: 'Monday',
      startTime: '09:30',
      endTime: '11:00',
      subject: 'New Academic Lecture',
      subjectCode: 'MBA-NEW',
      faculty: 'Dr. Faculty Member',
      classroom: 'L05',
      sessionType: 'Core Lecture'
    };
    const updated = [newClass, ...sharedData.timetable];
    sharedDataService.updateTimetable(updated);
    setSharedData(sharedDataService.getAllData());
    notifySave('Class timetable');
  };

  const handleDeleteClass = (id: string) => {
    const updated = sharedData.timetable.filter((c) => c.id !== id);
    sharedDataService.updateTimetable(updated);
    setSharedData(sharedDataService.getAllData());
    notifySave('Class removed');
  };

  const handleAddHoliday = () => {
    const newHol: CollegeHoliday = {
      id: 'hol-' + Date.now(),
      date: '2026-11-15',
      title: 'Special College Holiday',
      description: 'Declared holiday by administration.',
      type: 'Festival'
    };
    const updated = [...sharedData.holidays, newHol];
    sharedDataService.updateHolidays(updated);
    setSharedData(sharedDataService.getAllData());
    notifySave('Holiday calendar');
  };

  const handleDeleteHoliday = (id: string) => {
    const updated = sharedData.holidays.filter((h) => h.id !== id);
    sharedDataService.updateHolidays(updated);
    setSharedData(sharedDataService.getAllData());
    notifySave('Holiday deleted');
  };

  const handleAddExam = () => {
    const newEx: Examination = {
      id: 'ex-' + Date.now(),
      examName: 'Mid-Term Exam',
      subject: 'New Examination Subject',
      date: '2026-10-25',
      startTime: '10:00',
      endTime: '12:00',
      location: 'Exam Hall A',
      instructions: 'Standard exam rules apply.'
    };
    const updated = [...sharedData.examinations, newEx];
    sharedDataService.updateExaminations(updated);
    setSharedData(sharedDataService.getAllData());
    notifySave('Examination schedule');
  };

  const handleDeleteExam = (id: string) => {
    const updated = sharedData.examinations.filter((e) => e.id !== id);
    sharedDataService.updateExaminations(updated);
    setSharedData(sharedDataService.getAllData());
    notifySave('Exam deleted');
  };

  const handleResetCollegeData = () => {
    if (window.confirm('Reset all shared college data to default NMIMS sample state?')) {
      sharedDataService.resetToDefaultCollegeData();
      setSharedData(sharedDataService.getAllData());
      notifySave('Shared data restored to defaults');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/40 dark:bg-black/60 backdrop-blur-md"
          />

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
            className="relative w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] bg-white/60 dark:bg-neutral-950/60 backdrop-blur-3xl border border-white/50 dark:border-neutral-800/80 rounded-t-3xl sm:rounded-3xl p-4 sm:p-8 pb-safe sm:pb-8 shadow-2xl flex flex-col z-10 touch-pan-y"
          >
            <div className="w-12 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mb-4 sm:hidden shrink-0" />

            {/* Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-100 dark:border-neutral-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-neutral-950 dark:text-white">
                    Centralized College Data Manager
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    NMIMS Hyderabad · SBM Administration Console
                  </p>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {!isAuthenticated ? (
              <div className="py-12 flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 mb-4">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-1">
                  Passcode Required
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
                  Enter administration password to update menus, timetables, exams, and settings.
                </p>

                <form onSubmit={handlePinSubmit} className="w-full space-y-3">
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter Admin Password"
                      value={enteredPin}
                      onChange={(e) => setEnteredPin(e.target.value)}
                      autoFocus
                      className="w-full text-center px-10 py-2.5 rounded-xl text-sm font-mono tracking-widest bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {pinError && <p className="text-xs text-rose-600 font-medium">{pinError}</p>}

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer shadow-xs"
                  >
                    Authenticate & Unlock
                  </motion.button>
                </form>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-6 pr-1">
                {saveSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{saveSuccess}</span>
                  </motion.div>
                )}

                <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-2 border-b border-neutral-100 dark:border-neutral-800">
                  {[
                    { id: 'menus', label: 'Dining Menus', icon: Utensils },
                    { id: 'timetable', label: 'Division Timetables', icon: Calendar },
                    { id: 'groups', label: 'Student Groups', icon: Users },
                    { id: 'exams', label: 'Examinations', icon: Award },
                    { id: 'holidays', label: 'Holiday Calendar', icon: Calendar },
                    { id: 'contacts', label: 'Important Contacts', icon: Phone },
                    { id: 'config', label: 'Portal & Drive URLs', icon: Link },
                    { id: 'security', label: 'Admin Password', icon: KeyRound }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isSelected = activeAdminTab === tab.id;
                    return (
                      <motion.button
                        key={tab.id}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveAdminTab(tab.id as any)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* MENUS */}
                {activeAdminTab === 'menus' && (
                  <div className="space-y-6">
                    <div className="text-xs text-neutral-500">
                      Edit daily dining hall menu items (one dish per line). Changes update immediately for all student dashboards.
                    </div>

                    <div className="space-y-6">
                      {sharedData.menus.map((menu, mIdx) => (
                        <div
                          key={menu.id}
                          className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/20 space-y-4"
                        >
                          <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                            {menu.dayName}
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                            <div>
                              <label className="block font-semibold mb-1">Breakfast</label>
                              <textarea
                                rows={4}
                                defaultValue={menu.breakfast.join('\n')}
                                onBlur={(e) => handleMenuItemChange(mIdx, 'breakfast', e.target.value)}
                                className="w-full p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block font-semibold mb-1">Lunch</label>
                              <textarea
                                rows={4}
                                defaultValue={menu.lunch.join('\n')}
                                onBlur={(e) => handleMenuItemChange(mIdx, 'lunch', e.target.value)}
                                className="w-full p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block font-semibold mb-1">Snacks</label>
                              <textarea
                                rows={4}
                                defaultValue={menu.snacks.join('\n')}
                                onBlur={(e) => handleMenuItemChange(mIdx, 'snacks', e.target.value)}
                                className="w-full p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block font-semibold mb-1">Dinner</label>
                              <textarea
                                rows={4}
                                defaultValue={menu.dinner.join('\n')}
                                onBlur={(e) => handleMenuItemChange(mIdx, 'dinner', e.target.value)}
                                className="w-full p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TIMETABLE */}
                {activeAdminTab === 'timetable' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-neutral-500">
                        Manage classes across Divisions A–E.
                      </span>

                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleAddClass('E')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Class</span>
                      </motion.button>
                    </div>

                    <div className="space-y-2">
                      {sharedData.timetable.map((cls) => (
                        <div
                          key={cls.id}
                          className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-bold px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800">
                              Div {cls.division}
                            </span>
                            <span className="font-semibold text-neutral-900 dark:text-white">
                              {cls.day}
                            </span>
                            <span className="font-mono tabular-nums text-neutral-500">
                              {cls.startTime}–{cls.endTime}
                            </span>
                            <span className="font-medium truncate max-w-[180px]">{cls.subject}</span>
                            <span className="text-neutral-400">· {cls.classroom}</span>
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleDeleteClass(cls.id)}
                            className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                            title="Remove session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* GROUPS */}
                {activeAdminTab === 'groups' && (
                  <div className="space-y-4">
                    <div className="text-xs text-neutral-500">
                      Predefined assignment groups and team rosters for each division.
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sharedData.groups.map((grp) => (
                        <div
                          key={grp.id}
                          className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                            <span>
                              Division {grp.division} · {grp.groupName}
                            </span>
                            {grp.leader && (
                              <span className="font-normal text-neutral-500">Leader: {grp.leader}</span>
                            )}
                          </div>

                          <div className="text-xs text-neutral-600 dark:text-neutral-400">
                            {grp.members.join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* EXAMS */}
                {activeAdminTab === 'exams' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-neutral-500">
                        Schedule trimester mid-term & end-term exams.
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleAddExam}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Exam</span>
                      </motion.button>
                    </div>

                    <div className="space-y-2">
                      {sharedData.examinations.map((ex) => (
                        <div
                          key={ex.id}
                          className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                              {ex.subject} ({ex.examName})
                            </div>
                            <div className="text-neutral-500 font-mono">
                              {ex.date} · {ex.startTime}–{ex.endTime} · {ex.location}
                            </div>
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleDeleteExam(ex.id)}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* HOLIDAYS */}
                {activeAdminTab === 'holidays' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-neutral-500">
                        Official NMIMS holiday calendar with live countdown.
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleAddHoliday}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Holiday</span>
                      </motion.button>
                    </div>

                    <div className="space-y-2">
                      {sharedData.holidays.map((hol) => (
                        <div
                          key={hol.id}
                          className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <span className="font-bold text-neutral-900 dark:text-white mr-2">
                              {hol.title}
                            </span>
                            <span className="font-mono text-neutral-500">{hol.date}</span>
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleDeleteHoliday(hol.id)}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CONTACTS */}
                {activeAdminTab === 'contacts' && (
                  <div className="space-y-3">
                    <div className="text-xs text-neutral-500">
                      Campus emergency, medical, hostel warden, and faculty directories.
                    </div>

                    <div className="space-y-2">
                      {sharedData.contacts.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs flex items-center justify-between"
                        >
                          <div>
                            <div className="font-semibold">{c.name}</div>
                            <div className="text-neutral-500">
                              {c.designation} · {c.phoneNumber} · {c.email}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CONFIG (URLs & Bundle) */}
                {activeAdminTab === 'config' && (
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-semibold mb-1">
                        Study Material Google Drive URL (STUDY_MATERIAL_DRIVE_URL)
                      </label>
                      <input
                        type="url"
                        defaultValue={sharedData.studyMaterialDriveUrl}
                        onBlur={(e) => {
                          sharedDataService.updateStudyMaterialUrl(e.target.value);
                          notifySave('Drive URL');
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                      />
                    </div>

                    <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                      <h4 className="font-semibold mb-2">Centralized Database & Export</h4>
                      <p className="text-neutral-500 mb-3 leading-relaxed">
                        By default, shared data is managed through AcadeMIX's real-time browser synchronization layer. To bind directly to Supabase or Cloud SQL, provide <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env.example</code>.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleResetCollegeData}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Shared College Data to Default Sample</span>
                        </motion.button>

                        <motion.a
                          whileTap={{ scale: 0.95 }}
                          href="/academix-project.zip"
                          download="academix-project.zip"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer shadow-xs"
                        >
                          <span>Download AcadeMIX Deployment ZIP (.zip)</span>
                        </motion.a>
                      </div>
                    </div>
                  </div>
                )}

                {/* SECURITY (Admin Password Management) */}
                {activeAdminTab === 'security' && (
                  <div className="space-y-5 text-xs max-w-lg">
                    <div>
                      <h3 className="text-sm font-bold text-neutral-950 dark:text-white mb-1 flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                        <span>Change Admin Password</span>
                      </h3>
                      <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed">
                        Set a secure master password to protect this administrative console. Only coordinators with this password can modify dining menus, timetables, exams, holidays, and college links.
                      </p>
                    </div>

                    {passwordChangeSuccess && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2 font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{passwordChangeSuccess}</span>
                      </motion.div>
                    )}

                    {passwordChangeError && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 flex items-center gap-2 font-medium"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                        <span>{passwordChangeError}</span>
                      </motion.div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-4">
                      <div>
                        <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                          Current Admin Password
                        </label>
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          value={currentPasswordInput}
                          onChange={(e) => setCurrentPasswordInput(e.target.value)}
                          placeholder="Enter your current password"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400 text-xs"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                            New Password
                          </label>
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            placeholder="Min. 4 characters"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400 text-xs"
                            required
                          />
                        </div>

                        <div>
                          <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                            Confirm New Password
                          </label>
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={confirmPasswordInput}
                            onChange={(e) => setConfirmPasswordInput(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400 text-xs"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex items-center gap-2 cursor-pointer text-neutral-600 dark:text-neutral-400 select-none">
                          <input
                            type="checkbox"
                            checked={showNewPassword}
                            onChange={(e) => setShowNewPassword(e.target.checked)}
                            className="rounded border-neutral-300 text-neutral-900 focus:ring-0"
                          />
                          <span>Show password text</span>
                        </label>

                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer shadow-xs"
                        >
                          Save New Password
                        </button>
                      </div>
                    </form>

                    <div className="mt-6 p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-700/60 text-neutral-600 dark:text-neutral-400 space-y-1.5">
                      <div className="font-semibold text-neutral-950 dark:text-neutral-200">
                        Default Fallback:
                      </div>
                      <p className="leading-relaxed">
                        If no custom password is set, the default initial passcode is configured in <code>src/config/appConfig.ts</code> under <code>ADMIN_DEFAULT_PASSWORD</code> (currently <code>'admin'</code>).
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
