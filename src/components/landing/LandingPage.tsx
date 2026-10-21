import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  GraduationCap,
  Compass,
  ShieldCheck,
  Coffee,
  Briefcase,
  CheckCircle2,
  LogOut,
  Smartphone
} from 'lucide-react';
import { NmimsVerifiedUser } from '../../types';
import { NmimsLogo } from '../common/NmimsLogo';
import { PWAInstallButton } from '../common/AndroidAppModal';

interface LandingPageProps {
  onSelectFirstYear: () => void;
  onSelectSecondYear?: () => void;
  onOpenAdmin: () => void;
  onOpenFuel?: () => void;
  onOpenPlaceCom?: () => void;
  onOpenAndroidApp?: () => void;
  nmimsUser?: NmimsVerifiedUser | null;
  onSignOutNmimsUser?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectFirstYear,
  onSelectSecondYear,
  onOpenAdmin,
  onOpenFuel,
  onOpenPlaceCom,
  onOpenAndroidApp,
  nmimsUser,
  onSignOutNmimsUser
}) => {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col justify-between selection:bg-neutral-200 dark:selection:bg-neutral-800 transition-colors">
      {/* Top minimal header */}
      <header className="w-full border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/85 dark:bg-neutral-900/85 backdrop-blur-md sticky top-0 z-20 pt-safe">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <NmimsLogo className="w-8 h-8 sm:w-9 sm:h-9" />
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-neutral-950 dark:text-neutral-50 font-display">
                AcadeMIX
              </span>
              <span className="hidden xs:inline text-xs text-neutral-500 dark:text-neutral-400 font-medium truncate">
                · NMIMS Hyderabad
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenAndroidApp && (
              <PWAInstallButton onOpenModal={onOpenAndroidApp} compact />
            )}
            {nmimsUser ? (
              <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl px-2.5 py-1 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span className="font-semibold text-emerald-900 dark:text-emerald-200 truncate max-w-[125px] sm:max-w-[220px]">
                  {nmimsUser.email}
                </span>
                {onSignOutNmimsUser && (
                  <button
                    onClick={onSignOutNmimsUser}
                    title="Sign Out of NMIMS Account"
                    className="text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-0.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="hidden sm:inline">@nmims.in / @nmims.edu</span>
                <span className="sm:hidden">@nmims.in</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main hero and batch selection */}
      <main className="flex-1 flex flex-col justify-center items-center px-3.5 sm:px-6 lg:px-8 py-6 sm:py-12 md:py-20 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 350 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div className="flex justify-center mb-3 sm:mb-4">
            <NmimsLogo className="w-16 h-16 sm:w-24 sm:h-24 p-1.5 sm:p-2 rounded-2xl shadow-sm" />
          </div>

          <div className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400 mb-2 sm:mb-3">
            SVKM's NMIMS · School of Business Management · MBA
          </div>

          <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight text-neutral-950 dark:text-white text-center font-display">
            AcadeMIX
          </h1>

          <p className="mt-2.5 sm:mt-4 text-sm sm:text-lg text-neutral-600 dark:text-neutral-400 text-center font-normal leading-relaxed max-w-md sm:max-w-xl mx-auto">
            Your college. Your schedule. Your academic life. One place.
          </p>

          {nmimsUser && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="truncate">
                Signed in as <strong>{nmimsUser.name || nmimsUser.email}</strong> (
                {nmimsUser.role === 'faculty' ? 'Faculty' : 'Student'})
              </span>
            </div>
          )}
        </motion.div>

        {/* Two choice cards: First Year & Second Year */}
        <div className="mt-7 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full max-w-4xl">
          {/* First Year Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, delay: 0.08 }}
            whileHover={{ y: -2 }}
            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-5 sm:p-8 flex flex-col justify-between transition-colors shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between mb-3.5 sm:mb-5">
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100">
                  <Compass className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                  Batch 2026–28 · Div A–E
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-1.5 sm:mb-2 font-display">
                First Year Dashboard
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Division-filtered class schedules, 20-minute push reminders, attendance tracker, dining menus, and SIP placements.
              </p>
            </div>

            <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-neutral-100 dark:border-neutral-800">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onSelectFirstYear}
                className="w-full min-h-[46px] flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Enter First Year</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
            </div>
          </motion.div>

          {/* Second Year Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, delay: 0.12 }}
            whileHover={{ y: -2 }}
            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-5 sm:p-8 flex flex-col justify-between transition-colors shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between mb-3.5 sm:mb-5">
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                  Batch 2025–27 · Seniors
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-1.5 sm:mb-2 font-display">
                Second Year Dashboard
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Elective specializations, SIP deliverables, Placement Committee portal access, and graduation requirements.
              </p>
            </div>

            <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-neutral-100 dark:border-neutral-800">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onSelectSecondYear}
                className="w-full min-h-[46px] flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white text-sm font-semibold transition-colors cursor-pointer border border-neutral-200 dark:border-neutral-700"
              >
                <span>Enter Second Year</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Feature pillars */}
        <div className="mt-8 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full max-w-4xl pt-6 sm:pt-8 border-t border-neutral-200/80 dark:border-neutral-800/80 text-center sm:text-left">
          <div>
            <div className="text-xs sm:text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-0.5 sm:mb-1 font-display">
              Time-Aware Hub
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Updates automatically across morning classes, noon lunch, evening snacks, and night prep.
            </p>
          </div>
          <div>
            <div className="text-xs sm:text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-0.5 sm:mb-1 font-display">
              Strictly Division-Filtered
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Division A through E schedules are kept distinct with zero cross-division clutter.
            </p>
          </div>
          <div>
            <div className="text-xs sm:text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-0.5 sm:mb-1 font-display">
              Offline Friendly &amp; Private
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Anonymous device identification, local persistence, and zero invasive tracking.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-5 sm:py-6 pb-safe border-t border-neutral-200/60 dark:border-neutral-800/60 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center gap-2">
              <NmimsLogo className="w-6 h-6 sm:w-7 sm:h-7" />
              <a
                href="https://www.linkedin.com/in/agarwaltanmay7"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-neutral-900 dark:text-neutral-100 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-2 transition-colors cursor-pointer"
                title="Connect with Tanmay Agarwal on LinkedIn"
              >
                Made by Tanmay Agarwal (Div E) ↗
              </a>
            </div>
            <span className="hidden sm:inline">·</span>
            <span className="text-[11px] sm:text-xs">NMIMS SBM Hyderabad · AcadeMIX</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {onOpenAndroidApp && (
              <button
                onClick={onOpenAndroidApp}
                className="text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold py-1"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Android App / APK</span>
              </button>
            )}

            {onOpenPlaceCom && (
              <button
                onClick={onOpenPlaceCom}
                className="text-neutral-500 hover:text-blue-600 dark:text-neutral-400 dark:hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium py-1"
              >
                <Briefcase className="w-3.5 h-3.5 text-blue-500" />
                <span>PlaceCom Portal</span>
              </button>
            )}

            <button
              onClick={onOpenAdmin}
              className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium py-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
              <span>Admin Console</span>
            </button>

            {onOpenFuel && (
              <button
                onClick={onOpenFuel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Support AcademiX</span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
