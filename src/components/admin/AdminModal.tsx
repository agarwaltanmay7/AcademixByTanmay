import React, { useState, useEffect } from 'react';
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
  AlertCircle,
  Cloud,
  CloudCheck,
  LogIn,
  LogOut,
  Sparkles,
  Clock,
  MapPin,
  BookOpen,
  Pencil,
  ExternalLink
} from 'lucide-react';
import { sharedDataService, SharedCollegeData } from '../../services/dataService';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { ClassSession, CollegeHoliday, Examination, ClubActivity } from '../../types';
import { getStoredAdminPassword, saveStoredAdminPassword } from '../../services/storage';
import { auth, signInAdminWithGoogle, signOutAdmin } from '../../services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string>('');
  const [googleAuthError, setGoogleAuthError] = useState<string>('');

  // Firebase Admin Google Authentication
  const [adminUser, setAdminUser] = useState<User | null>(() => auth.currentUser);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<string | null>(null);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAdminUser(user);
      if (user && user.email === 'agarwaltanmay7@gmail.com') {
        setIsAuthenticated(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Password Change Form State
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>('');
  const [newPasswordInput, setNewPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [passwordChangeError, setPasswordChangeError] = useState<string>('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string>('');

  // Examination Creation Form State
  const [isAddingExam, setIsAddingExam] = useState<boolean>(false);
  const [examSubject, setExamSubject] = useState<string>('');
  const [examName, setExamName] = useState<string>('Mid-Term Exam');
  const [examDate, setExamDate] = useState<string>('');
  const [examStartTime, setExamStartTime] = useState<string>('10:00');
  const [examEndTime, setExamEndTime] = useState<string>('12:00');
  const [examLocation, setExamLocation] = useState<string>('Auditorium / Exam Hall B');
  const [examInstructions, setExamInstructions] = useState<string>('');
  const [examFormError, setExamFormError] = useState<string>('');
  const [isExamSubmitting, setIsExamSubmitting] = useState<boolean>(false);

  // Class / Timetable Form State
  const [isAddingClass, setIsAddingClass] = useState<boolean>(false);
  const [classDivision, setClassDivision] = useState<Division>('E');
  const [classDay, setClassDay] = useState<string>('Monday');
  const [classSubject, setClassSubject] = useState<string>('');
  const [classSubjectCode, setClassSubjectCode] = useState<string>('');
  const [classFaculty, setClassFaculty] = useState<string>('');
  const [classRoom, setClassRoom] = useState<string>('L05');
  const [classStartTime, setClassStartTime] = useState<string>('09:30');
  const [classEndTime, setClassEndTime] = useState<string>('11:00');
  const [classSessionType, setClassSessionType] = useState<string>('Core Lecture');
  const [classFormError, setClassFormError] = useState<string>('');
  const [isClassSubmitting, setIsClassSubmitting] = useState<boolean>(false);
  const [timetableFilterDiv, setTimetableFilterDiv] = useState<Division | 'ALL'>('ALL');

  // Holiday Form State
  const [isAddingHoliday, setIsAddingHoliday] = useState<boolean>(false);
  const [holidayTitle, setHolidayTitle] = useState<string>('');
  const [holidayDate, setHolidayDate] = useState<string>('');
  const [holidayType, setHolidayType] = useState<'Festival' | 'National' | 'Term Break'>('Festival');
  const [holidayDescription, setHolidayDescription] = useState<string>('');
  const [holidayFormError, setHolidayFormError] = useState<string>('');
  const [isHolidaySubmitting, setIsHolidaySubmitting] = useState<boolean>(false);

  // Clubs & Committees Events Form State
  const [isAddingActivity, setIsAddingActivity] = useState<boolean>(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [activityTitle, setActivityTitle] = useState<string>('');
  const [activityClubName, setActivityClubName] = useState<string>('FinVest - Finance & Investment Club');
  const [activityDate, setActivityDate] = useState<string>('');
  const [activityTime, setActivityTime] = useState<string>('17:30 - 19:00');
  const [activityLocation, setActivityLocation] = useState<string>('Auditorium');
  const [activityDescription, setActivityDescription] = useState<string>('');
  const [activityRegLink, setActivityRegLink] = useState<string>('');
  const [activityIsImportant, setActivityIsImportant] = useState<boolean>(false);
  const [activityFormError, setActivityFormError] = useState<string>('');
  const [isActivitySubmitting, setIsActivitySubmitting] = useState<boolean>(false);

  const [activeAdminTab, setActiveAdminTab] = useState<
    'menus' | 'timetable' | 'groups' | 'clubs' | 'exams' | 'holidays' | 'contacts' | 'config' | 'security'
  >('menus');

  const [sharedData, setSharedData] = useState<SharedCollegeData>(sharedDataService.getAllData());
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = sharedDataService.subscribe(() => {
      setSharedData(sharedDataService.getAllData());
    });
    return () => unsubscribe();
  }, []);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.y > 150 || info.velocity.y > 500) {
      onClose();
    }
  };

  const handleGoogleAdminLogin = async () => {
    setIsAuthLoading(true);
    setGoogleAuthError('');
    try {
      const res = await signInAdminWithGoogle();
      if (res.user && res.user.email === 'agarwaltanmay7@gmail.com') {
        setIsAuthenticated(true);
        notifySave('Admin Google Account connected');
      } else {
        setGoogleAuthError(`Signed in as ${res.user.email}. Master admin permission requires agarwaltanmay7@gmail.com`);
      }
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
        setGoogleAuthError(`Domain "${window.location.hostname}" is not authorized yet in Firebase. Please add "${window.location.hostname}" to your Firebase Console under Authentication > Settings > Authorized domains.`);
      } else {
        setGoogleAuthError(err?.message || 'Google authentication failed');
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleAdminLogout = async () => {
    try {
      await signOutAdmin();
      setAdminUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const ensureCloudAuth = async (): Promise<boolean> => {
    if (auth.currentUser && auth.currentUser.email === 'agarwaltanmay7@gmail.com') {
      return true;
    }
    try {
      setIsAuthLoading(true);
      const res = await signInAdminWithGoogle();
      if (res.user && res.user.email === 'agarwaltanmay7@gmail.com') {
        setAdminUser(res.user);
        return true;
      } else {
        setCloudSyncError(`Signed in with ${res.user.email}. Admin cloud changes require agarwaltanmay7@gmail.com`);
        return false;
      }
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
        setCloudSyncError(`Domain "${window.location.hostname}" is not in Firebase Authorized Domains. Add it in Firebase Console > Authentication > Settings > Authorized domains.`);
      } else {
        setCloudSyncError(err?.message || 'Please connect your Google Admin account (agarwaltanmay7@gmail.com) to save to cloud.');
      }
      return false;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stored = getStoredAdminPassword();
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
    setTimeout(() => setSaveSuccess(null), 4000);
  };

  const handleMenuItemChange = async (
    menuIndex: number,
    slot: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    newItemsStr: string
  ) => {
    const updatedMenus = [...sharedData.menus];
    updatedMenus[menuIndex][slot] = newItemsStr.split('\n').filter((i) => i.trim().length > 0);
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateMenus(updatedMenus);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave('Menu (Synced live to all students)');
      } else {
        notifySave('Menu saved locally');
      }
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error updating menu in cloud');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Class / Timetable Form Handlers
  const handleOpenAddClass = (defaultDiv?: Division) => {
    setClassFormError('');
    setClassSubject('');
    setClassSubjectCode('');
    setClassFaculty('');
    setClassRoom('L05');
    setClassStartTime('09:30');
    setClassEndTime('11:00');
    setClassSessionType('Core Lecture');
    if (defaultDiv) {
      setClassDivision(defaultDiv);
    } else if (timetableFilterDiv !== 'ALL') {
      setClassDivision(timetableFilterDiv);
    }
    setIsAddingClass(true);
  };

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classSubject.trim()) {
      setClassFormError('Please enter the Subject name.');
      return;
    }
    if (!classFaculty.trim()) {
      setClassFormError('Please enter the Faculty name.');
      return;
    }
    if (!classRoom.trim()) {
      setClassFormError('Please enter the Classroom / Hall.');
      return;
    }
    if (!classStartTime || !classEndTime) {
      setClassFormError('Please specify both Start Time and End Time.');
      return;
    }

    const newClass: ClassSession = {
      id: 'cls-' + Date.now(),
      division: classDivision,
      day: classDay,
      startTime: classStartTime,
      endTime: classEndTime,
      subject: classSubject.trim(),
      subjectCode: classSubjectCode.trim() || classSubject.trim().slice(0, 4).toUpperCase(),
      faculty: classFaculty.trim(),
      classroom: classRoom.trim(),
      sessionType: classSessionType
    };

    setIsClassSubmitting(true);
    setClassFormError('');

    const updated = [newClass, ...sharedData.timetable];
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateTimetable(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Class '${newClass.subject}' (Div ${newClass.division}) added & broadcasted!`);
      } else {
        notifySave(`Class '${newClass.subject}' saved locally`);
      }
      setIsAddingClass(false);
      setClassSubject('');
      setClassFaculty('');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error adding class');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsClassSubmitting(false);
    }
  };

  const handleDeleteClass = async (id: string, subjectName?: string) => {
    const updated = sharedData.timetable.filter((c) => c.id !== id);
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateTimetable(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Class ${subjectName ? `'${subjectName}' ` : ''}removed (Updated live for all users)`);
      } else {
        notifySave('Class removed locally');
      }
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting class in cloud');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Holiday Form Handlers
  const handleOpenAddHoliday = () => {
    setHolidayFormError('');
    setHolidayTitle('');
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 14);
    setHolidayDate(defaultDate.toISOString().split('T')[0]);
    setHolidayType('Festival');
    setHolidayDescription('');
    setIsAddingHoliday(true);
  };

  const handleSaveHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayTitle.trim()) {
      setHolidayFormError('Please enter the Holiday Title / Occasion.');
      return;
    }
    if (!holidayDate) {
      setHolidayFormError('Please select the holiday date.');
      return;
    }

    const newHol: CollegeHoliday = {
      id: 'hol-' + Date.now(),
      title: holidayTitle.trim(),
      date: holidayDate,
      type: holidayType,
      description: holidayDescription.trim() || undefined
    };

    setIsHolidaySubmitting(true);
    setHolidayFormError('');

    const updated = [...sharedData.holidays, newHol].sort((a, b) => a.date.localeCompare(b.date));
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateHolidays(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Holiday '${newHol.title}' added & broadcasted to all students!`);
      } else {
        notifySave(`Holiday '${newHol.title}' saved locally`);
      }
      setIsAddingHoliday(false);
      setHolidayTitle('');
      setHolidayDescription('');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error adding holiday');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsHolidaySubmitting(false);
    }
  };

  const handleDeleteHoliday = async (id: string, title?: string) => {
    const updated = sharedData.holidays.filter((h) => h.id !== id);
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateHolidays(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Holiday ${title ? `'${title}' ` : ''}deleted (Broadcasted to all students)`);
      } else {
        notifySave('Holiday deleted locally');
      }
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting holiday');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Club Activities / Events Handlers
  const handleOpenAddActivity = () => {
    setEditingActivityId(null);
    setActivityFormError('');
    setActivityTitle('');
    setActivityClubName('FinVest - Finance & Investment Club');
    const todayStr = new Date().toISOString().split('T')[0];
    setActivityDate(todayStr);
    setActivityTime('17:30 - 19:00');
    setActivityLocation('Auditorium / Academic Block');
    setActivityDescription('');
    setActivityRegLink('');
    setActivityIsImportant(false);
    setIsAddingActivity(true);
  };

  const handleOpenEditActivity = (act: ClubActivity) => {
    setEditingActivityId(act.id);
    setActivityFormError('');
    setActivityTitle(act.title);
    setActivityClubName(act.clubName);
    setActivityDate(act.date);
    setActivityTime(act.time);
    setActivityLocation(act.location);
    setActivityDescription(act.description);
    setActivityRegLink(act.registrationLink || '');
    setActivityIsImportant(Boolean(act.isImportant));
    setIsAddingActivity(true);
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTitle.trim()) {
      setActivityFormError('Please enter the Event Title.');
      return;
    }
    if (!activityClubName.trim()) {
      setActivityFormError('Please specify the Club / Committee name.');
      return;
    }
    if (!activityDate) {
      setActivityFormError('Please specify the date for this event.');
      return;
    }
    if (!activityTime.trim()) {
      setActivityFormError('Please enter the event timing.');
      return;
    }
    if (!activityLocation.trim()) {
      setActivityFormError('Please specify the venue / location.');
      return;
    }

    const payload: ClubActivity = {
      id: editingActivityId || 'act-' + Date.now(),
      title: activityTitle.trim(),
      clubName: activityClubName.trim(),
      date: activityDate,
      time: activityTime.trim(),
      location: activityLocation.trim(),
      description: activityDescription.trim() || 'Club & Committee event session.',
      registrationLink: activityRegLink.trim() || undefined,
      isImportant: activityIsImportant
    };

    setIsActivitySubmitting(true);
    setActivityFormError('');

    let updated: ClubActivity[];
    if (editingActivityId) {
      updated = sharedData.activities.map((a) => (a.id === editingActivityId ? payload : a));
    } else {
      updated = [payload, ...sharedData.activities];
    }

    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateActivities(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(
          editingActivityId
            ? `Event '${payload.title}' updated & broadcasted!`
            : `Event '${payload.title}' added & broadcasted to first page!`
        );
      } else {
        notifySave(`Event '${payload.title}' saved locally`);
      }
      setIsAddingActivity(false);
      setEditingActivityId(null);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving club activity');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsActivitySubmitting(false);
    }
  };

  const handleDeleteActivity = async (id: string, title?: string) => {
    const updated = sharedData.activities.filter((a) => a.id !== id);
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateActivities(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Event ${title ? `'${title}' ` : ''}deleted (Updated live across all devices)`);
      } else {
        notifySave('Event deleted locally');
      }
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting club event');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleOpenAddExam = () => {
    setExamFormError('');
    setExamSubject('');
    setExamName('Mid-Term Exam');
    // Default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setExamDate(tomorrow.toISOString().split('T')[0]);
    setExamStartTime('10:00');
    setExamEndTime('12:00');
    setExamLocation('Auditorium / Exam Hall B');
    setExamInstructions('');
    setIsAddingExam(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examSubject.trim()) {
      setExamFormError('Please enter the Examination Name / Subject.');
      return;
    }
    if (!examDate) {
      setExamFormError('Please select the examination date.');
      return;
    }
    if (!examStartTime) {
      setExamFormError('Please specify the exam start time.');
      return;
    }
    if (!examEndTime) {
      setExamFormError('Please specify the exam end time.');
      return;
    }

    const newEx: Examination = {
      id: 'ex-' + Date.now(),
      subject: examSubject.trim(),
      examName: examName.trim() || 'Mid-Term Exam',
      date: examDate,
      startTime: examStartTime,
      endTime: examEndTime,
      location: examLocation.trim() || 'Auditorium / Exam Hall B',
      instructions: examInstructions.trim() || undefined
    };

    setIsExamSubmitting(true);
    setExamFormError('');

    const updated = [...sharedData.examinations, newEx];
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateExaminations(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Examination '${newEx.subject}' added & broadcasted to all students!`);
      } else {
        notifySave(`Examination '${newEx.subject}' saved locally`);
      }
      setIsAddingExam(false);
      setExamSubject('');
      setExamInstructions('');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error adding exam');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsExamSubmitting(false);
    }
  };

  const handleDeleteExam = async (id: string, subjectName?: string) => {
    const updated = sharedData.examinations.filter((e) => e.id !== id);
    try {
      const isCloudReady = await ensureCloudAuth();
      await sharedDataService.updateExaminations(updated);
      setSharedData(sharedDataService.getAllData());
      if (isCloudReady) {
        notifySave(`Exam ${subjectName ? `'${subjectName}' ` : ''}deleted (Synced live to all students)`);
      } else {
        notifySave('Exam deleted locally');
      }
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting exam');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleBroadcastAllToCloud = async () => {
    try {
      const isReady = await ensureCloudAuth();
      if (!isReady) return;
      setCloudSyncStatus('Broadcasting all schedules, menus & directories to Firestore...');
      await sharedDataService.syncAllToFirestore();
      setCloudSyncStatus(null);
      notifySave('Complete college database published to all students');
    } catch (err: any) {
      setCloudSyncStatus(null);
      setCloudSyncError(err?.message || 'Cloud broadcast failed');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleResetCollegeData = async () => {
    if (window.confirm('Reset all shared college data to default NMIMS sample state? This will also update cloud data for all students if connected.')) {
      try {
        await sharedDataService.resetToDefaultCollegeData();
        setSharedData(sharedDataService.getAllData());
        notifySave('Shared data restored to defaults');
      } catch (err: any) {
        setCloudSyncError(err?.message || 'Error resetting data');
      }
    }
  };

  const isCloudAdminActive = adminUser?.email === 'agarwaltanmay7@gmail.com';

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
                  <h2 className="text-lg font-bold tracking-tight text-neutral-950 dark:text-white flex items-center gap-2">
                    Centralized College Data Manager
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    NMIMS Hyderabad · Real-Time Multi-User Synchronization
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
              <div className="py-8 flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 mb-4">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-1">
                  Administrator Access
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
                  Sign in using your administrator password or Google Admin Account. Any updates you make will sync live to all students.
                </p>

                {/* Password Form */}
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
                    Authenticate with Password
                  </motion.button>
                </form>

                {/* Quick Google Sign In */}
                <div className="w-full mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={handleGoogleAdminLogin}
                    disabled={isAuthLoading}
                    className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{isAuthLoading ? 'Authenticating...' : 'Sign in with Google (agarwaltanmay7@gmail.com)'}</span>
                  </motion.button>

                  {googleAuthError && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-[11px] leading-relaxed text-left">
                      <p className="font-semibold">{googleAuthError}</p>
                      {googleAuthError.includes('not authorized') && (
                        <p className="mt-1 opacity-90 text-[10px]">
                          Quick Fix: Click tab <strong>"delta-condition-mzp2g"</strong> &gt; <strong>Authentication</strong> &gt; <strong>Settings</strong> &gt; <strong>Authorized domains</strong> &gt; click <strong>Add domain</strong> and paste <code className="font-mono bg-rose-100 dark:bg-rose-900/50 px-1 py-0.5 rounded">{typeof window !== 'undefined' ? window.location.hostname : 'your-domain'}</code>.
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-[10px] text-neutral-400 mt-2">
                    Directly verifies cloud write permissions for live broadcasting
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-6 pr-1">
                {/* Cloud Status Banner */}
                <div className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                  isCloudAdminActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100'
                }`}>
                  <div className="flex items-center gap-2">
                    {isCloudAdminActive ? (
                      <CloudCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Cloud className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <div>
                      <span className="font-bold">
                        {isCloudAdminActive ? 'Live Real-Time Cloud Sync Active' : 'Password Authenticated'}
                      </span>
                      <p className="text-[11px] opacity-80">
                        {isCloudAdminActive
                          ? 'Changes you save are broadcasted in real time to all current and future users.'
                          : 'Connect agarwaltanmay7@gmail.com to ensure cloud writes broadcast to all devices.'}
                      </p>
                    </div>
                  </div>

                  {!isCloudAdminActive ? (
                    <button
                      onClick={handleGoogleAdminLogin}
                      disabled={isAuthLoading}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shrink-0 cursor-pointer"
                    >
                      {isAuthLoading ? 'Connecting...' : 'Connect Google'}
                    </button>
                  ) : (
                    <button
                      onClick={handleGoogleAdminLogout}
                      className="text-neutral-500 hover:text-neutral-800 dark:hover:text-white p-1"
                      title="Sign Out Google"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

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

                {cloudSyncStatus && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 text-xs flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 animate-spin text-blue-600" />
                    <span>{cloudSyncStatus}</span>
                  </motion.div>
                )}

                {cloudSyncError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{cloudSyncError}</span>
                  </motion.div>
                )}

                <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-2 border-b border-neutral-100 dark:border-neutral-800">
                  {[
                    { id: 'menus', label: 'Dining Menus', icon: Utensils },
                    { id: 'timetable', label: 'Division Timetables', icon: Calendar },
                    { id: 'groups', label: 'Student Groups', icon: Users },
                    { id: 'clubs', label: 'Clubs & Events', icon: Sparkles },
                    { id: 'exams', label: 'Examinations', icon: Award },
                    { id: 'holidays', label: 'Holiday Calendar', icon: Calendar },
                    { id: 'contacts', label: 'Important Contacts', icon: Phone },
                    { id: 'config', label: 'Portal & Cloud Sync', icon: Link },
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
                      Edit daily dining hall menu items (one dish per line). Changes update immediately for all student dashboards in real-time.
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
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Class Timetable & Sessions
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Manage lectures and sessions across Divisions A–E. All changes sync live across student devices.
                        </p>
                      </div>

                      {!isAddingClass && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleOpenAddClass()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Schedule New Class</span>
                        </motion.button>
                      )}
                    </div>

                    {/* DIVISION FILTER PILLS */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                      <span className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mr-1">
                        Filter:
                      </span>
                      {(['ALL', 'A', 'B', 'C', 'D', 'E'] as const).map((div) => (
                        <button
                          key={div}
                          onClick={() => setTimetableFilterDiv(div)}
                          className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                            timetableFilterDiv === div
                              ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shadow-2xs'
                              : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                          }`}
                        >
                          {div === 'ALL' ? 'All Divisions' : `Div ${div}`}
                        </button>
                      ))}
                    </div>

                    {/* NEW CLASS PROMPT FORM */}
                    {isAddingClass && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSaveClass}
                        className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border-2 border-neutral-300 dark:border-neutral-700 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700/80">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                              Add New Class Session
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingClass(false);
                              setClassFormError('');
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
                          >
                            Cancel
                          </button>
                        </div>

                        {classFormError && (
                          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{classFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                          {/* Division */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Division *
                            </label>
                            <select
                              value={classDivision}
                              onChange={(e) => setClassDivision(e.target.value as Division)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            >
                              <option value="A">Division A</option>
                              <option value="B">Division B</option>
                              <option value="C">Division C</option>
                              <option value="D">Division D</option>
                              <option value="E">Division E</option>
                            </select>
                          </div>

                          {/* Day of the Week */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Day of the Week *
                            </label>
                            <select
                              value={classDay}
                              onChange={(e) => setClassDay(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            >
                              <option value="Monday">Monday</option>
                              <option value="Tuesday">Tuesday</option>
                              <option value="Wednesday">Wednesday</option>
                              <option value="Thursday">Thursday</option>
                              <option value="Friday">Friday</option>
                              <option value="Saturday">Saturday</option>
                              <option value="Sunday">Sunday</option>
                            </select>
                          </div>

                          {/* Session Type */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Session Type
                            </label>
                            <select
                              value={classSessionType}
                              onChange={(e) => setClassSessionType(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            >
                              <option value="Core Lecture">Core Lecture</option>
                              <option value="Case Discussion">Case Discussion</option>
                              <option value="Workshop">Workshop</option>
                              <option value="Guest Session">Guest Session</option>
                              <option value="Tutorial / Lab">Tutorial / Lab</option>
                            </select>
                          </div>

                          {/* Subject Name */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Subject / Course Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Corporate Finance / Marketing Management"
                              value={classSubject}
                              onChange={(e) => setClassSubject(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                              autoFocus
                            />
                          </div>

                          {/* Subject Code */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Subject Code
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. CF-201 / MM-I"
                              value={classSubjectCode}
                              onChange={(e) => setClassSubjectCode(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Faculty Name */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Faculty Member *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Dr. Rajesh Kumar"
                              value={classFaculty}
                              onChange={(e) => setClassFaculty(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Classroom */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Classroom / Room *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. L05 / Classroom 201"
                              value={classRoom}
                              onChange={(e) => setClassRoom(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Start Time */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Start Time *
                            </label>
                            <input
                              type="time"
                              required
                              value={classStartTime}
                              onChange={(e) => setClassStartTime(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* End Time */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              End Time *
                            </label>
                            <input
                              type="time"
                              required
                              value={classEndTime}
                              onChange={(e) => setClassEndTime(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/80 dark:border-neutral-700/80">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingClass(false);
                              setClassFormError('');
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            type="submit"
                            disabled={isClassSubmitting}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isClassSubmitting ? (
                              <span>Saving Class...</span>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Save & Broadcast Class</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.form>
                    )}

                    {/* CLASSES LIST */}
                    {(() => {
                      const displayedClasses = sharedData.timetable.filter((c) =>
                        timetableFilterDiv === 'ALL' ? true : c.division === timetableFilterDiv
                      );

                      if (displayedClasses.length === 0) {
                        return (
                          <div className="py-12 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-800/30 border border-dashed border-neutral-200 dark:border-neutral-800 p-6 flex flex-col items-center justify-center">
                            <Clock className="w-8 h-8 text-neutral-400 mb-2 opacity-60" />
                            <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-1">
                              No Classes Found
                            </h4>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mb-4">
                              {timetableFilterDiv === 'ALL'
                                ? 'No classes scheduled in timetable. Click "+ Schedule New Class" to add one.'
                                : `No classes scheduled for Division ${timetableFilterDiv}.`}
                            </p>
                            {!isAddingClass && (
                              <button
                                onClick={() =>
                                  handleOpenAddClass(timetableFilterDiv === 'ALL' ? 'E' : timetableFilterDiv)
                                }
                                className="px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer"
                              >
                                + Schedule New Class
                              </button>
                            )}
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                          {displayedClasses.map((cls) => (
                            <div
                              key={cls.id}
                              className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold px-2 py-0.5 rounded-md bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-[10px]">
                                    Div {cls.division}
                                  </span>
                                  <span className="font-bold text-neutral-900 dark:text-white">
                                    {cls.subject}
                                  </span>
                                  {cls.subjectCode && (
                                    <span className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[10px] font-mono text-neutral-500">
                                      {cls.subjectCode}
                                    </span>
                                  )}
                                  {cls.sessionType && (
                                    <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-400">
                                      {cls.sessionType}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-neutral-500 dark:text-neutral-400 text-[11px]">
                                  <span className="font-medium text-neutral-700 dark:text-neutral-300">
                                    {cls.day}
                                  </span>
                                  <span>·</span>
                                  <span className="font-mono text-neutral-700 dark:text-neutral-300">
                                    {cls.startTime}–{cls.endTime}
                                  </span>
                                  <span>·</span>
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-rose-500" />
                                    {cls.classroom}
                                  </span>
                                  <span>·</span>
                                  <span>Faculty: {cls.faculty}</span>
                                </div>
                              </div>

                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleDeleteClass(cls.id, cls.subject)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer self-end sm:self-center"
                                title="Remove session"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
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

                {/* CLUBS & COMMITTEES EVENTS */}
                {activeAdminTab === 'clubs' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Clubs & Committees Events
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Create, edit, change, and manage student club activities and flagship events shown on the front page.
                        </p>
                      </div>

                      {!isAddingActivity && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleOpenAddActivity}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Add Club Event</span>
                        </motion.button>
                      )}
                    </div>

                    {/* PROMPT FORM FOR ADD / EDIT */}
                    {isAddingActivity && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSaveActivity}
                        className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border-2 border-neutral-300 dark:border-neutral-700 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700/80">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-500" />
                            <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                              {editingActivityId ? 'Edit Club Event Details' : 'Add New Club / Committee Event'}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingActivity(false);
                              setEditingActivityId(null);
                              setActivityFormError('');
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
                          >
                            Cancel
                          </button>
                        </div>

                        {activityFormError && (
                          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{activityFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          {/* Event Title */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Event / Competition Title *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. National Valuation Pitch / Toastmasters Impromptu Speaking"
                              value={activityTitle}
                              onChange={(e) => setActivityTitle(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                              autoFocus
                            />
                          </div>

                          {/* Club Name */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Organizing Club / Committee *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. FinVest Club / PlaceCom / MarkSpace"
                              value={activityClubName}
                              onChange={(e) => setActivityClubName(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Event Date */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Date of Event *
                            </label>
                            <input
                              type="date"
                              required
                              value={activityDate}
                              onChange={(e) => setActivityDate(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Event Time */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Time / Schedule *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. 17:30 - 19:00"
                              value={activityTime}
                              onChange={(e) => setActivityTime(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Venue / Location */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Venue / Hall *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Auditorium / Classroom L01 / Bloomberg Lab"
                              value={activityLocation}
                              onChange={(e) => setActivityLocation(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Description */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Description & Overview
                            </label>
                            <textarea
                              rows={2}
                              placeholder="Brief highlights, key takeaways, or round details for students..."
                              value={activityDescription}
                              onChange={(e) => setActivityDescription(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Registration Link */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Registration Link (Optional)
                            </label>
                            <input
                              type="url"
                              placeholder="https://unstop.com/... or Google Form"
                              value={activityRegLink}
                              onChange={(e) => setActivityRegLink(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Featured / Important Checkbox */}
                          <div className="flex items-center gap-2 pt-5">
                            <input
                              type="checkbox"
                              id="activityIsImportant"
                              checked={activityIsImportant}
                              onChange={(e) => setActivityIsImportant(e.target.checked)}
                              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                            />
                            <label
                              htmlFor="activityIsImportant"
                              className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 cursor-pointer"
                            >
                              Feature as Important / Starred Event
                            </label>
                          </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/80 dark:border-neutral-700/80">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingActivity(false);
                              setEditingActivityId(null);
                              setActivityFormError('');
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            type="submit"
                            disabled={isActivitySubmitting}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isActivitySubmitting ? (
                              <span>Saving Event...</span>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>{editingActivityId ? 'Update & Broadcast Event' : 'Save & Broadcast Event'}</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.form>
                    )}

                    {/* ACTIVITIES LIST */}
                    {sharedData.activities.length === 0 ? (
                      <div className="py-12 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-800/30 border border-dashed border-neutral-200 dark:border-neutral-800 p-6 flex flex-col items-center justify-center">
                        <Sparkles className="w-8 h-8 text-neutral-400 mb-2 opacity-60" />
                        <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-1">
                          No Club Events Scheduled
                        </h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mb-4">
                          Click "+ Add Club Event" to announce upcoming committee workshops, competitions, and guest talks.
                        </p>
                        {!isAddingActivity && (
                          <button
                            onClick={handleOpenAddActivity}
                            className="px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer"
                          >
                            + Add Club Event
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {sharedData.activities.map((act) => (
                          <div
                            key={act.id}
                            className={`p-3.5 rounded-2xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs ${
                              act.isImportant
                                ? 'bg-amber-50/30 dark:bg-amber-950/15 border-amber-200/80 dark:border-amber-900/60'
                                : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                            }`}
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-neutral-500 dark:text-neutral-400 text-[11px]">
                                  {act.clubName}
                                </span>
                                {act.isImportant && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                                    Featured
                                  </span>
                                )}
                              </div>

                              <div className="font-bold text-sm text-neutral-950 dark:text-white">
                                {act.title}
                              </div>

                              {act.description && (
                                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 line-clamp-2">
                                  {act.description}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-3 text-neutral-500 dark:text-neutral-400 text-[11px] pt-1">
                                <span className="flex items-center gap-1 font-mono font-medium text-neutral-700 dark:text-neutral-300">
                                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                                  {act.date}
                                </span>
                                <span>·</span>
                                <span className="flex items-center gap-1 font-mono">
                                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                                  {act.time}
                                </span>
                                <span>·</span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                  {act.location}
                                </span>
                                {act.registrationLink && (
                                  <>
                                    <span>·</span>
                                    <a
                                      href={act.registrationLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                                    >
                                      <span>Link</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Edit & Delete Action Buttons */}
                            <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleOpenEditActivity(act)}
                                className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                title="Edit Event"
                              >
                                <Pencil className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleDeleteActivity(act.id, act.title)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="Delete Event"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* EXAMS */}
                {activeAdminTab === 'exams' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Examinations & Trimester Assessments
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Schedule mid-terms, end-terms, and quizzes. Broadcasts in real-time to all student dashboards.
                        </p>
                      </div>
                      {!isAddingExam && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleOpenAddExam}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Schedule New Exam</span>
                        </motion.button>
                      )}
                    </div>

                    {/* NEW EXAM PROMPT FORM */}
                    {isAddingExam && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSaveExam}
                        className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border-2 border-neutral-300 dark:border-neutral-700 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700/80">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                              Schedule Examination Details
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingExam(false);
                              setExamFormError('');
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
                          >
                            Cancel
                          </button>
                        </div>

                        {examFormError && (
                          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{examFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          {/* Subject / Course Name */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Subject / Course Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Financial Management I / Managerial Economics"
                              value={examSubject}
                              onChange={(e) => setExamSubject(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-600"
                              autoFocus
                            />
                          </div>

                          {/* Exam Type */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Exam Category / Type
                            </label>
                            <select
                              value={examName}
                              onChange={(e) => setExamName(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            >
                              <option value="Mid-Term Exam">Mid-Term Examination</option>
                              <option value="End-Term Exam">End-Term Examination</option>
                              <option value="Trimester Assessment">Trimester Assessment</option>
                              <option value="Quiz / Class Test">Quiz / Class Test</option>
                              <option value="Re-Examination">Re-Examination</option>
                            </select>
                          </div>

                          {/* Examination Date */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Date of Examination *
                            </label>
                            <input
                              type="date"
                              required
                              value={examDate}
                              onChange={(e) => setExamDate(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Start Time */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Start Time *
                            </label>
                            <input
                              type="time"
                              required
                              value={examStartTime}
                              onChange={(e) => setExamStartTime(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* End Time */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              End Time *
                            </label>
                            <input
                              type="time"
                              required
                              value={examEndTime}
                              onChange={(e) => setExamEndTime(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Venue / Location */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Venue / Hall
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Auditorium / Exam Hall B / Classroom 301"
                              value={examLocation}
                              onChange={(e) => setExamLocation(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Special Instructions (Optional) */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Instructions & Requirements (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Physical scientific calculator permitted. Carry NMIMS ID card."
                              value={examInstructions}
                              onChange={(e) => setExamInstructions(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/80 dark:border-neutral-700/80">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingExam(false);
                              setExamFormError('');
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            type="submit"
                            disabled={isExamSubmitting}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isExamSubmitting ? (
                              <span>Saving Exam...</span>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Save & Broadcast Exam</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.form>
                    )}

                    {/* EXAMINATIONS LIST */}
                    {sharedData.examinations.length === 0 ? (
                      <div className="py-12 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-800/30 border border-dashed border-neutral-200 dark:border-neutral-800 p-6 flex flex-col items-center justify-center">
                        <Award className="w-8 h-8 text-neutral-400 mb-2 opacity-60" />
                        <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-1">
                          No Examinations Scheduled
                        </h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mb-4">
                          Click "+ Schedule New Exam" above to add an upcoming exam with its name, date, and time.
                        </p>
                        {!isAddingExam && (
                          <button
                            onClick={handleOpenAddExam}
                            className="px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer"
                          >
                            + Schedule New Exam
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {sharedData.examinations.map((ex) => (
                          <div
                            key={ex.id}
                            className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-sm text-neutral-950 dark:text-white">
                                  {ex.subject}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 border border-neutral-200/60 dark:border-neutral-700/60">
                                  {ex.examName}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-neutral-500 dark:text-neutral-400">
                                <span className="flex items-center gap-1 font-mono font-medium text-neutral-700 dark:text-neutral-300">
                                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                                  {ex.date}
                                </span>
                                <span>·</span>
                                <span className="flex items-center gap-1 font-mono">
                                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                                  {ex.startTime} – {ex.endTime}
                                </span>
                                <span>·</span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                  {ex.location}
                                </span>
                              </div>
                              {ex.instructions && (
                                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 italic">
                                  Note: {ex.instructions}
                                </p>
                              )}
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.88 }}
                              onClick={() => handleDeleteExam(ex.id, ex.subject)}
                              className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer self-end sm:self-center"
                              title="Delete Examination"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* HOLIDAYS */}
                {activeAdminTab === 'holidays' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Academic Holiday Calendar
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Official NMIMS holiday calendar with live countdown broadcasted to all students.
                        </p>
                      </div>

                      {!isAddingHoliday && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleOpenAddHoliday}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Schedule New Holiday</span>
                        </motion.button>
                      )}
                    </div>

                    {/* NEW HOLIDAY PROMPT FORM */}
                    {isAddingHoliday && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSaveHoliday}
                        className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border-2 border-neutral-300 dark:border-neutral-700 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700/80">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                              Add Holiday Details
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingHoliday(false);
                              setHolidayFormError('');
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
                          >
                            Cancel
                          </button>
                        </div>

                        {holidayFormError && (
                          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{holidayFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          {/* Holiday Title */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Holiday Title / Occasion *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Diwali Break / Republic Day / Founder's Day"
                              value={holidayTitle}
                              onChange={(e) => setHolidayTitle(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-600"
                              autoFocus
                            />
                          </div>

                          {/* Holiday Date */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Date of Holiday *
                            </label>
                            <input
                              type="date"
                              required
                              value={holidayDate}
                              onChange={(e) => setHolidayDate(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>

                          {/* Holiday Category */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Category / Type
                            </label>
                            <select
                              value={holidayType}
                              onChange={(e) =>
                                setHolidayType(e.target.value as 'Festival' | 'National' | 'Term Break')
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            >
                              <option value="Festival">Festival (Diwali, Holi, Id, etc.)</option>
                              <option value="National">National Holiday</option>
                              <option value="Term Break">Term Break / Vacation</option>
                            </select>
                          </div>

                          {/* Description */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Description / Note (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Academic sessions suspended. Mess operates on holiday hours."
                              value={holidayDescription}
                              onChange={(e) => setHolidayDescription(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400"
                            />
                          </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/80 dark:border-neutral-700/80">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingHoliday(false);
                              setHolidayFormError('');
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            type="submit"
                            disabled={isHolidaySubmitting}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isHolidaySubmitting ? (
                              <span>Saving Holiday...</span>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Save & Broadcast Holiday</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.form>
                    )}

                    {/* HOLIDAYS LIST */}
                    {sharedData.holidays.length === 0 ? (
                      <div className="py-12 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-800/30 border border-dashed border-neutral-200 dark:border-neutral-800 p-6 flex flex-col items-center justify-center">
                        <Calendar className="w-8 h-8 text-neutral-400 mb-2 opacity-60" />
                        <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-1">
                          No Holidays Scheduled
                        </h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mb-4">
                          Click "+ Schedule New Holiday" above to add an upcoming holiday or break.
                        </p>
                        {!isAddingHoliday && (
                          <button
                            onClick={handleOpenAddHoliday}
                            className="px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer"
                          >
                            + Schedule New Holiday
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {sharedData.holidays.map((hol) => (
                          <div
                            key={hol.id}
                            className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-sm text-neutral-900 dark:text-white">
                                  {hol.title}
                                </span>
                                {hol.type && (
                                  <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 border border-neutral-200/60 dark:border-neutral-700/60">
                                    {hol.type}
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-3 text-neutral-500 dark:text-neutral-400 text-[11px]">
                                <span className="flex items-center gap-1 font-mono font-medium text-neutral-700 dark:text-neutral-300">
                                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                                  {hol.date}
                                </span>
                                {hol.description && (
                                  <>
                                    <span>·</span>
                                    <span>{hol.description}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.88 }}
                              onClick={() => handleDeleteHoliday(hol.id, hol.title)}
                              className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer self-end sm:self-center"
                              title="Delete Holiday"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        ))}
                      </div>
                    )}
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

                {/* CONFIG (URLs & Cloud Sync) */}
                {activeAdminTab === 'config' && (
                  <div className="space-y-5 text-xs">
                    <div>
                      <label className="block font-semibold mb-1">
                        Study Material Google Drive URL (STUDY_MATERIAL_DRIVE_URL)
                      </label>
                      <input
                        type="url"
                        defaultValue={sharedData.studyMaterialDriveUrl}
                        onBlur={async (e) => {
                          const val = e.target.value;
                          try {
                            const isReady = await ensureCloudAuth();
                            await sharedDataService.updateStudyMaterialUrl(val);
                            if (isReady) notifySave('Drive URL broadcasted to cloud');
                            else notifySave('Drive URL updated locally');
                          } catch (err: any) {
                            setCloudSyncError(err?.message || 'Error updating drive URL');
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-neutral-50/70 dark:bg-neutral-900/70 border border-neutral-200/80 dark:border-neutral-800 space-y-3">
                      <div className="flex items-center gap-2">
                        <CloudCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <h4 className="font-bold text-sm text-neutral-900 dark:text-white">
                          Real-Time Cloud Synchronization
                        </h4>
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        AcadeMIX is powered by Firebase Cloud Firestore. When you update or add any class, mess meal, holiday, or exam, it immediately reflects on every student's phone, laptop, or PWA dashboard.
                      </p>

                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleBroadcastAllToCloud}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer shadow-xs"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Broadcast Full Dataset to Cloud Now</span>
                        </motion.button>

                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleResetCollegeData}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Shared Data to NMIMS Baseline</span>
                        </motion.button>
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
