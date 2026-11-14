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
  ExternalLink,
  FileSpreadsheet,
  RefreshCw,
  Copy,
  Check,
  Download,
  Info,
  Briefcase,
  Building,
  Search,
  Filter,
  Upload
} from 'lucide-react';
import { sharedDataService, SharedCollegeData } from '../../services/dataService';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { ClassSession, ClassOverrideStatus, CollegeHoliday, Examination, ClubActivity, PlacementCompany, AuthorizedUserRecord, ImportantContact, StudentGroup } from '../../types';
import { INITIAL_CONTACTS } from '../../data/initialData';
import { isNmimsEmail, extractNameFromNmimsEmail, detectRoleFromEmail } from '../../utils/nmimsAuth';
import * as XLSX from 'xlsx';
import {
  getStoredAdminPassword,
  saveStoredAdminPassword,
  getStoredPlaceComPassword,
  saveStoredPlaceComPassword
} from '../../services/storage';
import { auth, signInAdminWithGoogle, signOutAdmin, getAccessToken } from '../../services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { GOOGLE_SHEET_TEMPLATE_CSV, TIMETABLE_GOOGLE_SHEET_TEMPLATE_CSV } from '../../services/googleSheetsSync';
import {
  createClubEventsSpreadsheet,
  createTimetableSpreadsheet,
  listUserSpreadsheets,
  GoogleDriveSpreadsheet
} from '../../services/googleWorkspaceService';
import { EnterpriseSuitePanel } from './EnterpriseSuitePanel';
import {
  verifyPasswordWithHash,
  checkAuthRateLimit,
  recordAuthAttempt,
  touchSecuritySession,
  checkSecuritySessionValidity
} from '../../utils/security';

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
        touchSecuritySession();
        setIsAuthenticated(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // 15-Minute Shared Podium / Faculty Computer Idle Auto-Lock Watchdog
  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;
    touchSecuritySession();
    const onActivity = () => touchSecuritySession();
    window.addEventListener('mousedown', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity, { passive: true });

    const watchdog = setInterval(() => {
      const check = checkSecuritySessionValidity();
      if (!check.valid) {
        setIsAuthenticated(false);
        setEnteredPin('');
        setPinError(
          check.reason === 'idle_timeout'
            ? 'Security Auto-Lock: Admin Console locked after 15 minutes of inactivity on this terminal.'
            : 'Security Session Expired (8-hour max TTL). Please re-authenticate.'
        );
      }
    }, 15000);

    return () => {
      window.removeEventListener('mousedown', onActivity);
      window.removeEventListener('keydown', onActivity);
      clearInterval(watchdog);
    };
  }, [isOpen, isAuthenticated]);

  // Password Change Form State
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>('');
  const [newPasswordInput, setNewPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [passwordChangeError, setPasswordChangeError] = useState<string>('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string>('');

  // Examination Creation Form State
  const [isAddingExam, setIsAddingExam] = useState<boolean>(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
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
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [classDivision, setClassDivision] = useState<Division>('E');
  const [classDay, setClassDay] = useState<string>('Monday');
  const [classSubject, setClassSubject] = useState<string>('');
  const [classSubjectCode, setClassSubjectCode] = useState<string>('');
  const [classFaculty, setClassFaculty] = useState<string>('');
  const [classRoom, setClassRoom] = useState<string>('L05');
  const [classStartTime, setClassStartTime] = useState<string>('09:30');
  const [classEndTime, setClassEndTime] = useState<string>('11:00');
  const [classSessionType, setClassSessionType] = useState<string>('Core Lecture');
  const [classOverrideStatus, setClassOverrideStatus] = useState<ClassOverrideStatus>('normal');
  const [classOverrideRoom, setClassOverrideRoom] = useState<string>('');
  const [classOverrideNote, setClassOverrideNote] = useState<string>('');
  const [classFormError, setClassFormError] = useState<string>('');
  const [isClassSubmitting, setIsClassSubmitting] = useState<boolean>(false);
  const [timetableFilterDiv, setTimetableFilterDiv] = useState<Division | 'ALL'>('ALL');
  const [adminRoleScope, setAdminRoleScope] = useState<'super_admin' | 'faculty_dean' | 'class_rep' | 'mess_committee'>('super_admin');

  // Holiday Form State
  const [isAddingHoliday, setIsAddingHoliday] = useState<boolean>(false);
  const [editingHolidayId, setEditingHolidayId] = useState<string | null>(null);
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

  // Clubs & Committees Google Sheet Sync State
  const [sheetUrlInput, setSheetUrlInput] = useState<string>(sharedDataService.getAllData().clubsGoogleSheetUrl || '');
  const [isSheetSyncing, setIsSheetSyncing] = useState<boolean>(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState<boolean>(false);
  const [isListingDriveSheets, setIsListingDriveSheets] = useState<boolean>(false);
  const [driveSheetsList, setDriveSheetsList] = useState<GoogleDriveSpreadsheet[]>([]);
  const [showDrivePicker, setShowDrivePicker] = useState<boolean>(false);
  const [sheetSyncSuccess, setSheetSyncSuccess] = useState<string | null>(null);
  const [sheetSyncError, setSheetSyncError] = useState<string | null>(null);
  const [sheetAutoSync, setSheetAutoSync] = useState<boolean>(Boolean(sharedDataService.getAllData().clubsGoogleSheetAutoSync));
  const [showSheetInstructions, setShowSheetInstructions] = useState<boolean>(false);
  const [isCopiedTemplate, setIsCopiedTemplate] = useState<boolean>(false);

  // Timetable Google Sheet Sync State (All Divisions)
  const [timetableSheetUrlInput, setTimetableSheetUrlInput] = useState<string>(
    () => sharedDataService.getAllData().timetableGoogleSheetUrl || ''
  );
  const [timetableSheetAutoSync, setTimetableSheetAutoSync] = useState<boolean>(
    () => Boolean(sharedDataService.getAllData().timetableGoogleSheetAutoSync)
  );
  const [isTimetableSheetSyncing, setIsTimetableSheetSyncing] = useState<boolean>(false);
  const [timetableSheetSyncSuccess, setTimetableSheetSyncSuccess] = useState<string | null>(null);
  const [timetableSheetSyncError, setTimetableSheetSyncError] = useState<string | null>(null);
  const [timetableSyncMode, setTimetableSyncMode] = useState<'replace' | 'merge'>('replace');
  const [isCreatingTimetableSheet, setIsCreatingTimetableSheet] = useState<boolean>(false);
  const [isListingTimetableDriveSheets, setIsListingTimetableDriveSheets] = useState<boolean>(false);
  const [timetableDriveSheetsList, setTimetableDriveSheetsList] = useState<GoogleDriveSpreadsheet[]>([]);
  const [showTimetableDrivePicker, setShowTimetableDrivePicker] = useState<boolean>(false);
  const [showTimetableSheetInstructions, setShowTimetableSheetInstructions] = useState<boolean>(false);
  const [isCopiedTimetableTemplate, setIsCopiedTimetableTemplate] = useState<boolean>(false);

  // Student Group Management State
  const [isAddingGroup, setIsAddingGroup] = useState<boolean>(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupDivision, setGroupDivision] = useState<Division>('A');
  const [groupName, setGroupName] = useState<string>('');
  const [groupLeader, setGroupLeader] = useState<string>('');
  const [groupMembersStr, setGroupMembersStr] = useState<string>('');
  const [groupProject, setGroupProject] = useState<string>('');
  const [groupFormError, setGroupFormError] = useState<string>('');
  const [isGroupSubmitting, setIsGroupSubmitting] = useState<boolean>(false);

  const [activeAdminTab, setActiveAdminTab] = useState<
    'enterprise' | 'menus' | 'timetable' | 'groups' | 'clubs' | 'placements' | 'exams' | 'holidays' | 'contacts' | 'config' | 'security' | 'roster'
  >('enterprise');

  // NMIMS Roster Management State
  const [rosterSearch, setRosterSearch] = useState<string>('');
  const [isUploadingRoster, setIsUploadingRoster] = useState<boolean>(false);
  const [rosterFeedback, setRosterFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [manualUserEmail, setManualUserEmail] = useState<string>('');
  const [manualUserName, setManualUserName] = useState<string>('');
  const [manualUserRole, setManualUserRole] = useState<'student' | 'faculty'>('student');
  const [manualUserDiv, setManualUserDiv] = useState<string>('E');
  const [showManualAddUser, setShowManualAddUser] = useState<boolean>(false);
  const [showBulkAddRoster, setShowBulkAddRoster] = useState<boolean>(false);
  const [bulkRosterText, setBulkRosterText] = useState<string>('');

  // Campus Directory Contacts Management State
  const [contactSearch, setContactSearch] = useState<string>('');
  const [contactCategoryFilter, setContactCategoryFilter] = useState<string>('All');
  const [isAddingContact, setIsAddingContact] = useState<boolean>(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactName, setContactName] = useState<string>('');
  const [contactDesignation, setContactDesignation] = useState<string>('');
  const [contactDepartment, setContactDepartment] = useState<string>('Administration');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactOffice, setContactOffice] = useState<string>('');

  // SIP & Placements Form State
  const [isAddingPlacement, setIsAddingPlacement] = useState<boolean>(false);
  const [editingPlacementId, setEditingPlacementId] = useState<string | null>(null);
  const [placeCompanyName, setPlaceCompanyName] = useState<string>('');
  const [placeSector, setPlaceSector] = useState<string>('Management Consulting');
  const [placeRole, setPlaceRole] = useState<string>('Summer Associate');
  const [placeStipend, setPlaceStipend] = useState<string>('₹2,00,000 / month');
  const [placeLocation, setPlaceLocation] = useState<string>('Mumbai / Bengaluru');
  const [placeEligibility, setPlaceEligibility] = useState<string>('All First Year MBA');
  const [placeDriveDate, setPlaceDriveDate] = useState<string>('2026-10-25');
  const [placeDriveTime, setPlaceDriveTime] = useState<string>('09:00 AM onwards');
  const [placeDriveVenue, setPlaceDriveVenue] = useState<string>('Campus Placement Cell');
  const [placeDriveNotes, setPlaceDriveNotes] = useState<string>('');
  const [placeFormDeadlineDate, setPlaceFormDeadlineDate] = useState<string>('2026-10-20');
  const [placeFormDeadlineTime, setPlaceFormDeadlineTime] = useState<string>('23:59');
  const [placeAppUrl, setPlaceAppUrl] = useState<string>('');
  const [placeJdUrl, setPlaceJdUrl] = useState<string>('');
  const [placePptUrl, setPlacePptUrl] = useState<string>('');
  const [placeWebsiteUrl, setPlaceWebsiteUrl] = useState<string>('');
  const [placeSpocName, setPlaceSpocName] = useState<string>('');
  const [placeSpocRole, setPlaceSpocRole] = useState<string>('Senior PlaceCom SPOC');
  const [placeSpocPhone, setPlaceSpocPhone] = useState<string>('');
  const [placeSpocEmail, setPlaceSpocEmail] = useState<string>('');
  const [placeSpocRoom, setPlaceSpocRoom] = useState<string>('');
  const [placeStatus, setPlaceStatus] = useState<PlacementCompany['status']>('Applications Open');
  const [placeIsImportant, setPlaceIsImportant] = useState<boolean>(false);
  const [placementFormError, setPlacementFormError] = useState<string>('');
  const [isPlacementSubmitting, setIsPlacementSubmitting] = useState<boolean>(false);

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
    const rateStatus = checkAuthRateLimit('admin_console_auth');
    if (!rateStatus.allowed) {
      setPinError(`Too many failed attempts. Please wait ${rateStatus.retryAfterSeconds}s before trying again.`);
      return;
    }

    const stored = getStoredAdminPassword();
    const cleanPin = enteredPin.trim();

    if (verifyPasswordWithHash(cleanPin, stored)) {
      recordAuthAttempt('admin_console_auth', true);
      setAdminRoleScope('super_admin');
      setActiveAdminTab('enterprise');
      setIsAuthenticated(true);
      setPinError('');
    } else if (verifyPasswordWithHash(cleanPin.toLowerCase(), APP_CONFIG.FACULTY_ROLE_PASSWORD_HASH)) {
      recordAuthAttempt('admin_console_auth', true);
      setAdminRoleScope('faculty_dean');
      setActiveAdminTab('enterprise');
      setIsAuthenticated(true);
      setPinError('');
    } else if (verifyPasswordWithHash(cleanPin.toLowerCase(), APP_CONFIG.CR_ROLE_PASSWORD_HASH)) {
      recordAuthAttempt('admin_console_auth', true);
      setAdminRoleScope('class_rep');
      setActiveAdminTab('timetable');
      setIsAuthenticated(true);
      setPinError('');
    } else if (verifyPasswordWithHash(cleanPin.toLowerCase(), APP_CONFIG.MESS_ROLE_PASSWORD_HASH)) {
      recordAuthAttempt('admin_console_auth', true);
      setAdminRoleScope('mess_committee');
      setActiveAdminTab('menus');
      setIsAuthenticated(true);
      setPinError('');
    } else {
      recordAuthAttempt('admin_console_auth', false);
      const afterFail = checkAuthRateLimit('admin_console_auth');
      setPinError(
        afterFail.allowed
          ? `Incorrect password (${afterFail.remainingAttempts} attempt${afterFail.remainingAttempts === 1 ? '' : 's'} remaining before 60s lockout).`
          : `Security Lockout: Too many failed attempts. Try again in ${afterFail.retryAfterSeconds}s.`
      );
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    const stored = getStoredAdminPassword();
    const isCurrentValid = verifyPasswordWithHash(currentPasswordInput.trim(), stored);

    if (!isCurrentValid) {
      setPasswordChangeError('Current password is incorrect.');
      return;
    }

    if (!newPasswordInput || newPasswordInput.trim().length < 6) {
      setPasswordChangeError('New password must be at least 6 characters.');
      return;
    }

    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordChangeError('New password and confirmation do not match.');
      return;
    }

    saveStoredAdminPassword(newPasswordInput.trim());
    try {
      await sharedDataService.updateAdminPassword(newPasswordInput.trim());
    } catch {}
    setPasswordChangeSuccess('Admin cryptographic password hash updated & synced!');
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    notifySave('Admin password');
  };

  const [placeComPassword, setPlaceComPassword] = useState<string>(() => getStoredPlaceComPassword());
  const [newPlaceComInput, setNewPlaceComInput] = useState<string>('');
  const [placeComPwSuccess, setPlaceComPwSuccess] = useState<string>('');
  const [placeComPwError, setPlaceComPwError] = useState<string>('');

  const handleUpdatePlaceComPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlaceComPwError('');
    setPlaceComPwSuccess('');
    if (!newPlaceComInput.trim() || newPlaceComInput.trim().length < 4) {
      setPlaceComPwError('Passcode must be at least 4 characters.');
      return;
    }
    const cleanPw = newPlaceComInput.trim();
    saveStoredPlaceComPassword(cleanPw);
    setPlaceComPassword(cleanPw);
    try {
      await sharedDataService.updatePlaceComPassword(cleanPw);
    } catch {}
    setPlaceComPwSuccess('Placement Committee passcode updated & broadcasted across all student devices!');
    setNewPlaceComInput('');
    notifySave('Placement Committee passcode');
    setTimeout(() => setPlaceComPwSuccess(''), 4000);
  };

  const notifySave = (label: string) => {
    setSaveSuccess(`${label} updated! All students will see changes immediately.`);
    setTimeout(() => setSaveSuccess(null), 4000);
  };

  // Dining Menu Comma-Separated Quick Add & Editor State
  const [quickMenuDay, setQuickMenuDay] = useState<string>('Monday');
  const [quickMenuSlot, setQuickMenuSlot] = useState<'breakfast' | 'lunch' | 'snacks' | 'dinner'>('breakfast');
  const [quickMenuMode, setQuickMenuMode] = useState<'append' | 'replace'>('append');
  const [quickMenuCommaInput, setQuickMenuCommaInput] = useState<string>('');
  const [slotCommaInputs, setSlotCommaInputs] = useState<Record<string, string>>({});
  const [menuDayFilter, setMenuDayFilter] = useState<string>('ALL');

  const parseCommaOrNewlineItems = (raw: string): string[] => {
    return raw
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  };

  const handleMenuItemChange = async (
    menuIndex: number,
    slot: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    newItemsStr: string
  ) => {
    const updatedMenus = [...sharedData.menus];
    updatedMenus[menuIndex] = {
      ...updatedMenus[menuIndex],
      [slot]: parseCommaOrNewlineItems(newItemsStr)
    };
    try {
      await sharedDataService.updateMenus(updatedMenus);
      setSharedData(sharedDataService.getAllData());
      notifySave('Menu (Synced live to all students)');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error updating menu');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleQuickCommaMenuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedItems = parseCommaOrNewlineItems(quickMenuCommaInput);
    if (parsedItems.length === 0) return;

    const updatedMenus = sharedData.menus.map((menu) => {
      if (quickMenuDay !== 'ALL' && menu.dayName.toLowerCase() !== quickMenuDay.toLowerCase()) {
        return menu;
      }
      const existing = menu[quickMenuSlot] || [];
      const merged =
        quickMenuMode === 'replace'
          ? parsedItems
          : Array.from(new Set([...existing, ...parsedItems]));
      return {
        ...menu,
        [quickMenuSlot]: merged
      };
    });

    try {
      await sharedDataService.updateMenus(updatedMenus);
      setSharedData(sharedDataService.getAllData());
      setQuickMenuCommaInput('');
      const targetLabel = quickMenuDay === 'ALL' ? 'All 7 Days' : quickMenuDay;
      notifySave(
        `${parsedItems.length} menu ${parsedItems.length === 1 ? 'item' : 'items'} (${quickMenuSlot}) ${
          quickMenuMode === 'replace' ? 'replaced' : 'added'
        } for ${targetLabel}`
      );
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error updating menu items');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleSlotCommaAppend = async (
    menuIndex: number,
    slot: 'breakfast' | 'lunch' | 'snacks' | 'dinner'
  ) => {
    const key = `${menuIndex}_${slot}`;
    const raw = slotCommaInputs[key] || '';
    const parsedItems = parseCommaOrNewlineItems(raw);
    if (parsedItems.length === 0) return;

    const updatedMenus = [...sharedData.menus];
    const existing = updatedMenus[menuIndex][slot] || [];
    updatedMenus[menuIndex] = {
      ...updatedMenus[menuIndex],
      [slot]: Array.from(new Set([...existing, ...parsedItems]))
    };

    try {
      await sharedDataService.updateMenus(updatedMenus);
      setSharedData(sharedDataService.getAllData());
      setSlotCommaInputs((prev) => ({ ...prev, [key]: '' }));
      notifySave(
        `Added ${parsedItems.length} ${parsedItems.length === 1 ? 'dish' : 'dishes'} to ${updatedMenus[menuIndex].dayName} ${slot}`
      );
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error adding menu items');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleRemoveSingleMenuItem = async (
    menuIndex: number,
    slot: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    itemIndex: number
  ) => {
    const updatedMenus = [...sharedData.menus];
    const existing = updatedMenus[menuIndex][slot] || [];
    updatedMenus[menuIndex] = {
      ...updatedMenus[menuIndex],
      [slot]: existing.filter((_, idx) => idx !== itemIndex)
    };
    try {
      await sharedDataService.updateMenus(updatedMenus);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Removed dish from ${updatedMenus[menuIndex].dayName} ${slot}`);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error removing menu item');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Class / Timetable Form Handlers
  const handleOpenAddClass = (defaultDiv?: Division) => {
    setClassFormError('');
    setEditingClassId(null);
    setClassSubject('');
    setClassSubjectCode('');
    setClassFaculty('');
    setClassRoom('L05');
    setClassStartTime('09:30');
    setClassEndTime('11:00');
    setClassSessionType('Core Lecture');
    setClassOverrideStatus('normal');
    setClassOverrideRoom('');
    setClassOverrideNote('');
    if (defaultDiv) {
      setClassDivision(defaultDiv);
    } else if (timetableFilterDiv !== 'ALL') {
      setClassDivision(timetableFilterDiv);
    }
    setIsAddingClass(true);
  };

  const handleOpenEditClass = (cls: ClassSession) => {
    setClassFormError('');
    setEditingClassId(cls.id);
    setClassDivision(cls.division);
    setClassDay(cls.day);
    setClassStartTime(cls.startTime);
    setClassEndTime(cls.endTime);
    setClassSubject(cls.subject);
    setClassSubjectCode(cls.subjectCode || '');
    setClassFaculty(cls.faculty);
    setClassRoom(cls.classroom);
    setClassSessionType(cls.sessionType || 'Core Lecture');
    setClassOverrideStatus(cls.overrideStatus || 'normal');
    setClassOverrideRoom(cls.overrideRoom || '');
    setClassOverrideNote(cls.overrideNote || '');
    setIsAddingClass(true);
  };

  const handleQuickClassOverride = async (
    cls: ClassSession,
    nextStatus: ClassOverrideStatus
  ) => {
    const updated = sharedData.timetable.map((c) => {
      if (c.id !== cls.id) return c;
      return {
        ...c,
        overrideStatus: nextStatus,
        overrideNote:
          nextStatus === 'normal'
            ? undefined
            : c.overrideNote ||
              (nextStatus === 'cancelled'
                ? 'Session cancelled by faculty / CR'
                : nextStatus === 'rescheduled'
                ? 'Rescheduled — check updated slot'
                : nextStatus === 'room_changed'
                ? 'Classroom shifted for today'
                : 'Extra lecture scheduled')
      };
    });
    try {
      await sharedDataService.updateTimetable(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        `Div ${cls.division} · ${cls.subject} marked as "${nextStatus.replace('_', ' ').toUpperCase()}" (Live)`
      );
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error updating class status');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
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

    const cleanSession: ClassSession = {
      id: editingClassId || 'cls-' + Date.now(),
      division: classDivision,
      day: classDay,
      startTime: classStartTime,
      endTime: classEndTime,
      subject: classSubject.trim(),
      subjectCode: classSubjectCode.trim() || classSubject.trim().slice(0, 4).toUpperCase(),
      faculty: classFaculty.trim(),
      classroom: classRoom.trim(),
      sessionType: classSessionType,
      overrideStatus: classOverrideStatus,
      overrideRoom: classOverrideRoom.trim() || undefined,
      overrideNote: classOverrideNote.trim() || undefined
    };

    setIsClassSubmitting(true);
    setClassFormError('');

    let updated: ClassSession[];
    if (editingClassId) {
      updated = sharedData.timetable.map((c) => (c.id === editingClassId ? cleanSession : c));
    } else {
      updated = [cleanSession, ...sharedData.timetable];
    }

    try {
      await sharedDataService.updateTimetable(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        editingClassId
          ? `Class '${cleanSession.subject}' (Div ${cleanSession.division}) updated & broadcasted!`
          : `Class '${cleanSession.subject}' (Div ${cleanSession.division}) added & broadcasted!`
      );
      setIsAddingClass(false);
      setEditingClassId(null);
      setClassSubject('');
      setClassFaculty('');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving class');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsClassSubmitting(false);
    }
  };

  const handleDeleteClass = async (id: string, subjectName?: string) => {
    const updated = sharedData.timetable.filter((c) => c.id !== id);
    try {
      await sharedDataService.updateTimetable(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Class ${subjectName ? `'${subjectName}' ` : ''}removed (Updated live for all users)`);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting class');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Timetable Google Sheet Sync Handlers
  const handleSyncTimetableGoogleSheet = async () => {
    const targetUrl = timetableSheetUrlInput.trim() || sharedData.timetableGoogleSheetUrl?.trim();
    if (!targetUrl) {
      setTimetableSheetSyncError('Please enter a Google Sheet URL or ID.');
      return;
    }
    setIsTimetableSheetSyncing(true);
    setTimetableSheetSyncError(null);
    setTimetableSheetSyncSuccess(null);

    try {
      const res = await sharedDataService.syncTimetableFromGoogleSheet(targetUrl, timetableSyncMode);
      setSharedData(sharedDataService.getAllData());
      setTimetableSheetSyncSuccess(
        `Successfully imported & broadcasted ${res.count} classes across all divisions! Live on every student device.`
      );
      notifySave(`Synced ${res.count} classes from Google Sheet`);
      setTimeout(() => setTimetableSheetSyncSuccess(null), 6000);
    } catch (err: any) {
      setTimetableSheetSyncError(
        err?.message || 'Failed to sync timetable. Ensure Google Sheet sharing is set to "Anyone with the link can view".'
      );
      setTimeout(() => setTimetableSheetSyncError(null), 8000);
    } finally {
      setIsTimetableSheetSyncing(false);
    }
  };

  const handleSaveTimetableSheetConfig = async () => {
    try {
      await sharedDataService.updateTimetableGoogleSheetConfig(
        timetableSheetUrlInput.trim(),
        timetableSheetAutoSync
      );
      setSharedData(sharedDataService.getAllData());
      notifySave('Timetable Google Sheet settings saved');
    } catch (err: any) {
      setTimetableSheetSyncError(err?.message || 'Error saving settings');
    }
  };

  const handleCopyTimetableTemplate = () => {
    navigator.clipboard.writeText(TIMETABLE_GOOGLE_SHEET_TEMPLATE_CSV);
    setIsCopiedTimetableTemplate(true);
    setTimeout(() => setIsCopiedTimetableTemplate(false), 2500);
  };

  const handleDownloadTimetableStarterCsv = () => {
    const blob = new Blob([TIMETABLE_GOOGLE_SHEET_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Academix_All_Divisions_Timetable_Template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreateTimetableSheetInDrive = async () => {
    let token = await getAccessToken();
    if (!token && !adminUser) {
      try {
        await signInAdminWithGoogle();
        token = await getAccessToken();
      } catch (e: any) {
        setTimetableSheetSyncError('Please sign in with Google to create the sheet in your Google Drive.');
        return;
      }
    }
    token = await getAccessToken();
    if (!token) {
      setTimetableSheetSyncError('Google authentication required. Sign in with Google at top right of Admin modal.');
      return;
    }

    setIsCreatingTimetableSheet(true);
    setTimetableSheetSyncError(null);
    setTimetableSheetSyncSuccess(null);
    try {
      const res = await createTimetableSpreadsheet(token);
      setTimetableSheetUrlInput(res.spreadsheetUrl);
      await sharedDataService.updateTimetableGoogleSheetConfig(res.spreadsheetUrl, true);
      await sharedDataService.syncTimetableFromGoogleSheet(res.spreadsheetUrl, 'replace');
      setSharedData(sharedDataService.getAllData());
      setTimetableSheetSyncSuccess(`Google Sheet "${res.title}" created in your Google Drive! Linked and synced.`);
      notifySave('Created & linked Timetable Google Sheet in your Drive');
    } catch (err: any) {
      setTimetableSheetSyncError(err?.message || 'Failed to create Google Sheet in Drive');
    } finally {
      setIsCreatingTimetableSheet(false);
    }
  };

  const handleFetchTimetableDriveSheets = async () => {
    let token = await getAccessToken();
    if (!token && !adminUser) {
      try {
        await signInAdminWithGoogle();
        token = await getAccessToken();
      } catch (e: any) {
        setTimetableSheetSyncError('Please sign in with Google to browse your Google Drive spreadsheets.');
        return;
      }
    }
    token = await getAccessToken();
    if (!token) {
      setTimetableSheetSyncError('Please sign in with Google to view your spreadsheets.');
      return;
    }

    setIsListingTimetableDriveSheets(true);
    setTimetableSheetSyncError(null);
    try {
      const sheets = await listUserSpreadsheets(token);
      setTimetableDriveSheetsList(sheets);
      setShowTimetableDrivePicker(true);
    } catch (err: any) {
      setTimetableSheetSyncError(err?.message || 'Failed to fetch spreadsheets from Google Drive.');
    } finally {
      setIsListingTimetableDriveSheets(false);
    }
  };

  // Student Group Form Handlers
  const handleOpenAddGroup = () => {
    setGroupFormError('');
    setEditingGroupId(null);
    setGroupDivision('A');
    setGroupName(`Group ${sharedData.groups.length + 1}`);
    setGroupLeader('');
    setGroupMembersStr('');
    setGroupProject('');
    setIsAddingGroup(true);
  };

  const handleOpenEditGroup = (grp: StudentGroup) => {
    setGroupFormError('');
    setEditingGroupId(grp.id);
    setGroupDivision(grp.division);
    setGroupName(grp.groupName);
    setGroupLeader(grp.leader || '');
    setGroupMembersStr(grp.members.join('\n'));
    setGroupProject(grp.assignedProject || '');
    setIsAddingGroup(true);
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setGroupFormError('Please enter a Group Name (e.g. Group 1).');
      return;
    }
    const members = groupMembersStr
      .split(/[\n,]+/)
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    if (members.length === 0) {
      setGroupFormError('Please add at least one member name.');
      return;
    }

    const cleanGroup: StudentGroup = {
      id: editingGroupId || 'grp-' + Date.now(),
      division: groupDivision,
      groupName: groupName.trim(),
      members,
      leader: groupLeader.trim() || undefined,
      assignedProject: groupProject.trim() || undefined
    };

    setIsGroupSubmitting(true);
    setGroupFormError('');

    let updated: StudentGroup[];
    if (editingGroupId) {
      updated = sharedData.groups.map((g) => (g.id === editingGroupId ? cleanGroup : g));
    } else {
      updated = [...sharedData.groups, cleanGroup];
    }

    try {
      await sharedDataService.updateGroups(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        editingGroupId
          ? `Group '${cleanGroup.groupName}' (Div ${cleanGroup.division}) updated & broadcasted!`
          : `Group '${cleanGroup.groupName}' (Div ${cleanGroup.division}) added & broadcasted!`
      );
      setIsAddingGroup(false);
      setEditingGroupId(null);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving student group');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsGroupSubmitting(false);
    }
  };

  const handleDeleteGroup = async (id: string, name?: string) => {
    const updated = sharedData.groups.filter((g) => g.id !== id);
    try {
      await sharedDataService.updateGroups(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Group ${name ? `'${name}' ` : ''}removed (Updated live for all students)`);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting student group');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Holiday Form Handlers
  const handleOpenAddHoliday = () => {
    setHolidayFormError('');
    setEditingHolidayId(null);
    setHolidayTitle('');
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 14);
    setHolidayDate(defaultDate.toISOString().split('T')[0]);
    setHolidayType('Festival');
    setHolidayDescription('');
    setIsAddingHoliday(true);
  };

  const handleOpenEditHoliday = (hol: CollegeHoliday) => {
    setHolidayFormError('');
    setEditingHolidayId(hol.id);
    setHolidayTitle(hol.title);
    setHolidayDate(hol.date);
    setHolidayType(hol.type || 'Festival');
    setHolidayDescription(hol.description || '');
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
      id: editingHolidayId || 'hol-' + Date.now(),
      title: holidayTitle.trim(),
      date: holidayDate,
      type: holidayType,
      description: holidayDescription.trim() || undefined
    };

    setIsHolidaySubmitting(true);
    setHolidayFormError('');

    let updated: CollegeHoliday[];
    if (editingHolidayId) {
      updated = sharedData.holidays.map((h) => (h.id === editingHolidayId ? newHol : h)).sort((a, b) => a.date.localeCompare(b.date));
    } else {
      updated = [...sharedData.holidays, newHol].sort((a, b) => a.date.localeCompare(b.date));
    }

    try {
      await sharedDataService.updateHolidays(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        editingHolidayId
          ? `Holiday '${newHol.title}' updated & broadcasted to all students!`
          : `Holiday '${newHol.title}' added & broadcasted to all students!`
      );
      setIsAddingHoliday(false);
      setEditingHolidayId(null);
      setHolidayTitle('');
      setHolidayDescription('');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving holiday');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsHolidaySubmitting(false);
    }
  };

  const handleDeleteHoliday = async (id: string, title?: string) => {
    const updated = sharedData.holidays.filter((h) => h.id !== id);
    try {
      await sharedDataService.updateHolidays(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Holiday ${title ? `'${title}' ` : ''}deleted (Broadcasted to all students)`);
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

    const cleanPayload: ClubActivity = {
      id: editingActivityId || 'act-' + Date.now(),
      title: activityTitle.trim(),
      clubName: activityClubName.trim(),
      date: activityDate,
      time: activityTime.trim(),
      location: activityLocation.trim(),
      description: activityDescription.trim() || 'Club & Committee event session.',
      isImportant: Boolean(activityIsImportant)
    };
    if (activityRegLink.trim()) {
      cleanPayload.registrationLink = activityRegLink.trim();
    }

    setIsActivitySubmitting(true);
    setActivityFormError('');

    const currentActivities = sharedDataService.getActivities();
    let updated: ClubActivity[];
    if (editingActivityId) {
      updated = currentActivities.map((a) => (a.id === editingActivityId ? cleanPayload : a));
    } else {
      updated = [cleanPayload, ...currentActivities];
    }

    try {
      await sharedDataService.updateActivities(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        editingActivityId
          ? `Event '${cleanPayload.title}' updated & broadcasted!`
          : `Event '${cleanPayload.title}' added & broadcasted to dashboard!`
      );
      setIsAddingActivity(false);
      setEditingActivityId(null);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving club activity to cloud');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsActivitySubmitting(false);
    }
  };

  const handleDeleteActivity = async (id: string, title?: string) => {
    const currentActivities = sharedDataService.getActivities();
    const updated = currentActivities.filter((a) => a.id !== id);
    try {
      await sharedDataService.updateActivities(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Event ${title ? `'${title}' ` : ''}deleted (Updated live across all devices)`);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting club event');
      setTimeout(() => setCloudSyncError(null), 5000);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Event ${title ? `'${title}' ` : ''}deleted locally`);
    }
  };

  const handleSyncGoogleSheet = async () => {
    const targetUrl = sheetUrlInput.trim() || sharedData.clubsGoogleSheetUrl?.trim();
    if (!targetUrl) {
      setSheetSyncError('Please enter a Google Sheet URL or ID.');
      return;
    }
    setIsSheetSyncing(true);
    setSheetSyncError(null);
    setSheetSyncSuccess(null);

    try {
      const res = await sharedDataService.syncActivitiesFromGoogleSheet(targetUrl);
      setSharedData(sharedDataService.getAllData());
      setSheetSyncSuccess(`Successfully imported & broadcasted ${res.count} events from Google Sheet! Live across all devices.`);
      notifySave(`Synced ${res.count} events from Google Sheet`);
      setTimeout(() => setSheetSyncSuccess(null), 6000);
    } catch (err: any) {
      setSheetSyncError(err?.message || 'Failed to sync with Google Sheet. Ensure the sheet has "Anyone with the link can view" enabled.');
      setTimeout(() => setSheetSyncError(null), 8000);
    } finally {
      setIsSheetSyncing(false);
    }
  };

  const handleSaveSheetConfig = async () => {
    try {
      await sharedDataService.updateClubsGoogleSheetConfig(sheetUrlInput.trim(), sheetAutoSync);
      setSharedData(sharedDataService.getAllData());
      notifySave('Google Sheet settings saved successfully');
    } catch (err: any) {
      setSheetSyncError(err?.message || 'Error saving settings');
    }
  };

  const handleCopySheetTemplate = () => {
    navigator.clipboard.writeText(GOOGLE_SHEET_TEMPLATE_CSV);
    setIsCopiedTemplate(true);
    setTimeout(() => setIsCopiedTemplate(false), 2500);
  };

  const handleDownloadStarterCsv = () => {
    const blob = new Blob([GOOGLE_SHEET_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Academix_Clubs_and_Committees_Template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreateSheetInDrive = async () => {
    let token = await getAccessToken();
    if (!token && !adminUser) {
      try {
        await signInAdminWithGoogle();
        token = await getAccessToken();
      } catch (e: any) {
        setSheetSyncError('Please sign in with Google to create the sheet in your Google Drive.');
        return;
      }
    }
    token = await getAccessToken();
    if (!token) {
      setSheetSyncError('Google authentication required. Click "Sign in with Google" at top right of Admin modal.');
      return;
    }

    setIsCreatingSheet(true);
    setSheetSyncError(null);
    setSheetSyncSuccess(null);
    try {
      const res = await createClubEventsSpreadsheet(token);
      setSheetUrlInput(res.spreadsheetUrl);
      await sharedDataService.updateClubsGoogleSheetConfig(res.spreadsheetUrl, true);
      // Automatically run first sync
      await sharedDataService.syncActivitiesFromGoogleSheet(res.spreadsheetUrl);
      setSharedData(sharedDataService.getAllData());
      setSheetSyncSuccess(`Google Sheet "${res.title}" created in your Google Drive! Linked and synced.`);
      notifySave('Created & linked Google Sheet in your Drive');
    } catch (err: any) {
      setSheetSyncError(err?.message || 'Failed to create Google Sheet in Drive');
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleFetchDriveSheets = async () => {
    let token = await getAccessToken();
    if (!token && !adminUser) {
      try {
        await signInAdminWithGoogle();
        token = await getAccessToken();
      } catch (e: any) {
        setSheetSyncError('Please sign in with Google to browse your Google Drive spreadsheets.');
        return;
      }
    }
    token = await getAccessToken();
    if (!token) {
      setSheetSyncError('Please sign in with Google to view your spreadsheets.');
      return;
    }

    setIsListingDriveSheets(true);
    setSheetSyncError(null);
    try {
      const sheets = await listUserSpreadsheets(token);
      setDriveSheetsList(sheets);
      setShowDrivePicker(true);
      if (sheets.length === 0) {
        setSheetSyncSuccess('No existing spreadsheets found in Drive. Click "Create in Google Drive" to make one!');
      }
    } catch (err: any) {
      setSheetSyncError(err?.message || 'Failed to list Google Spreadsheets from your Drive');
    } finally {
      setIsListingDriveSheets(false);
    }
  };

  // SIP & Placements Handlers
  const handleOpenAddPlacement = () => {
    setPlacementFormError('');
    setEditingPlacementId(null);
    setPlaceCompanyName('');
    setPlaceSector('Management Consulting');
    setPlaceRole('Summer Associate');
    setPlaceStipend('₹2,00,000 / month');
    setPlaceLocation('Mumbai / Bengaluru');
    setPlaceEligibility('All First Year MBA');
    setPlaceDriveDate('2026-10-25');
    setPlaceDriveTime('09:00 AM onwards');
    setPlaceDriveVenue('Campus Placement Cell');
    setPlaceDriveNotes('');
    setPlaceFormDeadlineDate('2026-10-20');
    setPlaceFormDeadlineTime('23:59');
    setPlaceAppUrl('');
    setPlaceJdUrl('');
    setPlacePptUrl('');
    setPlaceWebsiteUrl('');
    setPlaceSpocName('');
    setPlaceSpocRole('Senior PlaceCom SPOC');
    setPlaceSpocPhone('');
    setPlaceSpocEmail('');
    setPlaceSpocRoom('');
    setPlaceStatus('Applications Open');
    setPlaceIsImportant(false);
    setIsAddingPlacement(true);
  };

  const handleOpenEditPlacement = (p: PlacementCompany) => {
    setPlacementFormError('');
    setEditingPlacementId(p.id);
    setPlaceCompanyName(p.companyName);
    setPlaceSector(p.sector);
    setPlaceRole(p.role);
    setPlaceStipend(p.stipendOrCtc || '');
    setPlaceLocation(p.location || '');
    setPlaceEligibility(p.eligibility || '');
    setPlaceDriveDate(p.driveDate);
    setPlaceDriveTime(p.driveTime || '');
    setPlaceDriveVenue(p.driveVenue || '');
    setPlaceDriveNotes(p.driveScheduleNotes || '');
    setPlaceFormDeadlineDate(p.formDeadlineDate);
    setPlaceFormDeadlineTime(p.formDeadlineTime || '');
    setPlaceAppUrl(p.applicationLink || '');
    setPlaceJdUrl(p.jobDescriptionLink || '');
    setPlacePptUrl(p.pptLink || '');
    setPlaceWebsiteUrl(p.websiteLink || '');
    setPlaceSpocName(p.spoc?.name || '');
    setPlaceSpocRole(p.spoc?.role || '');
    setPlaceSpocPhone(p.spoc?.phone || '');
    setPlaceSpocEmail(p.spoc?.email || '');
    setPlaceSpocRoom(p.spoc?.roomOrLocation || '');
    setPlaceStatus(p.status);
    setPlaceIsImportant(Boolean(p.isImportant));
    setIsAddingPlacement(true);
  };

  const handleSavePlacement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeCompanyName.trim()) {
      setPlacementFormError('Please enter the Company Name.');
      return;
    }
    if (!placeRole.trim()) {
      setPlacementFormError('Please specify the Job Role / Title.');
      return;
    }
    if (!placeDriveDate) {
      setPlacementFormError('Please specify the Placement Drive Date.');
      return;
    }
    if (!placeFormDeadlineDate) {
      setPlacementFormError('Please specify the Application Form Deadline Date.');
      return;
    }
    if (!placeSpocName.trim()) {
      setPlacementFormError('Please specify the Company SPOC name.');
      return;
    }

    const payload: PlacementCompany = {
      id: editingPlacementId || 'place-' + Date.now(),
      companyName: placeCompanyName.trim(),
      sector: placeSector.trim() || 'General Management',
      role: placeRole.trim(),
      stipendOrCtc: placeStipend.trim(),
      location: placeLocation.trim(),
      eligibility: placeEligibility.trim() || 'First Year MBA',
      driveDate: placeDriveDate,
      driveTime: placeDriveTime.trim(),
      driveVenue: placeDriveVenue.trim(),
      driveScheduleNotes: placeDriveNotes.trim(),
      formDeadlineDate: placeFormDeadlineDate,
      formDeadlineTime: placeFormDeadlineTime.trim() || '23:59',
      spoc: {
        name: placeSpocName.trim(),
        role: placeSpocRole.trim() || 'PlaceCom Coordinator',
        phone: placeSpocPhone.trim(),
        email: placeSpocEmail.trim(),
        roomOrLocation: placeSpocRoom.trim()
      },
      status: placeStatus,
      batchTarget: 'first_year',
      isImportant: placeIsImportant
    };

    if (placeAppUrl.trim()) payload.applicationLink = placeAppUrl.trim();
    if (placeJdUrl.trim()) payload.jobDescriptionLink = placeJdUrl.trim();
    if (placePptUrl.trim()) payload.pptLink = placePptUrl.trim();
    if (placeWebsiteUrl.trim()) payload.websiteLink = placeWebsiteUrl.trim();

    setIsPlacementSubmitting(true);
    setPlacementFormError('');

    const currentPlacements = sharedDataService.getPlacements();
    let updated: PlacementCompany[];
    if (editingPlacementId) {
      updated = currentPlacements.map((p) => (p.id === editingPlacementId ? payload : p));
    } else {
      updated = [payload, ...currentPlacements];
    }

    try {
      await sharedDataService.updatePlacements(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        editingPlacementId
          ? `Company '${payload.companyName}' details updated & broadcasted!`
          : `Company '${payload.companyName}' added to SIP & Placements!`
      );
      setIsAddingPlacement(false);
      setEditingPlacementId(null);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving placement company');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsPlacementSubmitting(false);
    }
  };

  const handleDeletePlacement = async (id: string, name?: string) => {
    const currentPlacements = sharedDataService.getPlacements();
    const updated = currentPlacements.filter((p) => p.id !== id);
    try {
      await sharedDataService.updatePlacements(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Company ${name ? `'${name}' ` : ''}removed from Placements`);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting placement company');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  // Live Placements Google Sheet Sync
  const [placementSheetUrl, setPlacementSheetUrl] = useState<string>(
    () => sharedDataService.getAllData().placementsGoogleSheetUrl || ''
  );
  const [isPlacementSheetSyncing, setIsPlacementSheetSyncing] = useState<boolean>(false);
  const [placementSheetMsg, setPlacementSheetMsg] = useState<string | null>(null);

  const handleSyncPlacementSheet = async () => {
    if (!placementSheetUrl.trim()) return;
    setIsPlacementSheetSyncing(true);
    setPlacementSheetMsg(null);
    try {
      await sharedDataService.updatePlacementsGoogleSheetConfig(placementSheetUrl.trim(), true);
      const res = await sharedDataService.syncPlacementsFromGoogleSheet(placementSheetUrl.trim());
      setSharedData(sharedDataService.getAllData());
      setPlacementSheetMsg(`Successfully synced ${res.count} companies from Google Sheet!`);
      notifySave('Placements from Google Sheet');
    } catch (err: any) {
      setPlacementSheetMsg(`Error: ${err?.message || 'Failed to sync with Google Sheet'}`);
    } finally {
      setIsPlacementSheetSyncing(false);
    }
  };

  const handleOpenAddExam = () => {
    setExamFormError('');
    setEditingExamId(null);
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

  const handleOpenEditExam = (ex: Examination) => {
    setExamFormError('');
    setEditingExamId(ex.id);
    setExamSubject(ex.subject);
    setExamName(ex.examName);
    setExamDate(ex.date);
    setExamStartTime(ex.startTime);
    setExamEndTime(ex.endTime);
    setExamLocation(ex.location || 'Auditorium / Exam Hall B');
    setExamInstructions(ex.instructions || '');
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
      id: editingExamId || 'ex-' + Date.now(),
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

    let updated: Examination[];
    if (editingExamId) {
      updated = sharedData.examinations.map((e) => (e.id === editingExamId ? newEx : e));
    } else {
      updated = [...sharedData.examinations, newEx];
    }

    try {
      await sharedDataService.updateExaminations(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(
        editingExamId
          ? `Examination '${newEx.subject}' updated & broadcasted to all students!`
          : `Examination '${newEx.subject}' added & broadcasted to all students!`
      );
      setIsAddingExam(false);
      setEditingExamId(null);
      setExamSubject('');
      setExamInstructions('');
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error saving exam');
      setTimeout(() => setCloudSyncError(null), 5000);
    } finally {
      setIsExamSubmitting(false);
    }
  };

  const handleDeleteExam = async (id: string, subjectName?: string) => {
    const updated = sharedData.examinations.filter((e) => e.id !== id);
    try {
      await sharedDataService.updateExaminations(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Exam ${subjectName ? `'${subjectName}' ` : ''}deleted (Synced live to all students)`);
    } catch (err: any) {
      setCloudSyncError(err?.message || 'Error deleting exam');
      setTimeout(() => setCloudSyncError(null), 5000);
    }
  };

  const handleBroadcastAllToCloud = async () => {
    try {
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

  // NMIMS Roster Excel Import & Multi-Sheet Scanning Handlers
  const handleRosterExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingRoster(true);
    setRosterFeedback(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });

      if (!workbook || !workbook.SheetNames || workbook.SheetNames.length === 0) {
        setRosterFeedback({ type: 'error', text: 'The uploaded file is empty or could not be read.' });
        setIsUploadingRoster(false);
        return;
      }

      const extractedUsers: AuthorizedUserRecord[] = [];
      const seenEmails = new Set<string>();

      // Scan all sheets in the Excel workbook
      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) return;

        // 1. Try structured rows with column matching
        const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        if (Array.isArray(rows)) {
          rows.forEach((row) => {
            let emailVal = '';
            let nameVal = '';
            let roleVal: 'student' | 'faculty' = 'student';
            let divVal = '';

            Object.entries(row).forEach(([key, val]) => {
              const k = key.toLowerCase().trim();
              const v = String(val).trim();

              if (k.includes('email') || k.includes('mail') || k.includes('username') || k.includes('id')) {
                emailVal = v;
              } else if (k.includes('name') || k.includes('student') || k.includes('faculty')) {
                if (!nameVal) nameVal = v;
              } else if (k.includes('div') || k.includes('sec') || k.includes('section')) {
                divVal = v.toUpperCase();
              } else if (k.includes('role') || k.includes('type')) {
                if (v.toLowerCase().includes('faculty') || v.toLowerCase().includes('prof')) {
                  roleVal = 'faculty';
                }
              }

              if (!emailVal && (v.endsWith('@nmims.edu') || v.endsWith('@nmims.in') || v.includes('@nmims.'))) {
                emailVal = v;
              }
            });

            const cleanEmail = emailVal.trim().toLowerCase();
            if (cleanEmail && isNmimsEmail(cleanEmail) && !seenEmails.has(cleanEmail)) {
              seenEmails.add(cleanEmail);
              extractedUsers.push({
                email: cleanEmail,
                name: nameVal || extractNameFromNmimsEmail(cleanEmail),
                role: roleVal || detectRoleFromEmail(cleanEmail),
                division: divVal || '',
                batch: 'MBA 2026',
                addedAt: new Date().toISOString()
              });
            }
          });
        }

        // 2. Comprehensive raw cell scan for any NMIMS institutional addresses
        Object.keys(sheet).forEach((cellKey) => {
          if (cellKey.startsWith('!')) return;
          const cell = sheet[cellKey];
          if (cell && cell.v !== undefined && cell.v !== null) {
            const str = String(cell.v).trim().toLowerCase();
            const matches = str.match(/[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)*nmims\.(?:in|edu)/g);
            if (matches) {
              matches.forEach((m) => {
                const clean = m.trim().toLowerCase();
                if (clean && !seenEmails.has(clean)) {
                  seenEmails.add(clean);
                  extractedUsers.push({
                    email: clean,
                    name: extractNameFromNmimsEmail(clean),
                    role: detectRoleFromEmail(clean),
                    division: '',
                    batch: 'MBA 2026',
                    addedAt: new Date().toISOString()
                  });
                }
              });
            }
          }
        });
      });

      if (extractedUsers.length === 0) {
        setRosterFeedback({
          type: 'error',
          text: `No valid NMIMS emails ending in @nmims.in or @nmims.edu found in "${file.name}". Please ensure column header has "Email" or cells contain official NMIMS addresses.`
        });
        setIsUploadingRoster(false);
        return;
      }

      await sharedDataService.updateAuthorizedUsers(extractedUsers);
      setSharedData(sharedDataService.getAllData());
      setRosterFeedback({
        type: 'success',
        text: `Successfully imported & published ${extractedUsers.length} authorized NMIMS emails from "${file.name}" to Cloud!`
      });
      notifySave(`Published ${extractedUsers.length} authorized NMIMS emails`);
    } catch (err: any) {
      console.error('Failed reading Excel file:', err);
      setRosterFeedback({
        type: 'error',
        text: err?.message || 'Failed to read or parse the Excel file.'
      });
    } finally {
      setIsUploadingRoster(false);
      e.target.value = '';
    }
  };

  const handleBulkAddRoster = async () => {
    if (!bulkRosterText.trim()) return;
    const matches = bulkRosterText.match(/[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)*nmims\.(?:in|edu)/g) || [];
    if (matches.length === 0) {
      setRosterFeedback({
        type: 'error',
        text: 'No valid NMIMS emails found in pasted text. Emails must end with @nmims.in or @nmims.edu'
      });
      return;
    }

    const existing = sharedData.authorizedUsers || [];
    const seen = new Set(existing.map((u) => u.email));
    const newRecords: AuthorizedUserRecord[] = [];

    matches.forEach((m) => {
      const clean = m.trim().toLowerCase();
      if (!seen.has(clean)) {
        seen.add(clean);
        newRecords.push({
          email: clean,
          name: extractNameFromNmimsEmail(clean),
          role: detectRoleFromEmail(clean),
          batch: 'MBA 2026',
          addedAt: new Date().toISOString()
        });
      }
    });

    if (newRecords.length === 0) {
      setRosterFeedback({
        type: 'info',
        text: 'All pasted emails are already present in the authorized roster.'
      });
      return;
    }

    const combined = [...existing, ...newRecords];
    try {
      await sharedDataService.updateAuthorizedUsers(combined);
      setSharedData(sharedDataService.getAllData());
      setBulkRosterText('');
      setShowBulkAddRoster(false);
      setRosterFeedback({
        type: 'success',
        text: `Successfully added ${newRecords.length} new authorized emails to the active roster!`
      });
      notifySave(`Added ${newRecords.length} emails`);
    } catch (err: any) {
      setRosterFeedback({ type: 'error', text: err?.message || 'Failed saving to cloud' });
    }
  };

  const handleExportRosterToExcel = () => {
    const list = sharedData.authorizedUsers || [];
    if (list.length === 0) {
      notifySave('No roster data to export');
      return;
    }
    const dataToExport = list.map((u, i) => ({
      'S.No': i + 1,
      'Email Address': u.email,
      'Full Name': u.name || '',
      'Role': u.role || 'student',
      'Division': u.division || '',
      'Batch': u.batch || 'MBA',
      'Added At': u.addedAt || ''
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'NMIMS_Authorized_Roster');
    XLSX.writeFile(wb, 'NMIMS_AcadeMIX_Authorized_Roster.xlsx');
    notifySave('Roster exported as NMIMS_AcadeMIX_Authorized_Roster.xlsx');
  };

  const handleAddManualUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualUserEmail.trim().toLowerCase();
    if (!clean || !isNmimsEmail(clean)) {
      setRosterFeedback({ type: 'error', text: 'Email must end in @nmims.in or @nmims.edu' });
      return;
    }
    const existing = sharedData.authorizedUsers || [];
    if (existing.some((u) => u.email === clean)) {
      setRosterFeedback({ type: 'error', text: `${clean} is already present in the roster!` });
      return;
    }
    const updated = [
      ...existing,
      {
        email: clean,
        name: manualUserName.trim() || extractNameFromNmimsEmail(clean),
        role: manualUserRole,
        division: manualUserDiv,
        addedAt: new Date().toISOString()
      }
    ];
    try {
      await sharedDataService.updateAuthorizedUsers(updated);
      setSharedData(sharedDataService.getAllData());
      setManualUserEmail('');
      setManualUserName('');
      setShowManualAddUser(false);
      setRosterFeedback({ type: 'success', text: `Added ${clean} to authorized roster.` });
      notifySave(`Added ${clean}`);
    } catch (err: any) {
      setRosterFeedback({ type: 'error', text: err?.message || 'Failed saving to cloud' });
    }
  };

  const handleDeleteUser = async (emailToDelete: string) => {
    const existing = sharedData.authorizedUsers || [];
    const updated = existing.filter((u) => u.email !== emailToDelete);
    try {
      await sharedDataService.updateAuthorizedUsers(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Removed ${emailToDelete}`);
    } catch (err: any) {
      notifySave('Failed updating cloud roster');
    }
  };

  const handleClearRoster = async () => {
    if (!window.confirm('Are you sure you want to clear all roster entries? The portal will revert to domain-only access (allowing all @nmims.in and @nmims.edu users).')) {
      return;
    }
    try {
      await sharedDataService.updateAuthorizedUsers([]);
      setSharedData(sharedDataService.getAllData());
      setRosterFeedback({ type: 'info', text: 'Roster cleared. Portal is in open domain validation mode.' });
      notifySave('Roster cleared');
    } catch (err: any) {
      notifySave('Failed clearing roster');
    }
  };

  // Contacts Management Handlers
  const handleOpenAddContact = () => {
    setEditingContactId(null);
    setContactName('');
    setContactDesignation('');
    setContactDepartment('Administration');
    setContactPhone('');
    setContactEmail('');
    setContactOffice('');
    setIsAddingContact(true);
  };

  const handleOpenEditContact = (c: ImportantContact) => {
    setEditingContactId(c.id);
    setContactName(c.name);
    setContactDesignation(c.designation);
    setContactDepartment(c.department);
    setContactPhone(c.phoneNumber);
    setContactEmail(c.email || '');
    setContactOffice(c.office || '');
    setIsAddingContact(true);
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) {
      notifySave('Name and Phone Number are required');
      return;
    }
    const current = sharedData.contacts || [];
    let updated: ImportantContact[];
    if (editingContactId) {
      updated = current.map((c) =>
        c.id === editingContactId
          ? {
              ...c,
              name: contactName.trim(),
              designation: contactDesignation.trim(),
              department: contactDepartment.trim(),
              phoneNumber: contactPhone.trim(),
              email: contactEmail.trim(),
              office: contactOffice.trim()
            }
          : c
      );
    } else {
      const newContact: ImportantContact = {
        id: `con-${Date.now()}`,
        name: contactName.trim(),
        designation: contactDesignation.trim(),
        department: contactDepartment.trim(),
        phoneNumber: contactPhone.trim(),
        email: contactEmail.trim(),
        office: contactOffice.trim()
      };
      updated = [newContact, ...current];
    }
    try {
      await sharedDataService.updateContacts(updated);
      setSharedData(sharedDataService.getAllData());
      setIsAddingContact(false);
      setEditingContactId(null);
      notifySave(editingContactId ? 'Contact updated in cloud' : 'New contact added to directory');
    } catch (err: any) {
      notifySave('Failed saving contact');
    }
  };

  const handleDeleteContact = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from directory?`)) return;
    const current = sharedData.contacts || [];
    const updated = current.filter((c) => c.id !== id);
    try {
      await sharedDataService.updateContacts(updated);
      setSharedData(sharedDataService.getAllData());
      notifySave(`Deleted ${name}`);
    } catch (err: any) {
      notifySave('Failed deleting contact');
    }
  };

  const handleResetContactsToDefault = async () => {
    if (!window.confirm('Reset all contacts to the official SVKM NMIMS Hyderabad emergency & administration baseline?')) {
      return;
    }
    try {
      await sharedDataService.updateContacts(INITIAL_CONTACTS);
      setSharedData(sharedDataService.getAllData());
      notifySave('Contacts reset to official NMIMS directory');
    } catch (err: any) {
      notifySave('Failed resetting contacts');
    }
  };

  const handleExportContactsToExcel = () => {
    const list = sharedData.contacts || [];
    if (list.length === 0) {
      notifySave('No contacts to export');
      return;
    }
    const dataToExport = list.map((c, i) => ({
      'S.No': i + 1,
      'Name': c.name,
      'Designation': c.designation,
      'Department': c.department,
      'Phone Number': c.phoneNumber,
      'Email': c.email || '',
      'Office / Location': c.office || ''
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'NMIMS_Directory');
    XLSX.writeFile(wb, 'NMIMS_Campus_Contacts_Directory.xlsx');
    notifySave('Contacts directory exported as Excel');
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

                {/* Role-Based Admin Scope Switcher (Super Admin / Faculty & Dean / Class Rep CR / Mess Committee) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-neutral-100/80 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-500 dark:text-neutral-400">
                      Governance Role View:
                    </span>
                    <span className="text-[11px] text-neutral-600 dark:text-neutral-300">
                      {adminRoleScope === 'super_admin'
                        ? 'Full Campus Administration & Enterprise Suite'
                        : adminRoleScope === 'faculty_dean'
                        ? 'Dean / Chairperson & Faculty SAP Governance'
                        : adminRoleScope === 'class_rep'
                        ? 'Class Representative (Timetable, Groups, Exams)'
                        : 'Mess Committee (Dining Hall Menus)'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'super_admin', label: 'Super Admin' },
                        { id: 'faculty_dean', label: 'Faculty / Dean' },
                        { id: 'class_rep', label: 'Class Rep (CR)' },
                        { id: 'mess_committee', label: 'Mess Committee' }
                      ] as const
                    ).map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => {
                          setAdminRoleScope(role.id);
                          if (role.id === 'faculty_dean') {
                            setActiveAdminTab('enterprise');
                          } else if (role.id === 'class_rep' && !['timetable', 'groups', 'exams', 'holidays'].includes(activeAdminTab)) {
                            setActiveAdminTab('timetable');
                          } else if (role.id === 'mess_committee') {
                            setActiveAdminTab('menus');
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          adminRoleScope === role.id
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                            : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        {role.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-2 border-b border-neutral-100 dark:border-neutral-800">
                  {[
                    { id: 'enterprise', label: 'SVKM Enterprise & SAP Suite', icon: Building, roles: ['super_admin', 'faculty_dean'] },
                    { id: 'menus', label: 'Dining Menus', icon: Utensils, roles: ['super_admin', 'mess_committee'] },
                    { id: 'timetable', label: 'Division Timetables', icon: Calendar, roles: ['super_admin', 'faculty_dean', 'class_rep'] },
                    { id: 'groups', label: 'Student Groups', icon: Users, roles: ['super_admin', 'faculty_dean', 'class_rep'] },
                    { id: 'clubs', label: 'Clubs & Events', icon: Sparkles, roles: ['super_admin'] },
                    { id: 'placements', label: 'SIP & Placements', icon: Briefcase, roles: ['super_admin', 'faculty_dean'] },
                    { id: 'exams', label: 'Examinations', icon: Award, roles: ['super_admin', 'faculty_dean', 'class_rep'] },
                    { id: 'holidays', label: 'Holiday Calendar', icon: Calendar, roles: ['super_admin', 'faculty_dean', 'class_rep'] },
                    { id: 'contacts', label: 'Important Contacts', icon: Phone, roles: ['super_admin'] },
                    { id: 'roster', label: 'NMIMS Access Roster', icon: ShieldCheck, roles: ['super_admin', 'faculty_dean'] },
                    { id: 'config', label: 'Portal & Cloud Sync', icon: Link, roles: ['super_admin'] },
                    { id: 'security', label: 'Admin Password', icon: KeyRound, roles: ['super_admin'] }
                  ]
                    .filter((tab) => tab.roles.includes(adminRoleScope))
                    .map((tab) => {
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

                {/* SVKM ENTERPRISE & SAP SUITE */}
                {activeAdminTab === 'enterprise' && (
                  <EnterpriseSuitePanel
                    sharedData={sharedData}
                    onNotify={notifySave}
                  />
                )}

                {/* MENUS */}
                {activeAdminTab === 'menus' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Dining Hall Daily Menus
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Add or edit meal items separated by commas (e.g., <code className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">Poha, Jalebi, Masala Chai</code>). Changes sync live to all students.
                        </p>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={async () => {
                          try {
                            await sharedDataService.updateMenus(sharedData.menus);
                            notifySave('Dining Menus broadcasted to all students');
                          } catch (err: any) {
                            setCloudSyncError(err?.message || 'Error updating menus');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Broadcast All Menus</span>
                      </motion.button>
                    </div>

                    {/* QUICK COMMA-SEPARATED MENU BUILDER CARD */}
                    <form
                      onSubmit={handleQuickCommaMenuSubmit}
                      className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/90 border border-neutral-200/90 dark:border-neutral-800 space-y-3.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-rose-700 dark:bg-rose-500 text-white flex items-center justify-center shrink-0">
                            <Utensils className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-neutral-950 dark:text-white">
                              Quick Add Menu Items (Comma-Separated)
                            </h4>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                              Type or paste multiple dishes separated by commas to append or replace any meal slot
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Target Day
                          </label>
                          <select
                            value={quickMenuDay}
                            onChange={(e) => setQuickMenuDay(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-semibold focus:outline-none"
                          >
                            {sharedData.menus.map((m) => (
                              <option key={m.id} value={m.dayName}>
                                {m.dayName}
                              </option>
                            ))}
                            <option value="ALL">All 7 Days (Mon – Sun)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Meal Period
                          </label>
                          <select
                            value={quickMenuSlot}
                            onChange={(e) =>
                              setQuickMenuSlot(
                                e.target.value as 'breakfast' | 'lunch' | 'snacks' | 'dinner'
                              )
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-semibold capitalize focus:outline-none"
                          >
                            <option value="breakfast">Breakfast</option>
                            <option value="lunch">Lunch</option>
                            <option value="snacks">Evening Snacks</option>
                            <option value="dinner">Dinner</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Update Mode
                          </label>
                          <select
                            value={quickMenuMode}
                            onChange={(e) => setQuickMenuMode(e.target.value as 'append' | 'replace')}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-semibold focus:outline-none"
                          >
                            <option value="append">Append to existing items</option>
                            <option value="replace">Replace entire meal slot</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                          Menu Items (Separated by commas)
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={quickMenuCommaInput}
                            onChange={(e) => setQuickMenuCommaInput(e.target.value)}
                            placeholder="e.g. Paneer Butter Masala, Garlic Naan, Dal Makhani, Jeera Rice, Boondi Raita"
                            className="flex-1 px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={parseCommaOrNewlineItems(quickMenuCommaInput).length === 0}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 dark:bg-rose-500 dark:hover:bg-rose-400 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                          >
                            <Plus className="w-4 h-4" />
                            <span>
                              {quickMenuMode === 'replace' ? 'Replace Items' : 'Add Items'}
                              {parseCommaOrNewlineItems(quickMenuCommaInput).length > 0
                                ? ` (${parseCommaOrNewlineItems(quickMenuCommaInput).length})`
                                : ''}
                            </span>
                          </button>
                        </div>

                        {/* Live Preview of Parsed Comma Items */}
                        {parseCommaOrNewlineItems(quickMenuCommaInput).length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                              Preview ({parseCommaOrNewlineItems(quickMenuCommaInput).length} items):
                            </span>
                            {parseCommaOrNewlineItems(quickMenuCommaInput).map((item, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[11px] font-medium"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </form>

                    {/* Day Filter Bar */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      <button
                        type="button"
                        onClick={() => setMenuDayFilter('ALL')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          menuDayFilter === 'ALL'
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                        }`}
                      >
                        All Days (7)
                      </button>
                      {sharedData.menus.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMenuDayFilter(m.dayName)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            menuDayFilter === m.dayName
                              ? 'bg-rose-700 text-white dark:bg-rose-500'
                              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                          }`}
                        >
                          {m.dayName}
                        </button>
                      ))}
                    </div>

                    {/* Daily Menu Cards with Inline Comma-Separated Input & Removable Dish Chips */}
                    <div className="space-y-6">
                      {sharedData.menus.map((menu, mIdx) => {
                        if (menuDayFilter !== 'ALL' && menu.dayName !== menuDayFilter) {
                          return null;
                        }
                        const slots: Array<{
                          key: 'breakfast' | 'lunch' | 'snacks' | 'dinner';
                          label: string;
                        }> = [
                          { key: 'breakfast', label: 'Breakfast' },
                          { key: 'lunch', label: 'Lunch' },
                          { key: 'snacks', label: 'Snacks' },
                          { key: 'dinner', label: 'Dinner' }
                        ];

                        return (
                          <div
                            key={menu.id}
                            className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/20 space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                                {menu.dayName}
                              </h4>
                              <span className="text-[11px] text-neutral-400 font-mono">
                                Comma-separated or 1 per line
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
                              {slots.map(({ key: slotKey, label }) => {
                                const items = menu[slotKey] || [];
                                const inputKey = `${mIdx}_${slotKey}`;
                                const inlineVal = slotCommaInputs[inputKey] || '';

                                return (
                                  <div
                                    key={slotKey}
                                    className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-2.5"
                                  >
                                    <div className="space-y-2">
                                      <div className="flex items-center justify-between">
                                        <label className="font-bold text-neutral-900 dark:text-white">
                                          {label}
                                        </label>
                                        <span className="text-[10px] font-mono tabular-nums text-neutral-400">
                                          {items.length} {items.length === 1 ? 'dish' : 'dishes'}
                                        </span>
                                      </div>

                                      {/* Interactive Dish Chips */}
                                      {items.length > 0 && (
                                        <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-0.5">
                                          {items.map((dish, dIdx) => (
                                            <span
                                              key={`${dish}-${dIdx}`}
                                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-[11px]"
                                            >
                                              <span className="truncate max-w-[125px]">{dish}</span>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  handleRemoveSingleMenuItem(mIdx, slotKey, dIdx)
                                                }
                                                className="text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                                                title={`Remove ${dish}`}
                                              >
                                                ×
                                              </button>
                                            </span>
                                          ))}
                                        </div>
                                      )}

                                      {/* Quick Inline Comma-Separated Input */}
                                      <div className="flex items-center gap-1 pt-1">
                                        <input
                                          type="text"
                                          value={inlineVal}
                                          onChange={(e) =>
                                            setSlotCommaInputs((prev) => ({
                                              ...prev,
                                              [inputKey]: e.target.value
                                            }))
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              handleSlotCommaAppend(mIdx, slotKey);
                                            }
                                          }}
                                          placeholder="Add dishes, comma-separated..."
                                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[11px] focus:outline-none"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleSlotCommaAppend(mIdx, slotKey)}
                                          disabled={!inlineVal.trim()}
                                          className="px-2.5 py-1.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-[11px] cursor-pointer disabled:opacity-40 shrink-0"
                                          title="Add comma-separated items"
                                        >
                                          + Add
                                        </button>
                                      </div>
                                    </div>

                                    {/* Raw Comma-Separated Bulk Textarea Editor */}
                                    <details className="group pt-1 border-t border-neutral-100 dark:border-neutral-800/80">
                                      <summary className="text-[10px] font-semibold text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer list-none flex items-center justify-between">
                                        <span>Edit as comma-separated text</span>
                                        <span className="group-open:rotate-180 transition-transform">▾</span>
                                      </summary>
                                      <textarea
                                        key={`${menu.id}_${slotKey}_${items.join(',')}`}
                                        rows={3}
                                        defaultValue={items.join(', ')}
                                        placeholder="Item 1, Item 2, Item 3..."
                                        onBlur={(e) =>
                                          handleMenuItemChange(mIdx, slotKey, e.target.value)
                                        }
                                        className="mt-1.5 w-full p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[11px] focus:outline-none"
                                      />
                                    </details>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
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

                    {/* GOOGLE SHEET LIVE SYNC CARD FOR ALL DIVISIONS */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/5 via-neutral-50 to-neutral-50 dark:from-emerald-500/10 dark:via-neutral-900/40 dark:to-neutral-900/40 border border-emerald-500/20 dark:border-emerald-500/30 space-y-3.5 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                            <FileSpreadsheet className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs sm:text-sm font-bold text-neutral-950 dark:text-white">
                                Google Sheet Master Timetable (All Divisions A–E)
                              </h4>
                              {sharedData.timetableGoogleSheetLastSynced && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Live Sync
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                              Manage all Division classes in 1 Google Sheet. When you add or edit classes in the sheet, your app updates automatically for all students!
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={handleCreateTimetableSheetInDrive}
                            disabled={isCreatingTimetableSheet}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs cursor-pointer transition-all disabled:opacity-50"
                            title="Create a formatted timetable master sheet in your Google Drive automatically"
                          >
                            <Sparkles className={`w-3.5 h-3.5 ${isCreatingTimetableSheet ? 'animate-spin' : ''}`} />
                            <span>{isCreatingTimetableSheet ? 'Creating in Drive...' : 'Create in My Google Drive'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleFetchTimetableDriveSheets}
                            disabled={isListingTimetableDriveSheets}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors disabled:opacity-50"
                            title="Browse existing Google Sheets in your Drive"
                          >
                            <FileSpreadsheet className={`w-3 h-3 text-emerald-600 ${isListingTimetableDriveSheets ? 'animate-spin' : ''}`} />
                            <span>Browse Drive</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleDownloadTimetableStarterCsv}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors"
                            title="Download template CSV with columns for Division, Day, Start/End Time, Subject, Faculty, Classroom"
                          >
                            <Download className="w-3 h-3 text-neutral-500" />
                            <span>Download CSV</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleCopyTimetableTemplate}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 cursor-pointer transition-colors"
                            title="Copy required column headers and sample data"
                          >
                            {isCopiedTimetableTemplate ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Format</span>
                              </>
                            )}
                          </button>

                          <a
                            href="https://sheets.new"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                            title="Create a new blank sheet on Google Sheets"
                          >
                            <span>sheets.new</span>
                            <ExternalLink className="w-2.5 h-2.5 text-neutral-400" />
                          </a>

                          <button
                            type="button"
                            onClick={() => setShowTimetableSheetInstructions(!showTimetableSheetInstructions)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors"
                          >
                            <Info className="w-3 h-3 text-neutral-500" />
                            <span>{showTimetableSheetInstructions ? 'Hide Help' : 'Help & Columns'}</span>
                          </button>
                        </div>
                      </div>

                      {/* GOOGLE DRIVE SHEETS PICKER (POPUP LIST) */}
                      {showTimetableDrivePicker && (
                        <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-emerald-500/30 space-y-2.5 shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                              Select Timetable Spreadsheet from your Google Drive:
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowTimetableDrivePicker(false)}
                              className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 text-xs p-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {timetableDriveSheetsList.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-2">No spreadsheets found in your Google Drive.</p>
                          ) : (
                            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 divide-y divide-neutral-100 dark:divide-neutral-800">
                              {timetableDriveSheetsList.map((s) => (
                                <div key={s.id} className="pt-1.5 flex items-center justify-between gap-2 text-xs">
                                  <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-neutral-900 dark:text-white truncate">{s.name}</p>
                                    <p className="text-[10px] text-neutral-400 font-mono truncate">{s.id}</p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <a
                                      href={s.webViewLink || `https://docs.google.com/spreadsheets/d/${s.id}/edit`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                                      title="Open in new tab"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const url = `https://docs.google.com/spreadsheets/d/${s.id}/edit`;
                                        setTimetableSheetUrlInput(url);
                                        setShowTimetableDrivePicker(false);
                                        await sharedDataService.updateTimetableGoogleSheetConfig(url, true);
                                        await sharedDataService.syncTimetableFromGoogleSheet(url, timetableSyncMode);
                                        setSharedData(sharedDataService.getAllData());
                                        notifySave(`Linked "${s.name}" to Academix Timetable`);
                                      }}
                                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                                    >
                                      Use Sheet
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* CURRENT LINKED TIMETABLE SHEET STATUS CARD */}
                      {timetableSheetUrlInput && (
                        <div className="p-3 rounded-xl bg-white dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                              <FileSpreadsheet className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                                <span>Connected Timetable Google Sheet</span>
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                  Live Syncing
                                </span>
                              </div>
                              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono truncate max-w-md">
                                {timetableSheetUrlInput}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={timetableSheetUrlInput.startsWith('http') ? timetableSheetUrlInput : `https://docs.google.com/spreadsheets/d/${timetableSheetUrlInput}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
                            >
                              <span>Open in Google Sheets</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      )}

                      {/* URL Input & Sync Action Row */}
                      <div className="space-y-2">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <input
                              type="text"
                              value={timetableSheetUrlInput}
                              onChange={(e) => setTimetableSheetUrlInput(e.target.value)}
                              placeholder="Paste Timetable Google Sheet URL (e.g. https://docs.google.com/spreadsheets/d/...)"
                              className="w-full pl-3 pr-8 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-mono"
                            />
                            {timetableSheetUrlInput && (
                              <a
                                href={timetableSheetUrlInput.startsWith('http') ? timetableSheetUrlInput : `https://docs.google.com/spreadsheets/d/${timetableSheetUrlInput}`}
                                target="_blank"
                                rel="noreferrer"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-emerald-600 transition-colors"
                                title="Open Google Sheet in new tab"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSyncTimetableGoogleSheet}
                              disabled={isTimetableSheetSyncing || !timetableSheetUrlInput.trim()}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isTimetableSheetSyncing ? 'animate-spin' : ''}`} />
                              <span>{isTimetableSheetSyncing ? 'Syncing...' : 'Sync Classes Now'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleSaveTimetableSheetConfig}
                              className="px-3 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors shrink-0"
                            >
                              Save Link
                            </button>
                          </div>
                        </div>

                        {/* Options & Status Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                          <div className="flex flex-wrap items-center gap-4">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={timetableSheetAutoSync}
                                onChange={(e) => {
                                  const val = e.target.checked;
                                  setTimetableSheetAutoSync(val);
                                  sharedDataService.updateTimetableGoogleSheetConfig(timetableSheetUrlInput.trim(), val);
                                }}
                                className="rounded text-emerald-600 focus:ring-emerald-500 dark:border-neutral-700"
                              />
                              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                                Auto-sync classes automatically (students get changes instantly)
                              </span>
                            </label>

                            <div className="flex items-center gap-1.5">
                              <span className="text-neutral-400">Sync Mode:</span>
                              <select
                                value={timetableSyncMode}
                                onChange={(e) => setTimetableSyncMode(e.target.value as 'replace' | 'merge')}
                                className="px-2 py-0.5 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-semibold"
                              >
                                <option value="replace">Replace All (Sheet is Master)</option>
                                <option value="merge">Merge with Existing</option>
                              </select>
                            </div>
                          </div>

                          {sharedData.timetableGoogleSheetLastSynced && (
                            <span className="font-mono text-[10px]">
                              Last Synced: {new Date(sharedData.timetableGoogleSheetLastSynced).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* FORMAT GUIDE / INSTRUCTIONS ACCORDION */}
                      {showTimetableSheetInstructions && (
                        <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700/80 text-xs space-y-2.5">
                          <div className="flex items-center justify-between font-bold text-neutral-900 dark:text-white">
                            <span className="flex items-center gap-1.5">
                              <Info className="w-3.5 h-3.5 text-emerald-600" />
                              Required Google Sheet Columns for All Divisions:
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowTimetableSheetInstructions(false)}
                              className="text-neutral-400 hover:text-neutral-700 text-xs cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Division *</div>
                              <div className="text-[10px] text-neutral-500">A, B, C, D, or E</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Day *</div>
                              <div className="text-[10px] text-neutral-500">Monday, Tuesday...</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Start Time *</div>
                              <div className="text-[10px] text-neutral-500">09:30 or 9:30 AM</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">End Time *</div>
                              <div className="text-[10px] text-neutral-500">11:00 or 11:00 AM</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Subject *</div>
                              <div className="text-[10px] text-neutral-500">e.g. Financial Mgmt</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Faculty *</div>
                              <div className="text-[10px] text-neutral-500">e.g. Dr. Rajesh Kumar</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Classroom</div>
                              <div className="text-[10px] text-neutral-500">L05, L06, Hall 2</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Subject Code</div>
                              <div className="text-[10px] text-neutral-500">FINA502, MKTG502</div>
                            </div>
                            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">Session Type</div>
                              <div className="text-[10px] text-neutral-500">Core Lecture, Case...</div>
                            </div>
                          </div>

                          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-[11px] leading-relaxed">
                            💡 <strong>Sharing Requirement:</strong> In Google Sheets, click <strong>Share</strong> (top right) and ensure General Access is set to <strong>&quot;Anyone with the link can view&quot;</strong>. That allows the app and students to fetch updates automatically without asking for sign-in.
                          </div>
                        </div>
                      )}

                      {/* Sync Feedback Alerts */}
                      {timetableSheetSyncSuccess && (
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{timetableSheetSyncSuccess}</span>
                        </div>
                      )}

                      {timetableSheetSyncError && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>{timetableSheetSyncError}</span>
                        </div>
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

                          {/* Live Status Override (CR / Faculty Notice) */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Live Status / Override
                            </label>
                            <select
                              value={classOverrideStatus}
                              onChange={(e) =>
                                setClassOverrideStatus(e.target.value as ClassOverrideStatus)
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-semibold focus:outline-none"
                            >
                              <option value="normal">Normal (As Scheduled)</option>
                              <option value="cancelled">Cancelled Today</option>
                              <option value="rescheduled">Rescheduled</option>
                              <option value="room_changed">Room Changed</option>
                              <option value="extra_class">Extra Class</option>
                            </select>
                          </div>

                          {/* Override Room (if Room Changed) */}
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Temporary New Room (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Auditorium / L08"
                              value={classOverrideRoom}
                              onChange={(e) => setClassOverrideRoom(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
                            />
                          </div>

                          {/* Status Note */}
                          <div className="sm:col-span-2 lg:col-span-1">
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              CR / Faculty Note (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Moved to 4:00 PM / Bring laptop"
                              value={classOverrideNote}
                              onChange={(e) => setClassOverrideNote(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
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
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold px-2 py-0.5 rounded-md bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-[10px]">
                                    Div {cls.division}
                                  </span>
                                  <span
                                    className={`font-bold text-neutral-900 dark:text-white ${
                                      cls.overrideStatus === 'cancelled' ? 'line-through opacity-60' : ''
                                    }`}
                                  >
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
                                  {cls.overrideStatus && cls.overrideStatus !== 'normal' && (
                                    <span
                                      className={`px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider font-bold ${
                                        cls.overrideStatus === 'cancelled'
                                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                                          : cls.overrideStatus === 'rescheduled' ||
                                            cls.overrideStatus === 'room_changed'
                                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                                          : 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300'
                                      }`}
                                    >
                                      {cls.overrideStatus.replace('_', ' ')}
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
                                    {cls.overrideRoom || cls.classroom}
                                  </span>
                                  <span>·</span>
                                  <span>Faculty: {cls.faculty}</span>
                                </div>

                                {/* 1-Click CR / Admin Status Override Bar */}
                                <div className="flex flex-wrap items-center gap-1 pt-1">
                                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 mr-1">
                                    Quick Status:
                                  </span>
                                  {(
                                    [
                                      { id: 'normal', label: 'Normal' },
                                      { id: 'cancelled', label: 'Cancelled' },
                                      { id: 'rescheduled', label: 'Rescheduled' },
                                      { id: 'room_changed', label: 'Room Change' },
                                      { id: 'extra_class', label: 'Extra Class' }
                                    ] as const
                                  ).map((st) => {
                                    const active = (cls.overrideStatus || 'normal') === st.id;
                                    return (
                                      <button
                                        key={st.id}
                                        type="button"
                                        onClick={() => handleQuickClassOverride(cls, st.id)}
                                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                                          active
                                            ? st.id === 'cancelled'
                                              ? 'bg-rose-600 text-white'
                                              : st.id === 'normal'
                                              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                                              : 'bg-amber-500 text-neutral-950'
                                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                                        }`}
                                      >
                                        {st.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                                <motion.button
                                  whileTap={{ scale: 0.88 }}
                                  onClick={() => handleOpenEditClass(cls)}
                                  className="p-2 rounded-xl text-neutral-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                  title="Edit session"
                                >
                                  <Pencil className="w-4 h-4" />
                                </motion.button>
                                <motion.button
                                  whileTap={{ scale: 0.88 }}
                                  onClick={() => handleDeleteClass(cls.id, cls.subject)}
                                  className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                  title="Remove session"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </motion.button>
                              </div>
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
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Student Assignment Groups & Teams
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Predefined assignment groups and project teams for Divisions A–E. Changes sync live across all student devices.
                        </p>
                      </div>

                      {!isAddingGroup && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleOpenAddGroup}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Add Student Group</span>
                        </motion.button>
                      )}
                    </div>

                    {/* ADD / EDIT GROUP FORM */}
                    {isAddingGroup && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSaveGroup}
                        className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border-2 border-neutral-300 dark:border-neutral-700 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700/80">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                              {editingGroupId ? 'Edit Student Group' : 'Add New Student Group'}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingGroup(false);
                              setGroupFormError('');
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
                          >
                            Cancel
                          </button>
                        </div>

                        {groupFormError && (
                          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{groupFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Division *
                            </label>
                            <select
                              value={groupDivision}
                              onChange={(e) => setGroupDivision(e.target.value as Division)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
                            >
                              <option value="A">Division A</option>
                              <option value="B">Division B</option>
                              <option value="C">Division C</option>
                              <option value="D">Division D</option>
                              <option value="E">Division E</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Group Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={groupName}
                              onChange={(e) => setGroupName(e.target.value)}
                              placeholder="e.g. Group 1 / Alpha Team"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Group Leader / POC
                            </label>
                            <input
                              type="text"
                              value={groupLeader}
                              onChange={(e) => setGroupLeader(e.target.value)}
                              placeholder="e.g. Tanmay Agarwal"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                            Team Members * (separate by comma or new line)
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={groupMembersStr}
                            onChange={(e) => setGroupMembersStr(e.target.value)}
                            placeholder="Student Name 1, Student Name 2, Student Name 3..."
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                            Assigned Project / Topic (Optional)
                          </label>
                          <input
                            type="text"
                            value={groupProject}
                            onChange={(e) => setGroupProject(e.target.value)}
                            placeholder="e.g. FinTech Valuation Case Study"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/80 dark:border-neutral-700/80">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingGroup(false);
                              setGroupFormError('');
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            type="submit"
                            disabled={isGroupSubmitting}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isGroupSubmitting ? (
                              <span>Saving...</span>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Save & Broadcast Group</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.form>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sharedData.groups.map((grp) => (
                        <div
                          key={grp.id}
                          className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-2.5 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                              <span className="flex items-center gap-1.5">
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-neutral-100 dark:bg-neutral-800 font-semibold">
                                  Div {grp.division}
                                </span>
                                <span>{grp.groupName}</span>
                              </span>
                              <div className="flex items-center gap-1">
                                <motion.button
                                  whileTap={{ scale: 0.88 }}
                                  onClick={() => handleOpenEditGroup(grp)}
                                  className="p-1.5 rounded-lg text-neutral-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer transition-colors"
                                  title="Edit Group"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </motion.button>
                                <motion.button
                                  whileTap={{ scale: 0.88 }}
                                  onClick={() => handleDeleteGroup(grp.id, grp.groupName)}
                                  className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                                  title="Delete Group"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </motion.button>
                              </div>
                            </div>

                            {grp.leader && (
                              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                                Leader: {grp.leader}
                              </div>
                            )}

                            {grp.assignedProject && (
                              <div className="text-[11px] text-neutral-500 italic">
                                Topic: {grp.assignedProject}
                              </div>
                            )}

                            <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                              {grp.members.join(', ')}
                            </div>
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

                    {/* GOOGLE SHEET LIVE SYNC CARD */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/5 via-neutral-50 to-neutral-50 dark:from-emerald-500/10 dark:via-neutral-900/40 dark:to-neutral-900/40 border border-emerald-500/20 dark:border-emerald-500/30 space-y-3.5 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                            <FileSpreadsheet className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs sm:text-sm font-bold text-neutral-950 dark:text-white">
                                Google Sheet Live Sync for Club Heads
                              </h4>
                              {sharedData.clubsGoogleSheetLastSynced && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Active Sync
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                              Send one Google Sheet to Club & Committee Heads. When they add event rows, sync here in 1 click!
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={handleCreateSheetInDrive}
                            disabled={isCreatingSheet}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs cursor-pointer transition-all disabled:opacity-50"
                            title="Create a formatted master sheet in your Google Drive automatically"
                          >
                            <Sparkles className={`w-3.5 h-3.5 ${isCreatingSheet ? 'animate-spin' : ''}`} />
                            <span>{isCreatingSheet ? 'Creating in Drive...' : 'Create in My Google Drive'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleFetchDriveSheets}
                            disabled={isListingDriveSheets}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors disabled:opacity-50"
                            title="Browse existing Google Sheets in your Drive"
                          >
                            <FileSpreadsheet className={`w-3 h-3 text-emerald-600 ${isListingDriveSheets ? 'animate-spin' : ''}`} />
                            <span>Browse Drive</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleDownloadStarterCsv}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors"
                            title="Download sample CSV file to open in Excel or Google Sheets"
                          >
                            <Download className="w-3 h-3 text-neutral-500" />
                            <span>Download CSV</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleCopySheetTemplate}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 cursor-pointer transition-colors"
                            title="Copy required column headers and sample data"
                          >
                            {isCopiedTemplate ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Format</span>
                              </>
                            )}
                          </button>

                          <a
                            href="https://sheets.new"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                            title="Create a new blank sheet on Google Sheets in a new tab"
                          >
                            <span>sheets.new</span>
                            <ExternalLink className="w-2.5 h-2.5 text-neutral-400" />
                          </a>

                          <button
                            type="button"
                            onClick={() => setShowSheetInstructions(!showSheetInstructions)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors"
                          >
                            <Info className="w-3 h-3 text-neutral-500" />
                            <span>{showSheetInstructions ? 'Hide Help' : 'Help & Setup'}</span>
                          </button>
                        </div>
                      </div>

                      {/* GOOGLE DRIVE SHEETS PICKER (POPUP LIST) */}
                      {showDrivePicker && (
                        <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-emerald-500/30 space-y-2.5 shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                              Select a Spreadsheet from your Google Drive:
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowDrivePicker(false)}
                              className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 text-xs p-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {driveSheetsList.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-2">No spreadsheets found in your Google Drive.</p>
                          ) : (
                            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 divide-y divide-neutral-100 dark:divide-neutral-800">
                              {driveSheetsList.map((s) => (
                                <div key={s.id} className="pt-1.5 flex items-center justify-between gap-2 text-xs">
                                  <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-neutral-900 dark:text-white truncate">{s.name}</p>
                                    <p className="text-[10px] text-neutral-400 font-mono truncate">{s.id}</p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <a
                                      href={s.webViewLink || `https://docs.google.com/spreadsheets/d/${s.id}/edit`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                                      title="Open in new tab"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const url = `https://docs.google.com/spreadsheets/d/${s.id}/edit`;
                                        setSheetUrlInput(url);
                                        setShowDrivePicker(false);
                                        await sharedDataService.updateClubsGoogleSheetConfig(url, true);
                                        await sharedDataService.syncActivitiesFromGoogleSheet(url);
                                        setSharedData(sharedDataService.getAllData());
                                        notifySave(`Linked "${s.name}" to Academix`);
                                      }}
                                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                                    >
                                      Use Sheet
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* CURRENT LINKED SHEET STATUS CARD */}
                      {sheetUrlInput && (
                        <div className="p-3 rounded-xl bg-white dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                              <FileSpreadsheet className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                                <span>Master Google Sheet File</span>
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                  Connected
                                </span>
                              </div>
                              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono truncate max-w-md">
                                {sheetUrlInput}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={sheetUrlInput.startsWith('http') ? sheetUrlInput : `https://docs.google.com/spreadsheets/d/${sheetUrlInput}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
                            >
                              <span>Open Google Sheet</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      )}

                      {/* URL Input & Sync Action Row */}
                      <div className="space-y-2">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <input
                              type="text"
                              value={sheetUrlInput}
                              onChange={(e) => setSheetUrlInput(e.target.value)}
                              placeholder="Paste Google Sheet URL (e.g., https://docs.google.com/spreadsheets/d/...)"
                              className="w-full pl-3 pr-8 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-mono"
                            />
                            {sheetUrlInput && (
                              <a
                                href={sheetUrlInput.startsWith('http') ? sheetUrlInput : `https://docs.google.com/spreadsheets/d/${sheetUrlInput}`}
                                target="_blank"
                                rel="noreferrer"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-emerald-600 transition-colors"
                                title="Open Google Sheet in new tab"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSyncGoogleSheet}
                              disabled={isSheetSyncing || !sheetUrlInput.trim()}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isSheetSyncing ? 'animate-spin' : ''}`} />
                              <span>{isSheetSyncing ? 'Syncing...' : 'Sync from Sheet Now'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleSaveSheetConfig}
                              className="px-3 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors shrink-0"
                            >
                              Save Link
                            </button>
                          </div>
                        </div>

                        {/* Options & Status Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sheetAutoSync}
                              onChange={(e) => {
                                const val = e.target.checked;
                                setSheetAutoSync(val);
                                sharedDataService.updateClubsGoogleSheetConfig(sheetUrlInput.trim(), val);
                              }}
                              className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500"
                            />
                            <span>Auto-refresh events from Google Sheet when students open the app</span>
                          </label>

                          {sharedData.clubsGoogleSheetLastSynced && (
                            <span className="text-[10px] text-neutral-400">
                              Last Synced: {new Date(sharedData.clubsGoogleSheetLastSynced).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Success / Error Messages */}
                      {sheetSyncSuccess && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{sheetSyncSuccess}</span>
                        </motion.div>
                      )}

                      {sheetSyncError && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-medium flex items-center gap-2"
                        >
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span>{sheetSyncError}</span>
                        </motion.div>
                      )}

                      {/* Expandable Instructions Box */}
                      {showSheetInstructions && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="p-3.5 rounded-xl bg-white/80 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 text-xs space-y-2"
                        >
                          <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>Quick 3-Step Setup for Club & Committee Heads:</span>
                          </div>
                          <ol className="list-decimal pl-4 space-y-1.5 text-neutral-600 dark:text-neutral-300 text-[11px] leading-relaxed">
                            <li>
                              <strong>Create a Google Sheet</strong> with these columns: <code className="px-1 py-0.5 rounded bg-neutral-100 dark:bg-neutral-900 font-mono text-[10px]">Event Title | Club Name | Date | Time | Location | Description | Registration Link | Important</code>. Or click <em>"Copy Template Format"</em> above and paste it directly into cell A1.
                            </li>
                            <li>
                              <strong>Share with Club Heads:</strong> Click <em>Share</em> in Google Sheets and invite your Club & Committee Heads with <strong>"Editor"</strong> permissions so they can add/update their sessions.
                            </li>
                            <li>
                              <strong>Grant Viewer Access:</strong> Under General Access, set to <strong>"Anyone with the link can view"</strong> so Academix can read the events safely without requiring students to log into Google accounts.
                            </li>
                            <li>
                              <strong>Paste & Sync:</strong> Paste the link in the box above and click <em>"Sync from Sheet Now"</em>. All club events are immediately broadcast to every student's dashboard!
                            </li>
                          </ol>
                        </motion.div>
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

                {/* SIP & PLACEMENTS */}
                {activeAdminTab === 'placements' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                            SIP & Placements Management
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300">
                            {sharedData.placements?.length || 0} Companies
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                          Add visiting companies, schedule placement drives, set form deadlines, and designate PlaceCom SPOCs for First Year MBA.
                        </p>
                      </div>

                      {!isAddingPlacement && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleOpenAddPlacement}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold cursor-pointer shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Add Visiting Company</span>
                        </motion.button>
                      )}
                    </div>

                    {/* DELEGATED ACCESS BANNER */}
                    <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-neutral-800 dark:text-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-neutral-950 dark:text-white">
                              Delegated Placement Committee (PlaceCom) Access: Active
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                              Safe RBAC
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">
                            PlaceCom coordinators can access their dedicated portal using passcode:{' '}
                            <code className="px-1.5 py-0.5 bg-white dark:bg-neutral-800 rounded font-mono font-bold text-blue-700 dark:text-blue-300">
                              {placeComPassword}
                            </code>
                            . They cannot touch timetables, menus, exams, or admin settings.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveAdminTab('security' as any)}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 shrink-0 self-start sm:self-auto transition-colors cursor-pointer"
                      >
                        Manage Passcode →
                      </button>
                    </div>

                    {/* GOOGLE SHEET SYNC & DIRECT LINK STRIP (ALTERNATE SOLUTION) */}
                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-3 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-bold text-neutral-900 dark:text-white">
                            Alternate Solution: Sync directly from Placement Google Sheet
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const url = `${window.location.origin}${window.location.pathname}#placecom`;
                            navigator.clipboard.writeText(url);
                            notifySave('1-Click Coordinator Link copied to clipboard');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-semibold cursor-pointer transition-colors self-start sm:self-auto"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy 1-Click PlaceCom URL</span>
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="url"
                          value={placementSheetUrl}
                          onChange={(e) => setPlacementSheetUrl(e.target.value)}
                          placeholder="Paste PlaceCom Google Sheet URL or Sheet ID..."
                          className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white text-xs"
                        />
                        <button
                          type="button"
                          disabled={isPlacementSheetSyncing || !placementSheetUrl.trim()}
                          onClick={handleSyncPlacementSheet}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isPlacementSheetSyncing ? 'animate-spin' : ''}`} />
                          <span>{isPlacementSheetSyncing ? 'Syncing...' : 'Sync Sheet'}</span>
                        </button>
                      </div>

                      {placementSheetMsg && (
                        <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {placementSheetMsg}
                        </p>
                      )}
                    </div>

                    {/* ADD / EDIT COMPANY FORM */}
                    {isAddingPlacement && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSavePlacement}
                        className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border-2 border-neutral-300 dark:border-neutral-700 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700/80">
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                              {editingPlacementId ? 'Edit Visiting Company' : 'Add New Visiting Company'}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingPlacement(false);
                              setEditingPlacementId(null);
                              setPlacementFormError('');
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
                          >
                            Cancel
                          </button>
                        </div>

                        {placementFormError && (
                          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{placementFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                          {/* Company Name */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Company Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={placeCompanyName}
                              onChange={(e) => setPlaceCompanyName(e.target.value)}
                              placeholder="e.g. McKinsey & Company"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Role */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Role / Job Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={placeRole}
                              onChange={(e) => setPlaceRole(e.target.value)}
                              placeholder="e.g. Summer Associate"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Sector */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Domain / Sector
                            </label>
                            <select
                              value={placeSector}
                              onChange={(e) => setPlaceSector(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white cursor-pointer"
                            >
                              <option value="Management Consulting">Management Consulting</option>
                              <option value="Investment Banking & Finance">Investment Banking & Finance</option>
                              <option value="FMCG & Consumer Goods">FMCG & Consumer Goods</option>
                              <option value="Product & Tech">Product & Tech</option>
                              <option value="General Management">General Management</option>
                              <option value="Operations & Supply Chain">Operations & Supply Chain</option>
                              <option value="Analytics & Strategy">Analytics & Strategy</option>
                            </select>
                          </div>

                          {/* Stipend */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Stipend / Package
                            </label>
                            <input
                              type="text"
                              value={placeStipend}
                              onChange={(e) => setPlaceStipend(e.target.value)}
                              placeholder="e.g. ₹2,00,000 / month"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Location */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Job Location
                            </label>
                            <input
                              type="text"
                              value={placeLocation}
                              onChange={(e) => setPlaceLocation(e.target.value)}
                              placeholder="e.g. Mumbai / Bengaluru"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Eligibility */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Eligibility Criteria
                            </label>
                            <input
                              type="text"
                              value={placeEligibility}
                              onChange={(e) => setPlaceEligibility(e.target.value)}
                              placeholder="e.g. All First Year MBA, Min 60%"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Placement Drive Date */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Placement Drive Date *
                            </label>
                            <input
                              type="date"
                              required
                              value={placeDriveDate}
                              onChange={(e) => setPlaceDriveDate(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Drive Timing */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Drive Timing
                            </label>
                            <input
                              type="text"
                              value={placeDriveTime}
                              onChange={(e) => setPlaceDriveTime(e.target.value)}
                              placeholder="e.g. 09:00 AM onwards"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Venue */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Venue / Hall
                            </label>
                            <input
                              type="text"
                              value={placeDriveVenue}
                              onChange={(e) => setPlaceDriveVenue(e.target.value)}
                              placeholder="e.g. Board Room 1 / Zoom"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Form Deadline Date */}
                          <div>
                            <label className="block font-semibold text-amber-600 dark:text-amber-400 mb-1">
                              Form Submission Deadline Date *
                            </label>
                            <input
                              type="date"
                              required
                              value={placeFormDeadlineDate}
                              onChange={(e) => setPlaceFormDeadlineDate(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-amber-300 dark:border-amber-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Form Deadline Time */}
                          <div>
                            <label className="block font-semibold text-amber-600 dark:text-amber-400 mb-1">
                              Deadline Time (HH:mm)
                            </label>
                            <input
                              type="time"
                              value={placeFormDeadlineTime}
                              onChange={(e) => setPlaceFormDeadlineTime(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-amber-300 dark:border-amber-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          {/* Status */}
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Process Status
                            </label>
                            <select
                              value={placeStatus}
                              onChange={(e) => setPlaceStatus(e.target.value as any)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white cursor-pointer"
                            >
                              <option value="Applications Open">Applications Open</option>
                              <option value="Shortlist Released">Shortlist Released</option>
                              <option value="Drive Scheduled">Drive Scheduled</option>
                              <option value="Process Completed">Process Completed</option>
                            </select>
                          </div>
                        </div>

                        {/* SPOC SECTION */}
                        <div className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 space-y-3">
                          <h5 className="font-bold text-xs text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-blue-600" />
                            <span>SPOC (Single Point Of Contact) Details</span>
                          </h5>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                            <div>
                              <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">SPOC Name *</label>
                              <input
                                type="text"
                                required
                                value={placeSpocName}
                                onChange={(e) => setPlaceSpocName(e.target.value)}
                                placeholder="e.g. Rohan Verma"
                                className="w-full px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
                              />
                            </div>
                            <div>
                              <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">SPOC Role</label>
                              <input
                                type="text"
                                value={placeSpocRole}
                                onChange={(e) => setPlaceSpocRole(e.target.value)}
                                placeholder="e.g. Senior PlaceCom SPOC"
                                className="w-full px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
                              />
                            </div>
                            <div>
                              <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">Phone / WhatsApp</label>
                              <input
                                type="text"
                                value={placeSpocPhone}
                                onChange={(e) => setPlaceSpocPhone(e.target.value)}
                                placeholder="+91 98765 43210"
                                className="w-full px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
                              />
                            </div>
                            <div>
                              <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">Email / Room</label>
                              <input
                                type="text"
                                value={placeSpocEmail}
                                onChange={(e) => setPlaceSpocEmail(e.target.value)}
                                placeholder="rohan.placecom@nmims.edu"
                                className="w-full px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
                              />
                            </div>
                          </div>
                        </div>

                        {/* IMPORTANT LINKS SECTION */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Application Form Link (Google Form / Portal)
                            </label>
                            <input
                              type="url"
                              value={placeAppUrl}
                              onChange={(e) => setPlaceAppUrl(e.target.value)}
                              placeholder="https://forms.gle/..."
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                              Job Description (JD) Drive Link
                            </label>
                            <input
                              type="url"
                              value={placeJdUrl}
                              onChange={(e) => setPlaceJdUrl(e.target.value)}
                              placeholder="https://drive.google.com/..."
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* Drive Schedule Details / Rounds */}
                        <div className="text-xs">
                          <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                            Drive Schedule Details & Round Notes
                          </label>
                          <textarea
                            rows={2}
                            value={placeDriveNotes}
                            onChange={(e) => setPlaceDriveNotes(e.target.value)}
                            placeholder="e.g. PPT on Oct 14 at 5 PM. Round 1 Online Aptitude, followed by 3 rounds of Case Interviews."
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-1 text-xs">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={placeIsImportant}
                              onChange={(e) => setPlaceIsImportant(e.target.checked)}
                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                            />
                            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                              Highlight as Marquee / Tier 1 Recruiter
                            </span>
                          </label>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200/80 dark:border-neutral-700/80">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingPlacement(false);
                              setEditingPlacementId(null);
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isPlacementSubmitting}
                            className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xs transition-colors disabled:opacity-50"
                          >
                            {isPlacementSubmitting
                              ? 'Saving & Broadcasting...'
                              : editingPlacementId
                              ? 'Update Company'
                              : 'Add & Broadcast Company'}
                          </button>
                        </div>
                      </motion.form>
                    )}

                    {/* LIST OF VISITING COMPANIES */}
                    {sharedData.placements?.length === 0 ? (
                      <div className="p-8 text-center text-xs text-neutral-500 bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800">
                        No placement companies added yet. Click "+ Add Visiting Company" above.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {sharedData.placements.map((comp) => (
                          <div
                            key={comp.id}
                            className="p-4 rounded-2xl bg-neutral-50/50 dark:bg-neutral-800/30 border border-neutral-200 dark:border-neutral-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-sm text-neutral-900 dark:text-white truncate">
                                  {comp.companyName}
                                </h4>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300">
                                  {comp.sector}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300">
                                  {comp.status}
                                </span>
                              </div>
                              <p className="font-medium text-neutral-700 dark:text-neutral-300">
                                {comp.role} {comp.stipendOrCtc ? `• ${comp.stipendOrCtc}` : ''}
                              </p>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500">
                                <span>📅 Drive: {comp.driveDate}</span>
                                <span>⏰ Form Deadline: {comp.formDeadlineDate} ({comp.formDeadlineTime || '23:59'})</span>
                                <span>👤 SPOC: {comp.spoc.name} ({comp.spoc.phone})</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                              {comp.applicationLink && (
                                <a
                                  href={comp.applicationLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-2 rounded-xl text-neutral-400 hover:text-blue-600 transition-colors"
                                  title="Open Application Form"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenEditPlacement(comp)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
                                title="Edit Company"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePlacement(comp.id, comp.companyName)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="Delete Company"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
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

                            <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleOpenEditExam(ex)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                title="Edit Examination"
                              >
                                <Pencil className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleDeleteExam(ex.id, ex.subject)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="Delete Examination"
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

                            <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleOpenEditHoliday(hol)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                title="Edit Holiday"
                              >
                                <Pencil className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleDeleteHoliday(hol.id, hol.title)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="Delete Holiday"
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

                {/* CONTACTS (Full Directory Management) */}
                {activeAdminTab === 'contacts' && (
                  <div className="space-y-5 text-xs">
                    {/* Header with Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                          <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Campus Administration & Emergency Contacts</span>
                        </h3>
                        <p className="text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                          Manage campus emergency numbers, residential doctors, ambulance drivers, hostel wardens, police, security, and administrative desks.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleOpenAddContact}
                          className="px-3 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90 font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Contact</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleExportContactsToExcel}
                          disabled={!sharedData.contacts || sharedData.contacts.length === 0}
                          className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 font-semibold text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-40"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export Excel</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleResetContactsToDefault}
                          className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-400 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                          title="Reset to official baseline"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>

                    {/* Add / Edit Contact Form Modal / Inline Box */}
                    {isAddingContact && (
                      <form
                        onSubmit={handleSaveContact}
                        className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-3 shadow-xs"
                      >
                        <div className="font-bold text-xs text-neutral-900 dark:text-white flex items-center justify-between">
                          <span>{editingContactId ? 'Edit Directory Contact' : 'Add New Contact'}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingContact(false);
                              setEditingContactId(null);
                            }}
                            className="text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Contact / Officer Name *
                            </label>
                            <input
                              type="text"
                              value={contactName}
                              onChange={(e) => setContactName(e.target.value)}
                              placeholder="e.g. Campus Health Center or Security Control Room"
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Designation / Role *
                            </label>
                            <input
                              type="text"
                              value={contactDesignation}
                              onChange={(e) => setContactDesignation(e.target.value)}
                              placeholder="e.g. Residential Medical Officer (RMO)"
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Department *
                            </label>
                            <select
                              value={contactDepartment}
                              onChange={(e) => setContactDepartment(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            >
                              <option value="Administration">Administration & Academic</option>
                              <option value="Medical Support">Medical Support & Ambulance</option>
                              <option value="Security">Security & Police</option>
                              <option value="Fire and Safety">Fire and Safety</option>
                              <option value="Hostel / Residency">Hostel / Residency</option>
                              <option value="IT">IT Infrastructure & Support</option>
                              <option value="Maintenance">Maintenance & Facilities</option>
                              <option value="Drivers">Drivers & Ambulance Bay</option>
                              <option value="Transport Support">Transport & Logistics</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Phone Number(s) *
                            </label>
                            <input
                              type="text"
                              value={contactPhone}
                              onChange={(e) => setContactPhone(e.target.value)}
                              placeholder="e.g. 9963756049 or 08542-257233 / 100"
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Email Address (Optional)
                            </label>
                            <input
                              type="email"
                              value={contactEmail}
                              onChange={(e) => setContactEmail(e.target.value)}
                              placeholder="e.g. medical.hyd@nmims.edu"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Office Location / Bay
                            </label>
                            <input
                              type="text"
                              value={contactOffice}
                              onChange={(e) => setContactOffice(e.target.value)}
                              placeholder="e.g. Campus Health Center, 24x7 Ambulance on Call"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingContact(false);
                              setEditingContactId(null);
                            }}
                            className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                          >
                            {editingContactId ? 'Update Contact' : 'Save to Directory'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Filter and Search Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                          type="text"
                          value={contactSearch}
                          onChange={(e) => setContactSearch(e.target.value)}
                          placeholder="Search contacts by name, role, phone..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs"
                        />
                      </div>

                      <select
                        value={contactCategoryFilter}
                        onChange={(e) => setContactCategoryFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs cursor-pointer shrink-0"
                      >
                        <option value="All">All Departments ({sharedData.contacts.length})</option>
                        <option value="Administration">Administration & Academic</option>
                        <option value="Medical Support">Medical & Ambulance</option>
                        <option value="Security">Security & Police</option>
                        <option value="Fire and Safety">Fire and Safety</option>
                        <option value="Hostel / Residency">Hostel & Wardens</option>
                        <option value="IT">IT Infrastructure</option>
                        <option value="Maintenance">Maintenance & Facilities</option>
                        <option value="Drivers">Drivers & Fleet</option>
                      </select>
                    </div>

                    {/* Contacts List Grid */}
                    <div className="space-y-2">
                      {sharedData.contacts
                        .filter((c) => {
                          const q = contactSearch.toLowerCase();
                          const matchesQuery =
                            !q ||
                            c.name.toLowerCase().includes(q) ||
                            c.designation.toLowerCase().includes(q) ||
                            c.department.toLowerCase().includes(q) ||
                            c.phoneNumber.toLowerCase().includes(q) ||
                            (c.office && c.office.toLowerCase().includes(q)) ||
                            (c.email && c.email.toLowerCase().includes(q));

                          const matchesCat =
                            contactCategoryFilter === 'All' ||
                            c.department.toLowerCase().includes(contactCategoryFilter.toLowerCase());

                          return matchesQuery && matchesCat;
                        })
                        .map((c) => (
                          <div
                            key={c.id}
                            className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-sm text-neutral-950 dark:text-white truncate">
                                  {c.name}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                                  {c.department}
                                </span>
                              </div>

                              <div className="text-neutral-500 dark:text-neutral-400 flex flex-wrap items-center gap-2">
                                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                                  {c.designation}
                                </span>
                                <span>·</span>
                                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                                  {c.phoneNumber}
                                </span>
                                {c.email && (
                                  <>
                                    <span>·</span>
                                    <span className="text-neutral-500">{c.email}</span>
                                  </>
                                )}
                              </div>

                              {c.office && (
                                <div className="text-[11px] text-neutral-400 dark:text-neutral-500">
                                  {c.office}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                              <button
                                type="button"
                                onClick={() => handleOpenEditContact(c)}
                                className="p-2 rounded-xl text-neutral-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                title="Edit Contact"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteContact(c.id, c.name)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="Delete Contact"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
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
                          const val = e.target.value.trim();
                          try {
                            await sharedDataService.updateStudyMaterialUrl(val);
                            notifySave('Drive URL updated & broadcasted across all student devices');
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

                {/* NMIMS ACCESS ROSTER & WHITELIST MANAGEMENT */}
                {activeAdminTab === 'roster' && (
                  <div className="space-y-6 text-xs">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span>NMIMS Student & Faculty Access Roster</span>
                        </h3>
                        <p className="text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                          Upload an Excel spreadsheet with authorized <code>@nmims.in</code> and <code>@nmims.edu</code> emails. Only verified accounts present in this roster can access AcadeMIX.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowBulkAddRoster(!showBulkAddRoster)}
                          className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 font-semibold text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Paste Email List</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowManualAddUser(!showManualAddUser)}
                          className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 font-semibold text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Single</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleExportRosterToExcel}
                          disabled={!sharedData.authorizedUsers || sharedData.authorizedUsers.length === 0}
                          className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 font-semibold text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-40"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export Excel</span>
                        </button>
                      </div>
                    </div>

                    {/* Status Feedback Banner */}
                    {rosterFeedback && (
                      <div
                        className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                          rosterFeedback.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                            : rosterFeedback.type === 'info'
                            ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                        }`}
                      >
                        {rosterFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : rosterFeedback.type === 'info' ? (
                          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-relaxed font-medium">{rosterFeedback.text}</span>
                      </div>
                    )}

                    {/* Roster Overview Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-700/80">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                          Active Whitelist Status
                        </span>
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              sharedData.authorizedUsers && sharedData.authorizedUsers.length > 0
                                ? 'bg-emerald-500 animate-pulse'
                                : 'bg-blue-500'
                            }`}
                          />
                          <span className="text-sm font-bold text-neutral-900 dark:text-white">
                            {sharedData.authorizedUsers && sharedData.authorizedUsers.length > 0
                              ? 'Strict Whitelist Guardrail'
                              : 'Open NMIMS Domain Mode'}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                          {sharedData.authorizedUsers && sharedData.authorizedUsers.length > 0
                            ? 'Only listed students & faculty can enter'
                            : 'Any valid @nmims.in or @nmims.edu allowed'}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-700/80">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                          Total Authorized Emails
                        </span>
                        <div className="text-2xl font-black text-neutral-900 dark:text-white mt-1">
                          {sharedData.authorizedUsers?.length || 0}
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          Synced live to all devices via Firestore
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-700/80 flex flex-col justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                          Excel Upload Action
                        </span>
                        <label className="mt-2 inline-flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer transition-colors shadow-xs">
                          {isUploadingRoster ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Parsing Spreadsheet...</span>
                            </>
                          ) : (
                            <>
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                              <span>Upload Excel Sheet</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept=".xlsx, .xls, .csv"
                            onChange={handleRosterExcelUpload}
                            disabled={isUploadingRoster}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Bulk Add / Paste Emails Form (Collapsible) */}
                    {showBulkAddRoster && (
                      <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-3 shadow-xs">
                        <div className="font-bold text-xs text-neutral-900 dark:text-white flex items-center justify-between">
                          <span>Paste Email List (Bulk Add to Roster)</span>
                          <button
                            type="button"
                            onClick={() => setShowBulkAddRoster(false)}
                            className="text-neutral-400 hover:text-neutral-600 cursor-pointer text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          Paste any list or text containing official NMIMS email addresses (separated by commas, spaces, or line breaks). All valid <code>@nmims.in</code> and <code>@nmims.edu</code> emails will be automatically extracted and added to the authorized roster.
                        </p>
                        <textarea
                          rows={5}
                          value={bulkRosterText}
                          onChange={(e) => setBulkRosterText(e.target.value)}
                          placeholder="e.g.&#10;tanmay.agarwal@nmims.edu&#10;priya.kulkarni@nmims.in, rohit.sharma@nmims.edu&#10;..."
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-mono"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowBulkAddRoster(false)}
                            className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleBulkAddRoster}
                            disabled={!bulkRosterText.trim()}
                            className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer shadow-xs disabled:opacity-40"
                          >
                            Import & Authorize Emails
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Manual Add User Form (Collapsible) */}
                    {showManualAddUser && (
                      <form
                        onSubmit={handleAddManualUser}
                        className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-3"
                      >
                        <div className="font-bold text-xs text-neutral-900 dark:text-white flex items-center justify-between">
                          <span>Add Single Authorized User</span>
                          <button
                            type="button"
                            onClick={() => setShowManualAddUser(false)}
                            className="text-neutral-400 hover:text-neutral-600 cursor-pointer text-xs"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              NMIMS Email Address *
                            </label>
                            <input
                              type="email"
                              value={manualUserEmail}
                              onChange={(e) => setManualUserEmail(e.target.value)}
                              placeholder="e.g. student@nmims.edu or scholar@nmims.in"
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Full Name (Optional)
                            </label>
                            <input
                              type="text"
                              value={manualUserName}
                              onChange={(e) => setManualUserName(e.target.value)}
                              placeholder="e.g. Tanmay Agarwal"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Role
                            </label>
                            <select
                              value={manualUserRole}
                              onChange={(e) => setManualUserRole(e.target.value as any)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs"
                            >
                              <option value="student">MBA Student</option>
                              <option value="faculty">Faculty / Staff</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
                          >
                            Save to Roster
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Search & Active Roster Table */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="relative flex-1 min-w-[220px]">
                          <input
                            type="text"
                            value={rosterSearch}
                            onChange={(e) => setRosterSearch(e.target.value)}
                            placeholder="Search authorized emails, names, divisions..."
                            className="w-full pl-8 pr-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs"
                          />
                          <Users className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                        </div>

                        {sharedData.authorizedUsers && sharedData.authorizedUsers.length > 0 && (
                          <button
                            type="button"
                            onClick={handleClearRoster}
                            className="px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Clear Roster
                          </button>
                        )}
                      </div>

                      {/* Roster Items Table */}
                      <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 shadow-2xs">
                        <div className="overflow-x-auto max-h-96">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-neutral-50 dark:bg-neutral-800/80 sticky top-0 z-10 border-b border-neutral-200 dark:border-neutral-800 text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                              <tr>
                                <th className="py-2.5 px-3">#</th>
                                <th className="py-2.5 px-3">Authorized NMIMS Email</th>
                                <th className="py-2.5 px-3">Name</th>
                                <th className="py-2.5 px-3">Role</th>
                                <th className="py-2.5 px-3">Division</th>
                                <th className="py-2.5 px-3 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-medium">
                              {(() => {
                                const list = (sharedData.authorizedUsers || []).filter((u) => {
                                  if (!rosterSearch.trim()) return true;
                                  const q = rosterSearch.toLowerCase();
                                  return (
                                    u.email.toLowerCase().includes(q) ||
                                    (u.name && u.name.toLowerCase().includes(q)) ||
                                    (u.division && u.division.toLowerCase().includes(q))
                                  );
                                });

                                if (list.length === 0) {
                                  return (
                                    <tr>
                                      <td colSpan={6} className="py-10 text-center text-neutral-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                          <ShieldCheck className="w-8 h-8 text-neutral-300 dark:text-neutral-700" />
                                          <p className="text-xs font-semibold">
                                            {rosterSearch ? 'No matching emails found.' : 'No roster spreadsheet uploaded yet.'}
                                          </p>
                                          <p className="text-[11px] text-neutral-400 max-w-sm">
                                            {rosterSearch
                                              ? 'Try a different search keyword.'
                                              : 'Click "Upload Excel Sheet" above to import your student roster. In the meantime, all valid @nmims.in and @nmims.edu addresses are admitted.'}
                                          </p>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                }

                                return list.map((user, idx) => (
                                  <tr
                                    key={user.email}
                                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                                  >
                                    <td className="py-2 px-3 text-neutral-400 text-[11px] font-mono">
                                      {idx + 1}
                                    </td>
                                    <td className="py-2 px-3 font-mono font-semibold text-neutral-900 dark:text-white">
                                      {user.email}
                                    </td>
                                    <td className="py-2 px-3 text-neutral-600 dark:text-neutral-300">
                                      {user.name || '—'}
                                    </td>
                                    <td className="py-2 px-3">
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                          user.role === 'faculty'
                                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                        }`}
                                      >
                                        {user.role === 'faculty' ? 'Faculty' : 'Student'}
                                      </span>
                                    </td>
                                    <td className="py-2 px-3 text-neutral-500 font-semibold">
                                      {user.division ? `Div ${user.division}` : '—'}
                                    </td>
                                    <td className="py-2 px-3 text-right">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteUser(user.email)}
                                        className="text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1 cursor-pointer"
                                        title={`Remove ${user.email} from roster`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                ));
                              })()}
                            </tbody>
                          </table>
                        </div>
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

                    {/* DEDICATED PLACECOM PASSCODE SECTION */}
                    <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span>Placement Committee (PlaceCom) Passcode</span>
                        </h4>
                        <p className="text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed text-xs">
                          Share this dedicated passcode with student Placement Committee coordinators. They can manage visiting companies, schedule placement drives, and assign SPOCs without accessing your Master Admin controls.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                            Active PlaceCom Passcode
                          </span>
                          <div className="font-mono text-sm font-bold text-blue-700 dark:text-blue-300 mt-0.5">
                            {placeComPassword}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(placeComPassword);
                            notifySave('PlaceCom passcode copied to clipboard');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
                        >
                          Copy Passcode
                        </button>
                      </div>

                      {placeComPwSuccess && (
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2 font-medium text-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{placeComPwSuccess}</span>
                        </div>
                      )}

                      {placeComPwError && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 flex items-center gap-2 font-medium text-xs">
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                          <span>{placeComPwError}</span>
                        </div>
                      )}

                      <form onSubmit={handleUpdatePlaceComPassword} className="flex gap-2">
                        <input
                          type="text"
                          value={newPlaceComInput}
                          onChange={(e) => setNewPlaceComInput(e.target.value)}
                          placeholder="Set new PlaceCom passcode (e.g. placecom@nmims2026)"
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer shadow-xs"
                        >
                          Update Passcode
                        </button>
                      </form>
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
