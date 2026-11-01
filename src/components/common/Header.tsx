import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Sun,
  Moon,
  Clock,
  RefreshCw,
  Bell,
  Siren,
  SlidersHorizontal,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { Division } from '../../config/appConfig';
import { TimePeriod } from '../../types';
import { NmimsLogo } from './NmimsLogo';
import { PWAInstallButton } from './AndroidAppModal';

interface HeaderProps {
  currentDateFormatted: string;
  currentTimeString: string;
  division?: Division | null;
  group?: string | null;
  studentName?: string;
  nmimsEmail?: string;
  theme: 'light' | 'dark' | 'system';
  activePeriod: TimePeriod;
  simulatedTimePeriod?: TimePeriod | 'live';
  autoRefreshEnabled?: boolean;
  autoRefreshInterval?: number;
  isRefreshing?: boolean;
  lastRefreshedAt?: string;
  classNotificationsEnabled?: boolean;
  onManualRefresh?: () => void;
  onOpenSettings: () => void;
  onOpenSos?: () => void;
  onOpenAndroidApp?: () => void;
  onToggleTimeSimulator: () => void;
  onToggleTheme: () => void;
  onToggleClassReminderClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDateFormatted,
  currentTimeString,
  division,
  group,
  studentName,
  nmimsEmail,
  theme,
  activePeriod,
  simulatedTimePeriod,
  autoRefreshEnabled = true,
  autoRefreshInterval = 60,
  isRefreshing = false,
  lastRefreshedAt = 'Just now',
  classNotificationsEnabled = true,
  onManualRefresh,
  onOpenSettings,
  onOpenSos,
  onOpenAndroidApp,
  onToggleTimeSimulator,
  onToggleTheme,
  onToggleClassReminderClick
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsQuickMenuOpen(false);
      }
    };
    if (isQuickMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isQuickMenuOpen]);

  const periodLabels: Record<TimePeriod, string> = {
    morning: 'Morning',
    noon: 'Noon',
    transition_1: 'Afternoon Transition',
    evening: 'Evening',
    transition_2: 'Pre-Dinner',
    night: 'Night'
  };

  const studentInitials = studentName
    ? studentName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'TA';

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 pt-safe backdrop-blur-2xl bg-[#F8F8F7]/90 dark:bg-[#09090B]/90 border-b border-neutral-200/70 dark:border-neutral-800/70 ${
        isScrolled
          ? 'shadow-2xs'
          : 'sm:backdrop-blur-none sm:bg-transparent sm:border-transparent sm:shadow-none'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 pl-safe pr-safe h-14 transition-all duration-300 ${
          isScrolled ? 'sm:h-14 sm:py-2' : 'sm:h-20 sm:py-4'
        }`}
      >
        {/* Zone 1: NMIMS Crest, Brand title & student division/group */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
          <NmimsLogo
            className={`w-8 h-8 transition-all duration-300 ${
              isScrolled ? 'sm:w-9 sm:h-9' : 'sm:w-11 sm:h-11'
            }`}
          />

          <button
            onClick={onOpenSettings}
            title="Open Student Profile & Settings"
            className={`hidden sm:flex rounded-xl bg-rose-700 dark:bg-rose-500 text-white items-center justify-center font-bold text-xs shrink-0 cursor-pointer shadow-2xs hover:bg-rose-800 dark:hover:bg-rose-400 active:scale-95 transition-all duration-300 ${
              isScrolled ? 'w-9 h-9 opacity-95' : 'w-10 h-10 opacity-100'
            }`}
          >
            {studentInitials}
          </button>

          <div className="flex flex-col min-w-0 justify-center">
            <div className="flex items-baseline gap-2">
              <span
                className={`font-extrabold tracking-tight text-neutral-950 dark:text-neutral-50 font-display leading-none transition-all duration-300 text-base ${
                  isScrolled ? 'sm:text-xl' : 'sm:text-2xl'
                }`}
              >
                AcadeMIX
              </span>
              <span
                className={`hidden sm:inline-block font-medium text-neutral-500 dark:text-neutral-400 transition-all duration-300 ${
                  isScrolled
                    ? 'text-[10px] opacity-0 -translate-y-2 absolute'
                    : 'text-xs opacity-100 translate-y-0 relative'
                }`}
              >
                NMIMS Hyderabad
                {nmimsEmail ? (
                  <span className="text-rose-700 dark:text-rose-400 font-semibold"> · Verified</span>
                ) : (
                  ''
                )}
              </span>
            </div>

            {division && group ? (
              <button
                onClick={onOpenSettings}
                title="Click to view or switch your Division, Group, or Student Name"
                className={`text-[11px] sm:text-xs font-medium text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white truncate flex items-center gap-1 transition-all duration-300 cursor-pointer text-left mt-0.5 ${
                  isScrolled ? 'sm:h-0 sm:opacity-0 sm:overflow-hidden sm:mt-0' : 'sm:h-auto sm:opacity-100'
                }`}
              >
                <span className="truncate font-semibold text-neutral-700 dark:text-neutral-300">
                  Div {division} · {group}
                </span>
                <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                  ·
                </span>
                <span className="text-[10px] sm:text-[11px] text-rose-700 dark:text-rose-400 hover:underline underline-offset-2 shrink-0 font-semibold">
                  Switch
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Zone 2: Middle contextual time & live status (Desktop only - Unboxed Typography) */}
        <div
          className={`hidden md:flex items-center gap-2.5 text-xs text-neutral-500 dark:text-neutral-400 transition-opacity duration-300 ${
            isScrolled ? 'opacity-80' : 'opacity-100'
          }`}
        >
          <span className="font-medium text-neutral-800 dark:text-neutral-200">
            {currentDateFormatted}
          </span>
          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
            ·
          </span>
          <span className="tabular-nums font-mono font-medium text-neutral-800 dark:text-neutral-200">
            {currentTimeString} IST
          </span>
          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-neutral-600 dark:text-neutral-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>{periodLabels[activePeriod]}</span>
          </span>
        </div>

        {/* Zone 3: Streamlined Top Bar Actions (Max 3 clean controls + Consolidated Quick Menu) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={menuRef}>
          {/* Android App Install / APK Hub Button */}
          {onOpenAndroidApp && (
            <PWAInstallButton onOpenModal={onOpenAndroidApp} compact />
          )}

          {/* 1-Tap SOS Emergency Trigger (Subtle rose-tinted pill so solid red is reserved for emergency modals) */}
          {onOpenSos && (
            <button
              type="button"
              onClick={onOpenSos}
              title="24x7 Campus SOS & Emergency Direct Dial"
              aria-label="SOS Emergency"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/25 text-xs font-bold transition-all cursor-pointer active:scale-95"
            >
              <Siren className="w-3.5 h-3.5 shrink-0" />
              <span>SOS</span>
            </button>
          )}

          {/* Show Reset Live badge only when Day Phase Preview simulation is active */}
          {simulatedTimePeriod && simulatedTimePeriod !== 'live' && (
            <button
              onClick={onToggleTimeSimulator}
              title="Day Phase Preview active. Click to cycle or return to Live Campus Time"
              className="inline-flex items-center gap-1 px-2.5 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-semibold cursor-pointer transition-colors"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Preview: {periodLabels[activePeriod]}</span>
            </button>
          )}

          {/* Consolidated Quick Controls & Profile Popover Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsQuickMenuOpen((prev) => !prev)}
              aria-expanded={isQuickMenuOpen}
              aria-label="Quick Controls & Settings"
              title="Sync, Reminders, Theme & Account Settings"
              className={`inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                isQuickMenuOpen
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs'
                  : 'bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border-neutral-200/80 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200'
              }`}
            >
              {isRefreshing ? (
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500 animate-spin shrink-0" />
              ) : (
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">Controls</span>
              {autoRefreshEnabled && !isRefreshing && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                  title="Cloud & Sheet auto-sync active"
                />
              )}
            </button>

            {/* Quick Controls Popover Card */}
            {isQuickMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-xl p-3 z-50 space-y-2.5">
                {/* Student Identity Summary */}
                <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-neutral-950 dark:text-white truncate">
                      {studentName || 'NMIMS Student'}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                      {division ? `Division ${division} · ${group}` : 'First Year SBM'}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Synced
                  </span>
                </div>

                {/* Quick Action 1: Manual Cloud & Sheet Refresh */}
                {onManualRefresh && (
                  <button
                    type="button"
                    onClick={() => {
                      onManualRefresh();
                      setIsQuickMenuOpen(false);
                    }}
                    disabled={isRefreshing}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
                          isRefreshing ? 'animate-spin' : ''
                        }`}
                      />
                      <span>Sync Campus & Cloud Data</span>
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-neutral-400">
                      {isRefreshing ? 'Syncing...' : lastRefreshedAt}
                    </span>
                  </button>
                )}

                {/* Quick Action 2: Theme Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    onToggleTheme();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                    )}
                    <span>Appearance Theme</span>
                  </span>
                  <span className="text-[11px] font-semibold capitalize text-neutral-500 dark:text-neutral-400">
                    {theme === 'dark' ? 'Dark' : 'Light'}
                  </span>
                </button>

                {/* Quick Action 3: 20-Min Class Reminders */}
                <button
                  type="button"
                  onClick={() => {
                    setIsQuickMenuOpen(false);
                    if (onToggleClassReminderClick) {
                      onToggleClassReminderClick();
                    } else {
                      onOpenSettings();
                    }
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bell
                      className={`w-3.5 h-3.5 ${
                        classNotificationsEnabled
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-neutral-400'
                      }`}
                    />
                    <span>20m Class Reminders</span>
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase ${
                      classNotificationsEnabled
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-neutral-400'
                    }`}
                  >
                    {classNotificationsEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Divider + Open Full Settings Modal */}
                <div className="pt-1.5 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => {
                      setIsQuickMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Settings className="w-3.5 h-3.5" />
                      <span>All Settings & Division</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
