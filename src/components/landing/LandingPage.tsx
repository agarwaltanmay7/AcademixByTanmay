import React, { useMemo } from 'react';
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
  Siren,
  Phone,
  Award,
  Sparkles,
  Calendar,
  MapPin,
  ExternalLink
} from 'lucide-react';
import {
  NmimsVerifiedUser,
  Examination,
  ClubActivity
} from '../../types';

interface LandingPageProps {
  onSelectFirstYear: () => void;
  onSelectSecondYear?: () => void;
  onOpenAdmin: () => void;
  onOpenFuel?: () => void;
  onOpenPlaceCom?: () => void;
  onOpenSos?: () => void;
  nmimsUser?: NmimsVerifiedUser | null;
  onSignOutNmimsUser?: () => void;
  examinations?: Examination[];
  activities?: ClubActivity[];
  currentDateString?: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectFirstYear,
  onSelectSecondYear,
  onOpenAdmin,
  onOpenFuel,
  onOpenPlaceCom,
  onOpenSos,
  nmimsUser,
  onSignOutNmimsUser,
  examinations = [],
  activities = [],
  currentDateString = ''
}) => {
  const todayStr = currentDateString || new Date().toISOString().slice(0, 10);

  // Upcoming or recent exams sorted chronologically
  const displayExams = useMemo(() => {
    const upcoming = examinations
      .filter((e) => e.date >= todayStr)
      .sort((a, b) => a.date.localeCompare(b.date));
    if (upcoming.length > 0) return upcoming.slice(0, 4);
    return [...examinations]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4);
  }, [examinations, todayStr]);

  // Upcoming & featured club/committee events
  const displayActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => {
        const isPastA = a.date < todayStr ? 1 : 0;
        const isPastB = b.date < todayStr ? 1 : 0;
        if (isPastA !== isPastB) return isPastA - isPastB;
        if (a.isImportant && !b.isImportant) return -1;
        if (!a.isImportant && b.isImportant) return 1;
        return a.date.localeCompare(b.date);
      })
      .slice(0, 4);
  }, [activities, todayStr]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col justify-between selection:bg-neutral-200 dark:selection:bg-neutral-800 transition-colors">
      {/* Top header with prominent SOS Emergency trigger */}
      <header className="w-full border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold tracking-tight text-neutral-950 dark:text-neutral-50 font-display">
              AcadeMIX
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
              · NMIMS Hyderabad
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Prominent SOS Emergency Quick-Call Button */}
            {onOpenSos && (
              <button
                type="button"
                onClick={onOpenSos}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                title="24x7 Campus SOS & Emergency Direct Dial"
              >
                <Siren className="w-3.5 h-3.5 animate-pulse" />
                <span>SOS Emergency</span>
              </button>
            )}

            {nmimsUser ? (
              <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl px-2.5 py-1 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-emerald-900 dark:text-emerald-200 truncate max-w-[130px] sm:max-w-[190px]">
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
              <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>@nmims.in / @nmims.edu</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main hero, batch selection, SOS strip, and live Exams & Club Events */}
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 lg:px-8 py-10 md:py-14 max-w-6xl mx-auto w-full space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 350 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div className="text-xs font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400 mb-2">
            SVKM's NMIMS · School of Business Management · MBA
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-neutral-950 dark:text-white text-center font-display">
            AcadeMIX
          </h1>

          <p className="mt-3 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 text-center font-normal leading-relaxed">
            Your college. Your schedule. Your academic life. One place.
          </p>

          {nmimsUser && (
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>
                Signed in as <strong>{nmimsUser.name || nmimsUser.email}</strong> (
                {nmimsUser.role === 'faculty' ? 'Faculty' : 'Student'})
              </span>
            </div>
          )}
        </motion.div>

        {/* Two choice cards: First Year & Second Year */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-4xl">
          {/* First Year Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, delay: 0.1 }}
            whileHover={{ y: -2 }}
            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-colors shadow-xs"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100 mb-5">
                <Compass className="w-5 h-5" />
              </div>
              <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-1">
                MBA Batch 2026–2028 · Divisions A–E
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2 font-display">
                First Year Dashboard
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Division-filtered class schedules, 20-minute push reminders, attendance tracker, dining menus, and SIP placements.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-neutral-100 dark:border-neutral-800">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onSelectFirstYear}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Enter First Year</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
            </div>
          </motion.div>

          {/* Second Year Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, delay: 0.15 }}
            whileHover={{ y: -2 }}
            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-colors shadow-xs"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100 mb-5">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-1">
                MBA Batch 2025–2027 · Senior Cohort
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2 font-display">
                Second Year Dashboard
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Elective specializations, SIP deliverables, Placement Committee portal access, and graduation requirements.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-neutral-100 dark:border-neutral-800">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onSelectSecondYear}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white text-sm font-semibold transition-colors cursor-pointer border border-neutral-200 dark:border-neutral-700"
              >
                <span>Enter Second Year</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* 24x7 CAMPUS SOS & EMERGENCY DIRECT-CALL BAR */}
        <section className="w-full bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-rose-200/60 dark:border-rose-900/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                <Siren className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-rose-950 dark:text-rose-100 font-display">
                  24x7 Campus SOS &amp; Emergency Direct Dial
                </h3>
                <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
                  Tap any number below to place an immediate call from your phone
                </p>
              </div>
            </div>

            {onOpenSos && (
              <button
                type="button"
                onClick={onOpenSos}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer transition-colors self-start sm:self-auto shrink-0"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>All Emergency &amp; Warden Numbers</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <a
              href="tel:8790656478"
              className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-2 transition-colors"
            >
              <div className="min-w-0">
                <div className="font-bold text-neutral-900 dark:text-white truncate">
                  Campus Ambulance
                </div>
                <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                  87906 56478
                </div>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            <a
              href="tel:9963756049"
              className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-2 transition-colors"
            >
              <div className="min-w-0">
                <div className="font-bold text-neutral-900 dark:text-white truncate">
                  Health Center (Nurse)
                </div>
                <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                  99637 56049
                </div>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            <a
              href="tel:7347546314"
              className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-2 transition-colors"
            >
              <div className="min-w-0">
                <div className="font-bold text-neutral-900 dark:text-white truncate">
                  Security Gate 1 Control
                </div>
                <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                  73475 46314
                </div>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            <a
              href="tel:7980692214"
              className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-400 flex items-center justify-between gap-2 transition-colors"
            >
              <div className="min-w-0">
                <div className="font-bold text-neutral-900 dark:text-white truncate">
                  Admin Officer (Mr. Mitra)
                </div>
                <div className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                  79806 92214
                </div>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>
          </div>
        </section>

        {/* LIVE CAMPUS PULSE: UPCOMING EXAMS & CLUBS / COMMITTEES EVENTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full pt-2">
          {/* Column 1: Upcoming Examinations */}
          <section className="space-y-3.5">
            <div className="flex items-baseline justify-between border-b border-neutral-200/80 dark:border-neutral-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <h3 className="text-base font-bold text-neutral-950 dark:text-white font-display">
                  Upcoming Examinations
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                {examinations.length} scheduled
              </span>
            </div>

            {displayExams.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500 text-center">
                No upcoming examinations currently posted.
              </div>
            ) : (
              <div className="space-y-2.5">
                {displayExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
                          {exam.date} · {exam.startTime} – {exam.endTime}
                        </div>
                        <h4 className="text-sm font-bold text-neutral-950 dark:text-white font-display mt-0.5">
                          {exam.subject}
                        </h4>
                      </div>
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400 shrink-0">
                        {exam.examName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 pt-1 border-t border-neutral-100 dark:border-neutral-800/80">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{exam.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Column 2: Clubs & Committees Events */}
          <section className="space-y-3.5">
            <div className="flex items-baseline justify-between border-b border-neutral-200/80 dark:border-neutral-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-base font-bold text-neutral-950 dark:text-white font-display">
                  Clubs &amp; Committees Events
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                {activities.length} events
              </span>
            </div>

            {displayActivities.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500 text-center">
                No committee events currently scheduled.
              </div>
            ) : (
              <div className="space-y-2.5">
                {displayActivities.map((act) => (
                  <div
                    key={act.id}
                    className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                      <span className="font-sans font-bold text-amber-600 dark:text-amber-400">
                        {act.clubName}
                      </span>
                      <span>
                        {act.date} · {act.time}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-neutral-950 dark:text-white font-display">
                      {act.title}
                    </h4>

                    <div className="flex items-center justify-between gap-2 pt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{act.location}</span>
                      </span>

                      {act.registrationLink && (
                        <a
                          href={act.registrationLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-neutral-900 dark:text-neutral-100 hover:underline shrink-0"
                        >
                          <span>Register</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Feature pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full pt-8 border-t border-neutral-200/80 dark:border-neutral-800/80 text-center sm:text-left">
          <div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-1 font-display">
              Time-Aware Hub
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Updates automatically across morning classes, noon lunch, evening snacks, and night prep.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-1 font-display">
              Strictly Division-Filtered
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Division A through E schedules are kept distinct with zero cross-division clutter.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-neutral-50 mb-1 font-display">
              Offline Friendly &amp; Private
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

          <div className="flex flex-wrap items-center justify-center gap-3">
            {onOpenSos && (
              <button
                onClick={onOpenSos}
                className="text-rose-600 dark:text-rose-400 hover:underline transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
              >
                <Siren className="w-3.5 h-3.5" />
                <span>SOS Emergency</span>
              </button>
            )}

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
