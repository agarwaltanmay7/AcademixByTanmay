import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, GraduationCap, Compass, ShieldCheck, ExternalLink, AlertCircle, Coffee, Briefcase, CheckCircle2, LogOut } from 'lucide-react';
import { NmimsVerifiedUser } from '../../types';

interface LandingPageProps {
  onSelectFirstYear: () => void;
  onSelectSecondYear?: () => void;
  onOpenAdmin: () => void;
  onOpenFuel?: () => void;
  onOpenPlaceCom?: () => void;
  nmimsUser?: NmimsVerifiedUser | null;
  onSignOutNmimsUser?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectFirstYear,
  onSelectSecondYear,
  onOpenAdmin,
  onOpenFuel,
  onOpenPlaceCom,
  nmimsUser,
  onSignOutNmimsUser
}) => {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col justify-between selection:bg-neutral-200 dark:selection:bg-neutral-800 transition-colors">
      {/* Top minimal header */}
      <header className="w-full border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/50 dark:bg-neutral-900/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
              AcadeMIX
            </span>
            <span className="text-xs text-neutral-400 dark:text-neutral-500 font-medium">
              · NMIMS Hyderabad
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {nmimsUser ? (
              <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl px-2.5 py-1 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-emerald-900 dark:text-emerald-200 truncate max-w-[140px] sm:max-w-[200px]">
                  {nmimsUser.email}
                </span>
                {onSignOutNmimsUser && (
                  <button
                    onClick={onSignOutNmimsUser}
                    title="Sign Out of NMIMS Account"
                    className="text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ml-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/60 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>@nmims.in / @nmims.edu Only</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main hero & selection */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-4xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 350 }}
          className="text-center"
        >
          {/* Institutional Access Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs font-semibold mb-4 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>NMIMS Institutional Access Gate</span>
            <span className="text-blue-400 dark:text-blue-500">·</span>
            <span className="font-mono text-[11px] font-bold">@nmims.in or @nmims.edu</span>
          </div>

          <div className="text-xs font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400 mb-2">
            School of Business Management · MBA
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-neutral-950 dark:text-white text-center font-sans">
            AcadeMIX
          </h1>

          <p className="mt-4 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 text-center max-w-lg font-normal leading-relaxed text-balance mx-auto">
            Your college. Your schedule. Your academic life. One place.
          </p>

          {nmimsUser && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Signed in as <strong>{nmimsUser.name || nmimsUser.email}</strong> ({nmimsUser.role === 'faculty' ? 'Faculty' : 'Student'})</span>
            </div>
          )}
        </motion.div>

        {/* Two choice cards: First Year & Second Year */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full mt-10 sm:mt-14">
          {/* First Year Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, delay: 0.15 }}
            whileHover={{ y: -2 }}
            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-colors shadow-xs hover:shadow-sm"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100 mb-6">
                <Compass className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1">
                Batch 2026–2028
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2">
                First Year
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Personalized dashboard for Divisions A to E. Dynamic class schedules, dining menus, assignments, and group collaboration.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onSelectFirstYear}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <span>Enter First Year</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
              <div className="mt-2 text-center text-[11px] text-neutral-400 dark:text-neutral-500 font-medium flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-500" />
                <span>Requires NMIMS ID (@nmims.in / @nmims.edu)</span>
              </div>
            </div>
          </motion.div>

          {/* Second Year Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, delay: 0.2 }}
            whileHover={{ y: -2 }}
            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-colors shadow-xs hover:shadow-sm"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100 mb-6">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1">
                Batch 2025–2027
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2">
                Second Year
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Elective specializations, SIP deliverables, Placement Committee portal access, and graduation requirements.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onSelectSecondYear}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white text-sm font-semibold transition-colors cursor-pointer border border-neutral-200 dark:border-neutral-700 shadow-xs"
              >
                <span>Enter Second Year</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
              <div className="mt-2 text-center text-[11px] text-neutral-400 dark:text-neutral-500 font-medium flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-500" />
                <span>Requires NMIMS ID (@nmims.in / @nmims.edu)</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Feature pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full mt-16 pt-12 border-t border-neutral-200/80 dark:border-neutral-800/80 text-center sm:text-left">
          <div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-1">
              Time-Aware Hub
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Updates automatically across morning classes, noon lunch, evening snacks, and night prep.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-1">
              Strictly Division-Filtered
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Division A through E schedules are kept distinct with zero cross-division clutter.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-1">
              Offline Friendly & Private
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Anonymous device identification, local persistence, and zero invasive tracking.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 border-t border-neutral-200/60 dark:border-neutral-800/60 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <a
              href="https://www.linkedin.com/in/agarwaltanmay7"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-neutral-900 dark:text-neutral-100 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-2 transition-colors cursor-pointer"
              title="Connect with Tanmay Agarwal on LinkedIn"
            >
              Made by Tanmay Agarwal (Div E) ↗
            </a>
            <span className="hidden sm:inline">·</span>
            <span>NMIMS School of Business Management, Hyderabad · AcadeMIX</span>
          </div>

          <div className="flex items-center gap-3">
            {onOpenPlaceCom && (
              <button
                onClick={onOpenPlaceCom}
                className="text-neutral-500 hover:text-blue-600 dark:text-neutral-400 dark:hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
              >
                <Briefcase className="w-3.5 h-3.5 text-blue-500" />
                <span>PlaceCom Portal</span>
              </button>
            )}

            <button
              onClick={onOpenAdmin}
              className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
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
