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
        { id: 'timetable', label: 'Weekly Timetable', icon: CalendarDays },
        { id: 'attendance', label: 'Attendance Tracker', icon: Target },
        { id: 'exams', label: 'Exams, Holidays & Events', icon: Award }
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
          icon: CheckSquare,
          badge: pendingTasksCount > 0 ? pendingTasksCount : undefined
        },
        { id: 'group', label: 'My Group Roster', icon: Users }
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
        { id: 'menu', label: 'Dining Hall Menu', icon: UtensilsCrossed },
        { id: 'directory', label: 'Directory & Portals', icon: BookOpen }
      ]
    }
  ];

  const activePillar =
    pillars.find((p) => p.memberTabs.includes(activeTab)) || pillars[0];

  return (
    <>
      {/* ======================================================== */}
      {/* 1. DESKTOP STICKY 5-PILLAR NAVIGATION BAR (md:block)      */}
      {/* Clean typographic nav links with bottom indicator line    */}
      {/* ======================================================== */}
      <div className="hidden md:block w-full border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/75 dark:bg-neutral-950/75 backdrop-blur-xl sticky top-14 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <nav
            className="flex items-center gap-6 overflow-x-auto no-scrollbar"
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
                  className={`relative flex items-center gap-2 py-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer select-none transition-colors ${
                    isActive
                      ? 'text-neutral-950 dark:text-white'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 transition-colors ${
                      isActive
                        ? 'text-neutral-950 dark:text-white'
                        : 'text-neutral-400 dark:text-neutral-500'
                    }`}
                  />
                  <span>{pillar.label}</span>

                  {pillar.badge !== undefined && (
                    <span className="font-mono tabular-nums text-[11px] font-bold text-amber-600 dark:text-amber-400">
                      ({pillar.badge})
                    </span>
                  )}

                  {isActive && (
                    <motion.div
                      layoutId="desktopPillarUnderline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-950 dark:bg-white rounded-full"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Contextual Sub-View Segmented Control on Desktop when inside a multi-view pillar */}
          {activePillar.subTabs && (
            <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200/60 dark:border-neutral-800">
              {activePillar.subTabs.map((sub) => {
                const SubIcon = sub.icon;
                const isSubActive = activeTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => onTabChange(sub.id)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isSubActive
                        ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-2xs'
                        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                    }`}
                  >
                    <SubIcon className="w-3.5 h-3.5" />
                    <span>{sub.label}</span>
                    {sub.badge !== undefined && (
                      <span className="font-mono tabular-nums text-[10px] text-amber-600 dark:text-amber-400">
                        ({sub.badge})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MOBILE SUB-PILLAR SEGMENTED BAR (md:hidden)            */}
      {/* Instant 1-tap switching within Academics, Tasks, Campus   */}
      {/* ======================================================== */}
      {activePillar.subTabs && (
        <div className="md:hidden sticky top-12 z-30 bg-white/85 dark:bg-neutral-950/85 backdrop-blur-xl px-3 py-2 border-b border-neutral-200/60 dark:border-neutral-800/60">
          <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200/60 dark:border-neutral-800 overflow-x-auto no-scrollbar">
            {activePillar.subTabs.map((sub) => {
              const SubIcon = sub.icon;
              const isSubActive = activeTab === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => onTabChange(sub.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer min-h-[34px] ${
                    isSubActive
                      ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-2xs'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  <SubIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MOBILE FIXED 5-PILLAR BOTTOM TAB BAR (md:hidden)       */}
      {/* Direct 1-tap access to all 5 pillars without a More sheet */}
      {/* ======================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed z-40 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-3 right-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-2xl border border-neutral-200/70 dark:border-neutral-800 rounded-2xl shadow-xl transition-colors"
      >
        <div className="grid grid-cols-5 h-14 items-center px-1">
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
                className={`relative flex flex-col items-center justify-center h-full w-full py-1 cursor-pointer select-none transition-colors ${
                  isActive
                    ? 'text-neutral-950 dark:text-white font-bold'
                    : 'text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  {pillar.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 font-mono tabular-nums text-[9px] font-bold text-amber-600 dark:text-amber-400">
                      {pillar.badge > 9 ? '9+' : pillar.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-1">
                  {pillar.shortLabel}
                </span>

                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTabDot"
                    className="absolute bottom-1 w-4 h-0.5 rounded-full bg-neutral-950 dark:bg-white"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
