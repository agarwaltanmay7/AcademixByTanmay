import React, { useState, useEffect } from 'react';
import { Settings, Sun, Moon, Clock, RefreshCw, Bell, Siren } from 'lucide-react';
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

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
      className={`sticky top-0 z-40 w-full transition-all duration-300 pt-safe backdrop-blur-2xl bg-white/85 dark:bg-neutral-950/85 border-b border-neutral-200/60 dark:border-neutral-800/60 ${
        isScrolled
          ? 'shadow-xs'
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
            className={`hidden sm:flex rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 items-center justify-center font-bold text-xs shrink-0 cursor-pointer shadow-2xs hover:scale-105 active:scale-95 transition-all duration-300 ${
              isScrolled ? 'w-9 h-9 opacity-90' : 'w-11 h-11 opacity-100'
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
                NMIMS Hyderabad{nmimsEmail ? ' · Verified' : ''}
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
                <span className="text-[10px] sm:text-[11px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 underline underline-offset-2 shrink-0">
                  Switch
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Zone 2: Middle contextual time & live status (Desktop only - Unboxed Typography) */}
        <div
          className={`hidden md:flex items-center gap-2.5 text-xs text-neutral-500 dark:text-neutral-400 transition-opacity duration-300 ${
            isScrolled ? 'opacity-75' : 'opacity-100'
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

        {/* Zone 3: Actions (Android App, SOS, Auto-Refresh, Reminders, Theme, Settings) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Android App Install / APK Hub Button */}
          {onOpenAndroidApp && (
            <PWAInstallButton onOpenModal={onOpenAndroidApp} compact />
          )}

          {/* 1-Tap SOS Emergency Button */}
          {onOpenSos && (
            <button
              type="button"
              onClick={onOpenSos}
              title="24x7 Campus SOS & Emergency Direct Dial"
              aria-label="SOS Emergency"
              className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 h-9 sm:h-9 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer active:scale-95"
            >
              <Siren className="w-3.5 h-3.5 animate-pulse shrink-0" />
              <span>SOS</span>
            </button>
          )}

          {/* Show Reset Live only when Day Phase Preview simulation is active */}
          {simulatedTimePeriod && simulatedTimePeriod !== 'live' && (
            <button
              onClick={onToggleTimeSimulator}
              title="Day Phase Preview active. Click to cycle or return to Live Campus Time"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-semibold cursor-pointer transition-colors"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Preview: {periodLabels[activePeriod]}</span>
            </button>
          )}

          {/* Quick Auto-Refresh / Manual Refresh Trigger */}
          {onManualRefresh && (
            <button
              onClick={onManualRefresh}
              disabled={isRefreshing}
              className={`inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 disabled:opacity-60 ${
                isRefreshing
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : autoRefreshEnabled
                  ? 'bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800/80 dark:hover:bg-neutral-700/80 border-neutral-200/70 dark:border-neutral-700/70 text-neutral-800 dark:text-neutral-200'
                  : 'bg-neutral-100/50 hover:bg-neutral-100 dark:bg-neutral-800/40 dark:hover:bg-neutral-800 border-neutral-200/40 dark:border-neutral-700/40 text-neutral-500'
              }`}
              title={
                autoRefreshEnabled
                  ? `Auto-Refresh active (every ${autoRefreshInterval}s) · Click to refresh now`
                  : 'Auto-Refresh paused · Click to refresh now'
              }
              aria-label="Refresh App Data"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline font-medium text-[11px]">
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </span>
              {autoRefreshEnabled && (
                <span
                  className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"
                  title="Auto-refresh heartbeat active"
                />
              )}
            </button>
          )}

          {/* Class 20-min Reminder Bell (Desktop/Tablet - accessible in Settings on mobile) */}
          <button
            onClick={onToggleClassReminderClick || onOpenSettings}
            className={`hidden sm:flex w-9 h-9 sm:w-10 sm:h-10 relative items-center justify-center rounded-xl transition-all cursor-pointer active:scale-95 ${
              classNotificationsEnabled
                ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/10'
                : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
            title={
              classNotificationsEnabled
                ? 'Class Reminders ON: Push notifications & audio chime 20 minutes before each class'
                : 'Class Reminders OFF: Click to configure push notifications'
            }
            aria-label="Class Reminders"
          >
            <Bell className="w-4 h-4" />
            {classNotificationsEnabled && (
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-amber-500" />
            )}
          </button>

          {/* Quick theme toggle */}
          <button
            onClick={onToggleTheme}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            )}
          </button>

          {/* Settings modal trigger */}
          <button
            onClick={onOpenSettings}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer"
            title="Settings & Preferences"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
