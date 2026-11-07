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
      setIsScrolled(window.scrollY > 16);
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
      className={`sticky top-0 z-40 w-full transition-all duration-300 pt-safe apple-glass bg-[#F5F5F7]/82 dark:bg-black/78 border-b border-black/[0.06] dark:border-white/[0.08] ${
        isScrolled
          ? 'shadow-[0_1px_12px_rgba(0,0,0,0.03)]'
          : 'sm:bg-[#F5F5F7]/75 sm:dark:bg-black/70'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 pl-safe pr-safe h-14 transition-all duration-300 ${
          isScrolled ? 'sm:h-14 sm:py-2' : 'sm:h-18 sm:py-3.5'
        }`}
      >
        {/* Zone 1: NMIMS Crest, Brand title & student division/group */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink">
          <NmimsLogo
            className={`w-8 h-8 transition-all duration-300 ${
              isScrolled ? 'sm:w-8.5 sm:h-8.5' : 'sm:w-10 sm:h-10'
            }`}
          />

          <button
            onClick={onOpenSettings}
            title="Open Student Profile & Settings"
            className={`hidden sm:flex rounded-[13px] bg-gradient-to-b from-rose-600 to-rose-700 dark:from-rose-500 dark:to-rose-600 text-white items-center justify-center font-bold text-xs shrink-0 cursor-pointer shadow-[0_2px_8px_rgba(190,18,60,0.28)] hover:brightness-105 active:scale-95 transition-all duration-300 ${
              isScrolled ? 'w-8.5 h-8.5 opacity-95' : 'w-9.5 h-9.5 opacity-100'
            }`}
          >
            {studentInitials}
          </button>

          <div className="flex flex-col min-w-0 justify-center">
            <div className="flex items-baseline gap-2">
              <span
                className={`font-bold tracking-[-0.028em] text-[#1D1D1F] dark:text-[#F5F5F7] font-display leading-none transition-all duration-300 text-base ${
                  isScrolled ? 'sm:text-lg' : 'sm:text-[21px]'
                }`}
              >
                AcadeMIX
              </span>
              <span
                className={`hidden sm:inline-block font-medium text-[#86868B] dark:text-[#98989D] transition-all duration-300 ${
                  isScrolled
                    ? 'text-[10px] opacity-0 -translate-y-2 absolute pointer-events-none'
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
                className={`text-[11px] sm:text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white truncate flex items-center gap-1 transition-all duration-300 cursor-pointer text-left mt-0.5 ${
                  isScrolled ? 'sm:h-0 sm:opacity-0 sm:overflow-hidden sm:mt-0' : 'sm:h-auto sm:opacity-100'
                }`}
              >
                <span className="truncate font-semibold text-[#1D1D1F]/80 dark:text-[#F5F5F7]/85">
                  Div {division} · {group}
                </span>
                <span aria-hidden="true" className="text-black/20 dark:text-white/20">
                  ·
                </span>
                <span className="text-[10px] sm:text-[11px] text-rose-700 dark:text-rose-400 hover:underline underline-offset-2 shrink-0 font-semibold">
                  Switch
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Zone 2: Middle contextual time & live status (Desktop only - Unboxed Apple Status Typography) */}
        <div
          className={`hidden md:flex items-center gap-2 text-xs text-[#86868B] dark:text-[#98989D] transition-opacity duration-300 ${
            isScrolled ? 'opacity-90' : 'opacity-100'
          }`}
        >
          <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
            {currentDateFormatted}
          </span>
          <span aria-hidden="true" className="text-black/20 dark:text-white/20">
            ·
          </span>
          <span className="tabular-nums font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
            {currentTimeString} IST
          </span>
          <span aria-hidden="true" className="text-black/20 dark:text-white/20">
            ·
          </span>
          <span className="font-medium text-[#86868B] dark:text-[#98989D]">
            {periodLabels[activePeriod]}
          </span>
        </div>

        {/* Zone 3: Streamlined Top Bar Actions (Apple Pill Controls + Control Center Popover) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={menuRef}>
          {/* Android App Install / APK Hub Button */}
          {onOpenAndroidApp && (
            <PWAInstallButton onOpenModal={onOpenAndroidApp} compact />
          )}

          {/* 1-Tap SOS Emergency Trigger */}
          {onOpenSos && (
            <button
              type="button"
              onClick={onOpenSos}
              title="24x7 Campus SOS & Emergency Direct Dial"
              aria-label="SOS Emergency"
              className="inline-flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-full bg-rose-500/10 hover:bg-rose-500/18 text-rose-700 dark:text-rose-400 border border-rose-500/20 text-xs font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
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
              className="inline-flex items-center gap-1 px-3 h-8.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Preview: {periodLabels[activePeriod]}</span>
            </button>
          )}

          {/* Consolidated Quick Controls & Profile Popover Button (macOS Control Center feel) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsQuickMenuOpen((prev) => !prev)}
              aria-expanded={isQuickMenuOpen}
              aria-label="Quick Controls & Settings"
              title="Sync, Reminders, Theme & Account Settings"
              className={`inline-flex items-center justify-center gap-1.5 h-8.5 px-3 rounded-full border text-xs font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                isQuickMenuOpen
                  ? 'bg-[#1D1D1F] text-white dark:bg-white dark:text-[#1D1D1F] border-transparent shadow-xs'
                  : 'bg-white/90 dark:bg-[#1C1C1E]/90 hover:bg-white dark:hover:bg-[#2C2C2E] border-black/[0.08] dark:border-white/[0.1] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
              }`}
            >
              {isRefreshing ? (
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500 animate-spin shrink-0" />
              ) : (
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">Controls</span>
            </button>

            {/* macOS Sequoia / iOS 18 Control Center Popover Card */}
            {isQuickMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-[22px] apple-glass bg-white/92 dark:bg-[#1C1C1E]/95 border border-black/[0.08] dark:border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.18)] p-3 z-50 space-y-2">
                {/* Student Identity Summary */}
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[14px] bg-black/[0.04] dark:bg-white/[0.06]">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white truncate">
                      {studentName || 'NMIMS Student'}
                    </div>
                    <div className="text-[11px] text-[#86868B] dark:text-[#98989D] truncate">
                      {division ? `Division ${division} · ${group}` : 'First Year SBM'}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    {autoRefreshEnabled ? 'Live Sync' : 'Synced'}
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
                    className="w-full flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
                          isRefreshing ? 'animate-spin' : ''
                        }`}
                      />
                      <span>Sync Campus & Cloud Data</span>
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-[#86868B] dark:text-[#98989D]">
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
                  className="w-full flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-[#86868B] dark:text-[#98989D]" />
                    )}
                    <span>Appearance</span>
                  </span>
                  <span className="text-[11px] font-semibold capitalize text-[#86868B] dark:text-[#98989D]">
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
                  className="w-full flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bell
                      className={`w-3.5 h-3.5 ${
                        classNotificationsEnabled
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-[#86868B]'
                      }`}
                    />
                    <span>20m Class Reminders</span>
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase ${
                      classNotificationsEnabled
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#86868B]'
                    }`}
                  >
                    {classNotificationsEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Divider + Open Full Settings Modal */}
                <div className="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => {
                      setIsQuickMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[14px] bg-[#1D1D1F] hover:bg-black/85 text-white dark:bg-white dark:hover:bg-white/90 dark:text-[#1D1D1F] text-xs font-semibold transition-colors cursor-pointer"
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
