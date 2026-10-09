import React, { useState, useEffect } from 'react';
import { Settings, Sun, Moon, Clock } from 'lucide-react';
import { Division } from '../../config/appConfig';
import { TimePeriod } from '../../types';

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
  onOpenSettings: () => void;
  onToggleTimeSimulator: () => void;
  onToggleTheme: () => void;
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
  onOpenSettings,
  onToggleTimeSimulator,
  onToggleTheme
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
    <header className={`sticky top-0 z-40 w-full transition-all duration-500 pt-safe ${isScrolled ? 'backdrop-blur-3xl bg-white/70 dark:bg-neutral-950/70 border-b border-neutral-200/50 dark:border-neutral-800/50 shadow-sm' : 'backdrop-blur-none bg-transparent border-b border-transparent shadow-none'}`}>
      <div className={`max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 pl-safe pr-safe transition-all duration-500 ${isScrolled ? 'h-12 sm:h-14 py-2' : 'h-16 sm:h-20 py-4'}`}>
        {/* Zone 1: Brand title & student badge */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
          <button
            onClick={onOpenSettings}
            title="Open Student Profile & Settings"
            className={`rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center font-bold text-xs shrink-0 cursor-pointer shadow-2xs hover:scale-105 active:scale-95 transition-all duration-500 ${isScrolled ? 'w-9 h-9 opacity-90' : 'w-11 h-11 opacity-100'}`}
          >
            {studentInitials}
          </button>

          <div className="flex flex-col min-w-0 justify-center">
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className={`font-extrabold tracking-tighter text-neutral-950 dark:text-neutral-50 font-sans transition-all duration-500 ${isScrolled ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'}`}>
                AcadeMIX
              </span>
              <span className={`hidden sm:inline-block font-semibold text-neutral-500 dark:text-neutral-400 transition-all duration-500 ${isScrolled ? 'text-[10px] opacity-0 -translate-y-2 absolute' : 'text-xs opacity-100 translate-y-0 relative'}`}>
                NMIMS Hyderabad
              </span>
              {nmimsEmail && (
                <span
                  title={`Authenticated with NMIMS institutional account: ${nmimsEmail}`}
                  className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-1.5 py-0.2 rounded-md"
                >
                  ✓ NMIMS
                </span>
              )}
            </div>
            {division && group ? (
              <button
                onClick={onOpenSettings}
                title="Click to view or switch your Division, Group, or Student Name"
                className={`font-medium text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white truncate flex items-center gap-1 transition-all duration-500 cursor-pointer text-left ${isScrolled ? 'h-0 opacity-0 overflow-hidden' : 'h-auto opacity-100 mt-0.5'}`}
              >
                <span className="truncate">Div {division} · {group}</span>
                <span className="text-[9px] sm:text-[10px] text-neutral-400 underline underline-offset-2 shrink-0">Switch</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Zone 2: Middle contextual time & live status (Desktop only) */}
        <div className={`hidden md:flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-300 transition-opacity duration-300 ${isScrolled ? 'opacity-60' : 'opacity-100'}`}>
          <span className="font-semibold text-neutral-900 dark:text-neutral-100">{currentDateFormatted}</span>
          <span className="text-neutral-300 dark:text-neutral-700">·</span>
          <span className="tabular-nums font-mono font-medium text-neutral-800 dark:text-neutral-200">{currentTimeString} IST</span>
          <span className="text-neutral-300 dark:text-neutral-700">·</span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-neutral-800/90 text-neutral-800 dark:text-neutral-200 border border-neutral-200/60 dark:border-neutral-700/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{periodLabels[activePeriod]} Phase</span>
            {simulatedTimePeriod && simulatedTimePeriod !== 'live' && (
              <button
                onClick={onToggleTimeSimulator}
                title="Simulation active. Click to reset to live campus time"
                className="ml-1 text-[10px] text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer"
              >
                (Reset Live)
              </button>
            )}
          </div>
        </div>

        {/* Zone 3: Actions (Admin & Settings & Theme) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Quick theme toggle */}
          <button
            onClick={onToggleTheme}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            )}
          </button>

          {/* Quick simulation button on mobile */}
          <button
            onClick={onToggleTimeSimulator}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer"
            title="Switch Day Phase (Morning / Noon / Evening / Night)"
            aria-label="Switch Day Phase"
          >
            <Clock className="w-4 h-4" />
          </button>

          {/* Settings modal trigger */}
          <button
            onClick={onOpenSettings}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer"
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
