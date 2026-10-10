/**
 * AcadeMIX - Centralized Student Dashboard for NMIMS Hyderabad
 * Everything you need for your academic day.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Coffee } from 'lucide-react';
import { APP_CONFIG, Division } from './config/appConfig';
import {
  AcademicYear,
  TimePeriod,
  StudentTask,
  DailyMenu,
  ClassSession,
  StudentGroup,
  DeadlineItem,
  ClubActivity,
  CollegeHoliday,
  Examination,
  ImportantContact,
  PortalLink,
  AttendanceRecord,
  NmimsVerifiedUser
} from './types';
import {
  getStoredYear,
  saveStoredYear,
  getStoredDivision,
  saveStoredDivision,
  getStoredGroup,
  saveStoredGroup,
  getStoredStudentName,
  saveStoredStudentName,
  getStoredTheme,
  saveStoredTheme,
  getStoredTasks,
  saveStoredTasks,
  getStoredSimulatedTime,
  saveStoredSimulatedTime,
  getOrCreateDeviceId,
  getStoredAttendance,
  saveStoredAttendance,
  getStoredNmimsUser,
  saveStoredNmimsUser,
  removeStoredNmimsUser
} from './services/storage';
import { sharedDataService, SharedCollegeData } from './services/dataService';
import { testFirestoreConnection } from './services/firebase';
import { getCollegeDateTime, getCurrentTimePeriod } from './utils/timeUtils';
import { triggerHaptic } from './utils/haptics';
import { validateNmimsEmailWithRoster } from './utils/nmimsAuth';

// Components
import { Header } from './components/common/Header';
import { NavigationTabs, TabId } from './components/common/NavigationTabs';
import { LandingPage } from './components/landing/LandingPage';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { TimeDashboard } from './components/dashboard/TimeDashboard';
import { TimetableView } from './components/timetable/TimetableView';
import { TasksView } from './components/tasks/TasksView';
import { FoodMenuView } from './components/menu/FoodMenuView';
import { GroupView } from './components/group/GroupView';
import { ExamsHolidaysView } from './components/exams/ExamsHolidaysView';
import { DirectoryView } from './components/directory/DirectoryView';
import { SettingsModal } from './components/settings/SettingsModal';
import { AdminModal } from './components/admin/AdminModal';
import { AttendanceView } from './components/attendance/AttendanceView';
import { PlacementsView } from './components/placements/PlacementsView';
import { PlaceComPortalModal } from './components/placements/PlaceComPortalModal';
import { FuelCreativityModal } from './components/modals/FuelCreativityModal';
import { NmimsAuthModal } from './components/auth/NmimsAuthModal';

export default function App() {
  // 1. Initial State from Storage (instant load, no artificial delay)
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  const [year, setYear] = useState<AcademicYear | null>(() => getStoredYear());
  const [division, setDivision] = useState<Division | null>(() => getStoredDivision());
  const [group, setGroup] = useState<string | null>(() => getStoredGroup());
  const [studentName, setStudentName] = useState<string>(() => getStoredStudentName() || 'Tanmay Agarwal');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => getStoredTheme());
  const [simulatedTime, setSimulatedTime] = useState<TimePeriod | 'live'>(() => getStoredSimulatedTime());

  // NMIMS Institutional User State & Verification Modal
  const [nmimsUser, setNmimsUser] = useState<NmimsVerifiedUser | null>(() => getStoredNmimsUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [targetAuthYear, setTargetAuthYear] = useState<AcademicYear | null>(null);

  // Anonymous Device ID
  useEffect(() => {
    getOrCreateDeviceId();
  }, []);

  // 2. Navigation & Modals
  const tabOrder: TabId[] = ['today', 'timetable', 'attendance', 'placements', 'tasks', 'menu', 'group', 'exams', 'directory'];
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [navDirection, setNavDirection] = useState(0);

  const handleNavigateTab = (tabId: TabId) => {
    if (activeTab !== tabId) {
      const currIdx = tabOrder.indexOf(activeTab);
      const nextIdx = tabOrder.indexOf(tabId);
      setNavDirection(nextIdx > currIdx ? 1 : -1);
      triggerHaptic('light');
      setActiveTab(tabId);
    }
  };
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isPlaceComOpen, setIsPlaceComOpen] = useState(false);
  const [isFuelModalOpen, setIsFuelModalOpen] = useState(false);

  // 3. Shared College Data
  const [sharedData, setSharedData] = useState<SharedCollegeData>(() => sharedDataService.getAllData());

  useEffect(() => {
    // Listen for real-time admin updates to shared college data
    const unsubscribe = sharedDataService.subscribe(() => {
      setSharedData(sharedDataService.getAllData());
    });
    return () => unsubscribe();
  }, []);

  // Strict Roster Re-verification: Automatically log out if user email was removed from active roster
  useEffect(() => {
    if (nmimsUser?.email) {
      const activeRoster = sharedData.authorizedUsers && sharedData.authorizedUsers.length > 0
        ? sharedData.authorizedUsers
        : sharedDataService.getAuthorizedUsers();
      const check = validateNmimsEmailWithRoster(nmimsUser.email, activeRoster);
      if (!check.authorized) {
        removeStoredNmimsUser();
        setNmimsUser(null);
        setYear(null);
      }
    }
  }, [sharedData.authorizedUsers, nmimsUser?.email]);

  useEffect(() => {
    if (sharedData.clubsGoogleSheetAutoSync && sharedData.clubsGoogleSheetUrl) {
      sharedDataService.syncActivitiesFromGoogleSheet().catch((err) => {
        console.warn('Auto-sync from clubs Google Sheet notice:', err);
      });
    }
  }, [sharedData.clubsGoogleSheetAutoSync, sharedData.clubsGoogleSheetUrl]);

  useEffect(() => {
    if (sharedData.placementsGoogleSheetAutoSync && sharedData.placementsGoogleSheetUrl) {
      sharedDataService.syncPlacementsFromGoogleSheet().catch((err) => {
        console.warn('Auto-sync from placements Google Sheet notice:', err);
      });
    }
  }, [sharedData.placementsGoogleSheetAutoSync, sharedData.placementsGoogleSheetUrl]);

  useEffect(() => {
    if (sharedData.timetableGoogleSheetAutoSync && sharedData.timetableGoogleSheetUrl) {
      sharedDataService.syncTimetableFromGoogleSheet().catch((err) => {
        console.warn('Auto-sync from timetable Google Sheet notice:', err);
      });
    }
  }, [sharedData.timetableGoogleSheetAutoSync, sharedData.timetableGoogleSheetUrl]);

  // Support 1-Click Direct PlaceCom Coordinator URL
  useEffect(() => {
    if (
      window.location.hash.toLowerCase().includes('placecom') ||
      window.location.search.toLowerCase().includes('placecom=true')
    ) {
      setIsPlaceComOpen(true);
    }
  }, []);

  // 4. User Personal Tasks & Attendance
  const [tasks, setTasks] = useState<StudentTask[]>(() => getStoredTasks());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => getStoredAttendance());

  const handleLogAttendance = (subjectName: string, status: 'attended' | 'missed') => {
    triggerHaptic(status === 'attended' ? 'success' : 'medium');
    setAttendance((prev) => {
      const subNorm = subjectName.trim().toLowerCase();
      let recordIndex = prev.findIndex(
        (r) =>
          r.subjectName.toLowerCase() === subNorm ||
          r.subjectCode.toLowerCase() === subNorm ||
          subNorm.includes(r.subjectName.toLowerCase()) ||
          r.subjectName.toLowerCase().includes(subNorm)
      );

      let updated = [...prev];
      if (recordIndex >= 0) {
        const r = updated[recordIndex];
        const newAttended = status === 'attended' ? r.attendedClasses + 1 : r.attendedClasses;
        const newTotal = r.totalClasses + 1;
        updated[recordIndex] = {
          ...r,
          attendedClasses: newAttended,
          totalClasses: newTotal
        };
      } else {
        updated.push({
          subjectCode: subjectName,
          subjectName: subjectName,
          attendedClasses: status === 'attended' ? 1 : 0,
          totalClasses: 1,
          targetPercentage: 80
        });
      }
      saveStoredAttendance(updated);
      return updated;
    });
  };

  const handleToggleTaskStatus = (taskId: string) => {
    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === taskId) {
          const nextStatus = t.status === 'Completed' ? 'In Progress' : 'Completed';
          if (nextStatus === 'Completed') triggerHaptic('success');
          else triggerHaptic('medium');
          return {
            ...t,
            status: nextStatus as any,
            completedAt: nextStatus === 'Completed' ? new Date().toISOString() : undefined
          };
        }
        return t;
      });
      saveStoredTasks(updated);
      return updated;
    });
  };

  const handleAddTask = (newTaskData: Omit<StudentTask, 'id' | 'createdAt'>) => {
    const task: StudentTask = {
      ...newTaskData,
      id: 'task-' + Date.now(),
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => {
      const updated = [task, ...prev];
      saveStoredTasks(updated);
      return updated;
    });
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== taskId);
      saveStoredTasks(updated);
      return updated;
    });
  };

  // 5. Date & Time Management (Asia/Kolkata)
  const [clockTick, setClockTick] = useState<number>(Date.now());

  useEffect(() => {
    // Re-check time every 30 seconds
    const interval = setInterval(() => {
      setClockTick(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Compute live date and time metrics
  const dateTime = useMemo(() => {
    return getCollegeDateTime(new Date(clockTick));
  }, [clockTick]);

  // Active time-of-day period
  const activePeriod = useMemo(() => {
    return getCurrentTimePeriod(dateTime.timeString, simulatedTime);
  }, [dateTime.timeString, simulatedTime]);

  // 6. Theme Engine
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      if (theme === 'dark' || (theme === 'system' && mediaQuery.matches)) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();

    const listener = () => {
      if (theme === 'system') applyTheme();
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    saveStoredTheme(newTheme);
  };

  const handleToggleThemeQuick = () => {
    triggerHaptic('medium');
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    handleThemeChange(isCurrentlyDark ? 'light' : 'dark');
  };

  const handleSimulatedTimeChange = (period: TimePeriod | 'live') => {
    setSimulatedTime(period);
    saveStoredSimulatedTime(period);
  };

  const handleToggleTimeSimulator = () => {
    triggerHaptic('medium');
    const phases: Array<TimePeriod | 'live'> = ['live', 'morning', 'noon', 'evening', 'night'];
    const currentIdx = phases.indexOf(simulatedTime);
    const nextIdx = (currentIdx + 1) % phases.length;
    handleSimulatedTimeChange(phases[nextIdx]);
  };

  // 7. Flow Handlers: Landing -> Onboarding -> Dashboard
  const handleSelectFirstYear = () => {
    if (!nmimsUser) {
      setTargetAuthYear('first_year');
      setIsAuthModalOpen(true);
      return;
    }
    saveStoredYear('first_year');
    setYear('first_year');
    // Ensure the 3-step setup wizard runs so user can choose Division, Group, and Member Name
    setDivision(null);
    setGroup(null);
  };

  const handleSelectSecondYear = () => {
    if (!nmimsUser) {
      setTargetAuthYear('second_year');
      setIsAuthModalOpen(true);
      return;
    }
    saveStoredYear('second_year');
    window.open(APP_CONFIG.SECOND_YEAR_DASHBOARD_URL, '_blank', 'noopener,noreferrer');
  };

  const handleAuthSuccess = (verifiedUser: NmimsVerifiedUser, selectedYear: AcademicYear) => {
    saveStoredNmimsUser(verifiedUser);
    setNmimsUser(verifiedUser);
    setIsAuthModalOpen(false);

    if (verifiedUser.name) {
      saveStoredStudentName(verifiedUser.name);
      setStudentName(verifiedUser.name);
    }

    if (selectedYear === 'first_year') {
      saveStoredYear('first_year');
      setYear('first_year');
      setDivision(null);
      setGroup(null);
    } else {
      saveStoredYear('second_year');
      window.open(APP_CONFIG.SECOND_YEAR_DASHBOARD_URL, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSignOutNmimsUser = () => {
    removeStoredNmimsUser();
    setNmimsUser(null);
    setYear(null);
    setDivision(null);
    setGroup(null);
    setIsSettingsOpen(false);
  };

  const handleOnboardingComplete = (div: Division, grp: string, name: string) => {
    saveStoredDivision(div);
    saveStoredGroup(grp);
    saveStoredStudentName(name);
    setDivision(div);
    setGroup(grp);
    setStudentName(name);
  };

  const handleResetComplete = () => {
    setYear(null);
    setDivision(null);
    setGroup(null);
    setTasks(getStoredTasks());
    setIsSettingsOpen(false);
  };

  const handleRestoreSuccess = () => {
    setYear(getStoredYear());
    setDivision(getStoredDivision());
    setGroup(getStoredGroup());
    setStudentName(getStoredStudentName() || 'Tanmay Agarwal');
    setTheme(getStoredTheme());
    setTasks(getStoredTasks());
    setSimulatedTime(getStoredSimulatedTime());
  };

  // Group list for user's division (10 groups per division)
  const availableGroups = useMemo(() => {
    const defaultTen = Array.from({ length: 10 }, (_, i) => `Group ${i + 1}`);
    if (!division) return defaultTen;
    const divGrps = sharedData.groups.filter((g) => g.division === division);
    return divGrps.length > 0 ? divGrps.map((g) => g.groupName) : defaultTen;
  }, [division, sharedData.groups]);

  // Current group member names from official roster
  const currentGroupMembers = useMemo(() => {
    if (!division || !group) return [];
    const grpObj = sharedData.groups.find((g) => g.division === division && g.groupName === group);
    return grpObj ? grpObj.members : [];
  }, [division, group, sharedData.groups]);

  // FLOW STEP 1: LANDING PAGE & NMIMS ACCESS GATE (If not verified or no year chosen yet)
  if (!nmimsUser || !year) {
    return (
      <>
        <LandingPage
          onSelectFirstYear={handleSelectFirstYear}
          onSelectSecondYear={handleSelectSecondYear}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onOpenFuel={() => setIsFuelModalOpen(true)}
          onOpenPlaceCom={() => setIsPlaceComOpen(true)}
          nmimsUser={nmimsUser}
          onSignOutNmimsUser={handleSignOutNmimsUser}
        />
        <NmimsAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          targetYear={targetAuthYear}
          onSuccess={handleAuthSuccess}
          authorizedUsers={sharedData.authorizedUsers}
        />
        <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
        <PlaceComPortalModal
          isOpen={isPlaceComOpen}
          onClose={() => setIsPlaceComOpen(false)}
          placements={sharedData.placements}
          onPlacementsUpdated={(updated) => {
            setSharedData((prev) => ({ ...prev, placements: updated }));
          }}
        />
        <FuelCreativityModal isOpen={isFuelModalOpen} onClose={() => setIsFuelModalOpen(false)} />
      </>
    );
  }

  // FLOW STEP 2: FIRST YEAR ONBOARDING (If division or group not yet configured)
  if (!division || !group) {
    return (
      <>
        <OnboardingFlow
          groups={sharedData.groups}
          initialStudentName={studentName || nmimsUser?.name}
          nmimsEmail={nmimsUser?.email}
          onComplete={handleOnboardingComplete}
          onBackToLanding={() => {
            localStorage.removeItem('academix_year');
            setYear(null);
          }}
        />
        <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
        <PlaceComPortalModal
          isOpen={isPlaceComOpen}
          onClose={() => setIsPlaceComOpen(false)}
          placements={sharedData.placements}
          onPlacementsUpdated={(updated) => {
            setSharedData((prev) => ({ ...prev, placements: updated }));
          }}
        />
        <FuelCreativityModal isOpen={isFuelModalOpen} onClose={() => setIsFuelModalOpen(false)} />
      </>
    );
  }

  // FLOW STEP 3: MAIN ACADEMIX DASHBOARD
  const pendingTasksCount = tasks.filter((t) => t.status !== 'Completed').length;

  return (
    <div className="min-h-screen bg-linear-to-br from-neutral-100 via-neutral-50 to-neutral-100 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col font-sans transition-colors duration-200">
      {/* Apple-style sticky top header */}
      <Header
        currentDateFormatted={dateTime.formattedDisplayDate}
        currentTimeString={dateTime.timeString}
        division={division}
        group={group}
        studentName={studentName}
        nmimsEmail={nmimsUser?.email}
        theme={theme}
        activePeriod={activePeriod}
        simulatedTimePeriod={simulatedTime}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleTimeSimulator={handleToggleTimeSimulator}
        onToggleTheme={handleToggleThemeQuick}
      />

      {/* Primary Navigation Tabs (Desktop Top Bar + Mobile Bottom Anchor) */}
      <NavigationTabs
        activeTab={activeTab}
        onTabChange={handleNavigateTab}
        pendingTasksCount={pendingTasksCount}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenFuel={() => setIsFuelModalOpen(true)}
        onOpenPlaceCom={() => setIsPlaceComOpen(true)}
      />

      {/* Main Viewport Frame (Responsive: Mobile to Desktop 1440px) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-8 pb-8 md:pb-12 pl-safe pr-safe">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: navDirection > 0 ? 16 : -16, y: 0 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: navDirection > 0 ? -16 : 16, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.8 }}
            className="will-change-transform"
          >
            {/* TAB 1: DYNAMIC TODAY DASHBOARD */}
            {activeTab === 'today' && (
              <TimeDashboard
                division={division}
                groupName={group}
                studentName={studentName}
                dateObj={dateTime.dateObj}
                dateString={dateTime.dateString}
                timeString={dateTime.timeString}
                dayOfWeek={dateTime.dayOfWeek}
                formattedDisplayDate={dateTime.formattedDisplayDate}
                nextDayOfWeek={dateTime.nextDayOfWeek}
                nextDateString={dateTime.nextDateString}
                activePeriod={activePeriod}
                menus={sharedData.menus}
                timetable={sharedData.timetable}
                tasks={tasks}
                deadlines={sharedData.deadlines}
                activities={sharedData.activities}
                holidays={sharedData.holidays}
                exams={sharedData.examinations}
                groups={sharedData.groups}
                portals={sharedData.portals}
                placements={sharedData.placements}
                studyMaterialDriveUrl={sharedData.studyMaterialDriveUrl}
                onNavigateTab={handleNavigateTab}
                onToggleTaskStatus={handleToggleTaskStatus}
                onOpenPlaceCom={() => setIsPlaceComOpen(true)}
              />
            )}

            {/* TAB: SIP & PLACEMENTS */}
            {activeTab === 'placements' && (
              <PlacementsView
                placements={sharedData.placements}
                currentDateString={dateTime.dateString}
                onOpenAdmin={() => setIsAdminOpen(true)}
                onOpenPlaceCom={() => setIsPlaceComOpen(true)}
              />
            )}

            {/* TAB 2: FULL TIMETABLE */}
            {activeTab === 'timetable' && (
              <TimetableView
                timetable={sharedData.timetable}
                userDivision={division}
                currentDay={dateTime.dayOfWeek}
                currentTimeString={dateTime.timeString}
                timetableGoogleSheetUrl={sharedData.timetableGoogleSheetUrl}
                timetableGoogleSheetLastSynced={sharedData.timetableGoogleSheetLastSynced}
                onSyncGoogleSheet={async () => {
                  if (sharedData.timetableGoogleSheetUrl) {
                    await sharedDataService.syncTimetableFromGoogleSheet();
                  }
                }}
              />
            )}

            {/* TAB 3: TASKS & PROGRESS */}
            {activeTab === 'tasks' && (
              <TasksView
                tasks={tasks}
                onToggleTaskStatus={handleToggleTaskStatus}
                onAddTask={handleAddTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {/* TAB 4: DINING HALL MENU */}
            {activeTab === 'menu' && (
              <FoodMenuView
                menus={sharedData.menus}
                currentDay={dateTime.dayOfWeek}
              />
            )}

            {/* TAB 5: MY GROUP */}
            {activeTab === 'group' && (
              <GroupView
                division={division}
                userGroupName={group}
                studentName={studentName}
                groups={sharedData.groups}
                onChangeGroupClick={() => setIsSettingsOpen(true)}
              />
            )}

            {/* TAB 6: EXAMS, HOLIDAYS & EVENTS */}
            {activeTab === 'exams' && (
              <ExamsHolidaysView
                examinations={sharedData.examinations}
                holidays={sharedData.holidays}
                activities={sharedData.activities}
                currentDateString={dateTime.dateString}
                clubsGoogleSheetUrl={sharedData.clubsGoogleSheetUrl}
                clubsGoogleSheetLastSynced={sharedData.clubsGoogleSheetLastSynced}
                onSyncGoogleSheet={async () => {
                  if (sharedData.clubsGoogleSheetUrl) {
                    await sharedDataService.syncActivitiesFromGoogleSheet();
                  }
                }}
              />
            )}

            {/* TAB 7: DIRECTORY & PORTALS */}
            {activeTab === 'directory' && (
              <DirectoryView
                contacts={sharedData.contacts}
                portals={sharedData.portals}
                studyMaterialDriveUrl={sharedData.studyMaterialDriveUrl}
              />
            )}
            {/* TAB 8: ATTENDANCE TRACKER */}
            {activeTab === 'attendance' && (
              <AttendanceView
                attendanceRecords={attendance}
                onLogAttendance={handleLogAttendance}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Footer with Made by Tanmay Agarwal (Div E) & Support AcademiX */}
      <footer className="w-full border-t border-neutral-200/40 dark:border-neutral-800/40 bg-white/50 dark:bg-neutral-950/50 backdrop-blur-xl py-4 text-xs text-neutral-500 dark:text-neutral-400 mb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left pl-safe pr-safe">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
              Made by Tanmay Agarwal (Div E)
            </span>
            <span className="hidden sm:inline">·</span>
            <span>AcadeMIX · SVKM's NMIMS School of Business Management, Hyderabad</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setIsFuelModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold transition-all cursor-pointer shadow-2xs hover:scale-102 active:scale-95"
            >
              <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Support AcademiX</span>
            </button>
            <span>·</span>
            <span>Division {division}</span>
            <span>·</span>
            <span>{group}</span>
            <span>·</span>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Settings
            </button>
            <span>·</span>
            <button
              onClick={() => setIsAdminOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-neutral-200/60 dark:border-neutral-700/60 font-semibold transition-colors cursor-pointer shadow-2xs"
              title="College Administration Data Manager"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-neutral-500" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentTheme={theme}
        onThemeChange={handleThemeChange}
        currentDivision={division}
        onDivisionChange={(div) => {
          saveStoredDivision(div);
          setDivision(div);
          const divGrps = sharedData.groups.filter((g) => g.division === div);
          if (divGrps.length > 0) {
            const nextGrpName = div === 'E' ? 'Group 3' : 'Group 1';
            const grpObj = divGrps.find((g) => g.groupName === nextGrpName) || divGrps[0];
            saveStoredGroup(grpObj.groupName);
            setGroup(grpObj.groupName);
            if (grpObj.members && grpObj.members.length > 0) {
              saveStoredStudentName(grpObj.members[0]);
              setStudentName(grpObj.members[0]);
            }
          }
        }}
        currentGroup={group}
        onGroupChange={(grp) => {
          saveStoredGroup(grp);
          setGroup(grp);
          const grpObj = sharedData.groups.find((g) => g.division === division && g.groupName === grp);
          if (grpObj && grpObj.members && grpObj.members.length > 0) {
            saveStoredStudentName(grpObj.members[0]);
            setStudentName(grpObj.members[0]);
          }
        }}
        studentName={studentName}
        onStudentNameChange={(name) => {
          saveStoredStudentName(name);
          setStudentName(name);
        }}
        simulatedTimePeriod={simulatedTime}
        onSimulatedTimeChange={handleSimulatedTimeChange}
        onResetComplete={handleResetComplete}
        onRestoreSuccess={handleRestoreSuccess}
        availableGroups={availableGroups}
        groupMembers={currentGroupMembers}
        onRerunOnboarding={() => {
          setIsSettingsOpen(false);
          setDivision(null);
          setGroup(null);
        }}
        onOpenAdmin={() => {
          setIsSettingsOpen(false);
          setIsAdminOpen(true);
        }}
        onOpenPlaceCom={() => {
          setIsSettingsOpen(false);
          setIsPlaceComOpen(true);
        }}
        nmimsUser={nmimsUser}
        onSignOutNmimsUser={handleSignOutNmimsUser}
      />

      {/* NMIMS Institutional Verification Modal */}
      <NmimsAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        targetYear={targetAuthYear}
        onSuccess={handleAuthSuccess}
        authorizedUsers={sharedData.authorizedUsers}
      />

      {/* Admin Management Modal */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      {/* Placement Committee (PlaceCom) Delegated Access Modal */}
      <PlaceComPortalModal
        isOpen={isPlaceComOpen}
        onClose={() => setIsPlaceComOpen(false)}
        placements={sharedData.placements}
        onPlacementsUpdated={(updated) => {
          setSharedData((prev) => ({ ...prev, placements: updated }));
        }}
      />

      {/* Fuel My Creativity Modal */}
      <FuelCreativityModal
        isOpen={isFuelModalOpen}
        onClose={() => setIsFuelModalOpen(false)}
      />
    </div>
  );
}
