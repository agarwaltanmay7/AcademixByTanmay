import React from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  CalendarDays,
  CheckSquare,
  UtensilsCrossed,
  Users,
  Award,
  BookOpen,
  Target,
  Briefcase
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

export type TabId =
  | 'today'
  | 'timetable'
  | 'attendance'
  | 'placements'
  | 'tasks'
  | 'menu'
  | 'group'
  | 'exams'
  | 'directory';

type PillarId = 'today' | 'academics' | 'tasks_group' | 'placements' | 'campus_life';

interface NavigationTabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  pendingTasksCount?: number;
  onOpenSettings?: () => void;
  onOpenAdmin?: () => void;
  onOpenFuel?: () => void;
  onOpenPlaceCom?: () => void;
}

interface PillarConfig {
  id: PillarId;
  label: string;
  shortLabel: string;
  defaultTab: TabId;
  memberTabs: TabId[];
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  subTabs?: {
    id: TabId;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[];
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onTabChange,
  pendingTasksCount = 0
}) => {
  const pillars: PillarConfig[] = [
    {
      id: 'today',
      label: 'Today',
      shortLabel: 'Today',
      defaultTab: 'today',
      memberTabs: ['today'],
      icon: Compass
    },
    {
      id: 'academics',
      label: 'Academics',
      shortLabel: 'Academics',
      defaultTab: 'timetable',
      memberTabs: ['timetable', 'attendance', 'exams'],
      icon: CalendarDays,
      subTabs: [
        {
          id: 'timetable',
          label: 'Weekly Timetable',
          mobileLabel: 'Timetable',
          icon: CalendarDays
        },
        {
          id: 'attendance',
          label: 'Attendance Tracker',
          mobileLabel: 'Attendance',
          icon: Target
        },
        {
          id: 'exams',
          label: 'Exams, Holidays & Events',
          mobileLabel: 'Exams & Events',
          icon: Award
        }
      ]
    },
    {
      id: 'tasks_group',
      label: 'Tasks & Group',
      shortLabel: 'Tasks',
      defaultTab: 'tasks',
      memberTabs: ['tasks', 'group'],
      icon: CheckSquare,
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
      subTabs: [
        {
          id: 'tasks',
          label: 'Pre-reads & Tasks',
          mobileLabel: 'Tasks',
          icon: CheckSquare,
          badge: pendingTasksCount > 0 ? pendingTasksCount : undefined
        },
        {
          id: 'group',
          label: 'My Group Roster',
          mobileLabel: 'My Group',
          icon: Users
        }
      ]
    },
    {
      id: 'placements',
      label: 'SIP & Placements',
      shortLabel: 'Placements',
      defaultTab: 'placements',
      memberTabs: ['placements'],
      icon: Briefcase
    },
    {
      id: 'campus_life',
      label: 'Campus Life',
      shortLabel: 'Campus',
      defaultTab: 'menu',
      memberTabs: ['menu', 'directory'],
      icon: UtensilsCrossed,
      subTabs: [
        {
          id: 'menu',
          label: 'Dining Hall Menu',
          mobileLabel: 'Dining Menu',
          icon: UtensilsCrossed
        },
        {
          id: 'directory',
          label: 'Directory & Portals',
          mobileLabel: 'Directory',
          icon: BookOpen
        }
      ]
    }
  ];

  const activePillar =
    pillars.find((p) => p.memberTabs.includes(activeTab)) || pillars[0];

  return (
    <>
      {/* ======================================================== */}
      {/* 1. DESKTOP STICKY 5-PILLAR NAVIGATION BAR (md:block)      */}
      {/* Apple macOS Translucent Toolbar + Sliding Segmented Pill */}
      {/* ======================================================== */}
      <div className="hidden md:block w-full border-b border-black/[0.06] dark:border-white/[0.08] bg-white/75 dark:bg-[#121214]/78 apple-glass sticky top-safe-header z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <nav
            className="flex items-center gap-7 overflow-x-auto no-scrollbar"
            aria-label="Primary Academic Pillars"
          >
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              const isActive = activePillar.id === pillar.id;

              return (
                <button
                  key={pillar.id}
                  onClick={() => {
                    if (!pillar.memberTabs.includes(activeTab)) {
                      onTabChange(pillar.defaultTab);
                    }
                  }}
                  className={`relative flex items-center gap-2 py-3.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors ${
                    isActive
                      ? 'text-[#1D1D1F] dark:text-white'
                      : 'text-[#86868B] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 transition-colors ${
                      isActive
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-[#86868B] dark:text-[#98989D]'
                    }`}
                  />
                  <span>{pillar.label}</span>

                  {pillar.badge !== undefined && (
                    <span className="font-mono tabular-nums text-[11px] font-bold text-rose-700 dark:text-rose-400">
                      ({pillar.badge})
                    </span>
                  )}

                  {isActive && (
                    <motion.div
                      layoutId="desktopPillarUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-rose-700 dark:bg-rose-400 rounded-full"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Contextual Sub-View Apple Segmented Control on Desktop */}
          {activePillar.subTabs && (
            <div className="flex items-center gap-0.5 p-1 apple-segmented rounded-[11px]">
              {activePillar.subTabs.map((sub) => {
                const SubIcon = sub.icon;
                const isSubActive = activeTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => onTabChange(sub.id)}
                    className={`relative flex items-center gap-1.5 px-3 py-1 rounded-[8px] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSubActive
                        ? 'text-[#1D1D1F] dark:text-white'
                        : 'text-[#86868B] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    {isSubActive && (
                      <motion.div
                        layoutId="desktopSubTabSegment"
                        className="absolute inset-0 bg-white dark:bg-[#2C2C2E] rounded-[8px] apple-pill-shadow"
                        transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <SubIcon
                        className={`w-3.5 h-3.5 ${
                          isSubActive ? 'text-rose-700 dark:text-rose-400' : ''
                        }`}
                      />
                      <span>{sub.label}</span>
                      {sub.badge !== undefined && (
                        <span className="font-mono tabular-nums text-[10px] text-rose-700 dark:text-rose-400">
                          ({sub.badge})
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MOBILE iOS SEGMENTED CONTROL BAR (md:hidden)           */}
      {/* Flush sticky top-safe-header under mobile header          */}
      {/* ======================================================== */}
      {activePillar.subTabs && (
        <div className="md:hidden sticky top-safe-header z-30 bg-[#F5F5F7]/85 dark:bg-black/82 apple-glass px-3.5 py-1.5 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="grid grid-flow-col auto-cols-fr gap-0.5 p-1 apple-segmented rounded-[11px]">
            {activePillar.subTabs.map((sub) => {
              const SubIcon = sub.icon;
              const isSubActive = activeTab === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => {
                    triggerHaptic('light');
                    onTabChange(sub.id);
                  }}
                  className={`relative flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-[8px] text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[34px] ${
                    isSubActive
                      ? 'text-[#1D1D1F] dark:text-white'
                      : 'text-[#86868B] dark:text-[#98989D]'
                  }`}
                >
                  {isSubActive && (
                    <motion.div
                      layoutId="mobileSubTabSegment"
                      className="absolute inset-0 bg-white dark:bg-[#2C2C2E] rounded-[8px] apple-pill-shadow"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center gap-1.5 truncate">
                    <SubIcon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSubActive ? 'text-rose-700 dark:text-rose-400' : ''
                      }`}
                    />
                    <span className="truncate">{sub.mobileLabel}</span>
                    {sub.badge !== undefined && (
                      <span className="font-mono tabular-nums text-[10px] text-rose-700 dark:text-rose-400">
                        ({sub.badge})
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MOBILE iOS 18 TRANSLUCENT TAB BAR DOCK (md:hidden)     */}
      {/* Edge-to-edge native dock with generous thumb targets      */}
      {/* ======================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed z-40 bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom,0px)] bg-white/84 dark:bg-[#121214]/86 apple-glass border-t border-black/[0.06] dark:border-white/[0.08] shadow-[0_-4px_24px_rgba(0,0,0,0.05)] transition-colors"
      >
        <div className="grid grid-cols-5 h-15 items-center px-1 max-w-lg mx-auto">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            const isActive = activePillar.id === pillar.id;

            return (
              <button
                key={pillar.id}
                onClick={() => {
                  triggerHaptic('light');
                  if (!pillar.memberTabs.includes(activeTab)) {
                    onTabChange(pillar.defaultTab);
                  } else if (pillar.defaultTab !== activeTab) {
                    onTabChange(pillar.defaultTab);
                  }
                }}
                className={`relative flex flex-col items-center justify-center h-full w-full py-1.5 cursor-pointer select-none transition-colors active:scale-95 ${
                  isActive
                    ? 'text-rose-700 dark:text-rose-400 font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white'
                }`}
              >
                <div className="relative flex items-center justify-center w-9 h-6 rounded-full">
                  {isActive && (
                    <motion.div
                      layoutId="mobileBottomPillarCapsule"
                      className="absolute inset-0 rounded-full bg-rose-500/12 dark:bg-rose-400/16"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 transition-transform ${
                      isActive ? 'scale-105 stroke-[2.3]' : ''
                    }`}
                  />
                  {pillar.badge !== undefined && (
                    <span className="absolute -top-1 -right-1.5 z-20 font-mono tabular-nums text-[9px] font-bold px-1 rounded-full bg-rose-700 dark:bg-rose-500 text-white">
                      {pillar.badge > 9 ? '9+' : pillar.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-[-0.01em] mt-0.5 leading-tight whitespace-nowrap">
                  {pillar.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
