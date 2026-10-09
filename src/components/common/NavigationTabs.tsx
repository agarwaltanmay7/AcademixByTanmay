import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  CalendarDays,
  CheckSquare,
  UtensilsCrossed,
  Users,
  Award,
  BookOpen,
  MoreHorizontal,
  X,
  ExternalLink,
  Settings,
  ShieldCheck,
  Coffee,
  Target,
  Briefcase
} from 'lucide-react';

export type TabId = 'today' | 'timetable' | 'attendance' | 'placements' | 'tasks' | 'menu' | 'group' | 'exams' | 'directory';

interface NavigationTabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  pendingTasksCount?: number;
  onOpenSettings?: () => void;
  onOpenAdmin?: () => void;
  onOpenFuel?: () => void;
  onOpenPlaceCom?: () => void;
}

interface TabItem {
  id: TabId;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onTabChange,
  pendingTasksCount = 0,
  onOpenSettings,
  onOpenAdmin,
  onOpenFuel,
  onOpenPlaceCom
}) => {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const desktopTabs: TabItem[] = [
    { id: 'today', label: 'Today', icon: Compass },
    { id: 'timetable', label: 'Timetable', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: Target },
    { id: 'placements', label: 'SIP & Placements', icon: Briefcase },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: pendingTasksCount > 0 ? pendingTasksCount : undefined },
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { id: 'group', label: 'My Group', icon: Users },
    { id: 'exams', label: 'Exams & Events', icon: Award },
    { id: 'directory', label: 'Directory', icon: BookOpen }
  ];

  const mobilePrimaryTabs: TabItem[] = [
    { id: 'today', label: 'Today', shortLabel: 'Today', icon: Compass },
    { id: 'timetable', label: 'Timetable', shortLabel: 'Schedule', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', shortLabel: 'Attendance', icon: Target },
    { id: 'menu', label: 'Menu', shortLabel: 'Mess', icon: UtensilsCrossed }
  ];

  const moreTabs: TabItem[] = [
    { id: 'placements', label: 'SIP & Placements', shortLabel: 'SIP & Placements', icon: Briefcase },
    { id: 'tasks', label: 'Tasks & Case Study Pre-reads', shortLabel: 'Tasks', icon: CheckSquare, badge: pendingTasksCount > 0 ? pendingTasksCount : undefined },
    { id: 'group', label: 'My Group & Team Project', shortLabel: 'My Group', icon: Users },
    { id: 'exams', label: 'Exams, Holidays & Events', shortLabel: 'Events', icon: Award },
    { id: 'directory', label: 'Campus Directory & Portals', shortLabel: 'Directory', icon: BookOpen }
  ];

  const isMoreActive = ['placements', 'tasks', 'group', 'exams', 'directory'].includes(activeTab);

  const handleSelectMoreTab = (tabId: TabId) => {
    onTabChange(tabId);
    setIsMoreMenuOpen(false);
  };

  return (
    <>
      {/* ======================================================== */}
      {/* 1. DESKTOP STICKY HORIZONTAL TAB BAR (md:flex)           */}
      {/* ======================================================== */}
      <div className="hidden md:block w-full border-b border-neutral-200/40 dark:border-neutral-800/40 bg-neutral-50/60 dark:bg-neutral-950/60 backdrop-blur-xl sticky top-16 z-30 transition-colors shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            className="flex space-x-1 sm:space-x-1.5 overflow-x-auto no-scrollbar py-2 relative"
            aria-label="Dashboard Sections"
          >
            {desktopTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <motion.button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap cursor-pointer select-none transition-colors duration-150 z-10 ${
                    isActive
                      ? 'text-white dark:text-neutral-950 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {/* Apple-style spring layout indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavTabIndicator"
                      className="absolute inset-0 bg-neutral-950 dark:bg-white rounded-xl shadow-xs -z-10"
                      transition={{
                        type: 'spring',
                        stiffness: 350,
                        damping: 28,
                        mass: 0.8
                      }}
                    />
                  )}

                  <Icon
                    className={`w-3.5 h-3.5 transition-colors ${
                      isActive
                        ? 'text-white dark:text-neutral-950'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  />
                  <span>{tab.label}</span>

                  {tab.badge !== undefined && (
                    <span
                      className={`text-[10px] tabular-nums font-semibold px-1.5 py-0.2 rounded-full transition-colors ${
                        isActive
                          ? 'bg-white/25 text-white dark:bg-neutral-950/20 dark:text-neutral-950'
                          : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MOBILE TOP QUICK-HEADER CHIPS (md:hidden)              */}
      {/* When browsing 'group', 'exams', or 'directory', show header chip */}
      {/* ======================================================== */}
      {isMoreActive && (
        <div className="md:hidden sticky top-15 z-30 bg-neutral-50/75 dark:bg-neutral-950/75 backdrop-blur-xl px-3 py-1.5 border-b border-neutral-200/50 dark:border-neutral-800/50 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              {activeTab === 'attendance' && '🎯 Attendance Tracker'}
              {activeTab === 'group' && '👥 My Group & Assignment'}
              {activeTab === 'exams' && '🏆 Examinations & Holidays'}
              {activeTab === 'directory' && '📖 Campus Directory & Portals'}
            </span>
          </div>
          <button
            onClick={() => onTabChange('today')}
            className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            Back to Today →
          </button>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MOBILE FIXED BOTTOM TAB BAR (md:hidden)                */}
      {/* One-handed thumb navigation anchor with safe area support  */}
      {/* ======================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed z-40 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-4 right-4 bg-white/85 dark:bg-neutral-900/85 backdrop-blur-2xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-full shadow-2xl transition-colors"
      >
        <div className="grid grid-cols-5 h-14 items-center px-1">
          {mobilePrimaryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setIsMoreMenuOpen(false);
                }}
                className={`relative flex flex-col items-center justify-center h-full w-full py-1 cursor-pointer select-none transition-colors ${
                  isActive
                    ? 'text-neutral-950 dark:text-white font-bold'
                    : 'text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  {tab.badge !== undefined && (
                    <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                      {tab.badge > 9 ? '9+' : tab.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-0.5">
                  {tab.shortLabel || tab.label}
                </span>

                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTabDot"
                    className="absolute bottom-1 w-1 h-1 rounded-full bg-neutral-950 dark:bg-white"
                  />
                )}
              </button>
            );
          })}

          {/* 5th Tab: "More" Action Drawer Trigger */}
          <button
            onClick={() => setIsMoreMenuOpen(true)}
            className={`relative flex flex-col items-center justify-center h-full w-full py-1 cursor-pointer select-none transition-colors ${
              isMoreActive
                ? 'text-neutral-950 dark:text-white font-bold'
                : 'text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300'
            }`}
          >
            <div className="relative">
              <MoreHorizontal className={`w-5 h-5 transition-transform ${isMoreActive ? 'scale-110' : ''}`} />
              {isMoreActive && (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">More</span>

            {isMoreActive && (
              <motion.div
                layoutId="mobileActiveTabDot"
                className="absolute bottom-1 w-1 h-1 rounded-full bg-neutral-950 dark:bg-white"
              />
            )}
          </button>
        </div>
      </nav>

      {/* ======================================================== */}
      {/* 4. MOBILE "MORE" BOTTOM ACTION SHEET                      */}
      {/* Smooth slide-up sheet with thumb-friendly list rows       */}
      {/* ======================================================== */}
      <AnimatePresence>
        {isMoreMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex items-end justify-center">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMoreMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Bottom Sheet Container */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 350 }}
              className="relative w-full bg-white/60 dark:bg-neutral-950/60 backdrop-blur-3xl border-t border-white/50 dark:border-neutral-800/80 rounded-t-[28px] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] z-10 shadow-2xl max-h-[85vh] overflow-y-auto overscroll-contain"
            >
              {/* Grab handle */}
              <div className="w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mb-4" />

              <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-100 dark:border-neutral-800">
                <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                  More Academic Hubs
                </h3>
                <button
                  onClick={() => setIsMoreMenuOpen(false)}
                  className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Action Rows */}
              <div className="space-y-2 mb-4">
                {moreTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleSelectMoreTab(tab.id)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs'
                          : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 border-neutral-200/60 dark:border-neutral-700/60 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-xl ${
                            isSelected
                              ? 'bg-white/10 dark:bg-black/10'
                              : 'bg-white dark:bg-neutral-700/60 shadow-2xs'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold">{tab.label}</div>
                          <div
                            className={`text-[11px] ${
                              isSelected
                                ? 'text-neutral-300 dark:text-neutral-600'
                                : 'text-neutral-500 dark:text-neutral-400'
                            }`}
                          >
                            {tab.id === 'tasks' && 'Personal assignments & pre-reads'}
                            {tab.id === 'group' && 'Team roster & assignment details'}
                            {tab.id === 'exams' && 'Mid-terms, holiday calendar & club events'}
                            {tab.id === 'directory' && 'Faculty, contacts & SVKM portals'}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold">→</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Settings & Admin Shortcuts */}
              <div className="pt-3 space-y-2 border-t border-neutral-100 dark:border-neutral-800">
                {onOpenFuel && (
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenFuel();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Coffee className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Support AcademiX (UPI Contribution)</span>
                    </div>
                    <span>☕ →</span>
                  </button>
                )}

                {onOpenSettings && (
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Settings className="w-4 h-4 text-neutral-500" />
                      <span>Student Settings & Preferences</span>
                    </div>
                    <span>Open →</span>
                  </button>
                )}

                {onOpenPlaceCom && (
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenPlaceCom();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-500/20 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Placement Committee (PlaceCom) Portal</span>
                    </div>
                    <span>Access →</span>
                  </button>
                )}

                {onOpenAdmin && (
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-neutral-500" />
                      <span>College Administration Data Manager</span>
                    </div>
                    <span>Login →</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
