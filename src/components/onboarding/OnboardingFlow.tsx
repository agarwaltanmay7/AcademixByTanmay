import React, { useState, useMemo } from 'react';
import { Check, ArrowRight, ArrowLeft, Users, Sparkles, Search } from 'lucide-react';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { StudentGroup } from '../../types';
import { NmimsLogo } from '../common/NmimsLogo';

interface OnboardingFlowProps {
  groups: StudentGroup[];
  onComplete: (division: Division, group: string, studentName: string) => void;
  onBackToLanding?: () => void;
  initialStudentName?: string;
  nmimsEmail?: string;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  groups,
  onComplete,
  onBackToLanding,
  initialStudentName,
  nmimsEmail
}) => {
  const [step, setStep] = useState<'division' | 'group' | 'profile'>('division');
  const [selectedDivision, setSelectedDivision] = useState<Division>('E');
  const [selectedGroup, setSelectedGroup] = useState<string>('Group 3');
  const [selectedStudentName, setSelectedStudentName] = useState<string>(
    initialStudentName || 'Tanmay Agarwal'
  );
  const [quickSearchQuery, setQuickSearchQuery] = useState<string>('');

  // Flatten all students across Divisions A-E for instant 1-tap profile claim
  const allRosterEntries = useMemo(() => {
    const entries: Array<{ name: string; division: Division; groupName: string }> = [];
    groups.forEach((grp) => {
      (grp.members || []).forEach((member) => {
        entries.push({
          name: member,
          division: grp.division,
          groupName: grp.groupName
        });
      });
    });
    return entries;
  }, [groups]);

  // Auto-detect matching student from verified NMIMS email or initialStudentName
  const autoMatchedProfile = useMemo(() => {
    const candidate = (initialStudentName || '').trim().toLowerCase();
    if (!candidate || candidate.length < 3) return null;
    return (
      allRosterEntries.find((e) => e.name.toLowerCase() === candidate) ||
      allRosterEntries.find((e) => e.name.toLowerCase().includes(candidate)) ||
      null
    );
  }, [allRosterEntries, initialStudentName]);

  const searchMatches = useMemo(() => {
    const q = quickSearchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return allRosterEntries
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          `div ${e.division.toLowerCase()}`.includes(q) ||
          e.groupName.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allRosterEntries, quickSearchQuery]);

  // Filter groups for selected division (all 10 groups from official PDF roster)
  const divisionGroups = groups.filter((g) => g.division === selectedDivision);
  const activeGroupObj =
    divisionGroups.find((g) => g.groupName === selectedGroup) || divisionGroups[0];

  const handleSelectDivision = (div: Division) => {
    setSelectedDivision(div);
    const divGrps = groups.filter((g) => g.division === div);
    if (divGrps.length > 0) {
      const defaultGrp =
        div === 'E'
          ? divGrps.find((g) => g.groupName === 'Group 3') || divGrps[0]
          : divGrps[0];
      setSelectedGroup(defaultGrp.groupName);
      if (defaultGrp.members && defaultGrp.members.length > 0) {
        setSelectedStudentName(defaultGrp.members[0]);
      }
    }
  };

  const handleDivisionConfirm = (div: Division) => {
    handleSelectDivision(div);
    setStep('group');
  };

  const handleGroupSelect = (grpName: string) => {
    setSelectedGroup(grpName);
    const grp = divisionGroups.find((g) => g.groupName === grpName);
    if (grp && grp.members && grp.members.length > 0) {
      setSelectedStudentName(grp.members[0]);
    }
  };

  const handleMemberQuickSelect = (name: string) => {
    setSelectedStudentName(name);
    setStep('profile');
  };

  const handleFinish = () => {
    onComplete(selectedDivision, selectedGroup, selectedStudentName);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col justify-center items-center px-3.5 sm:px-4 py-5 sm:py-12 pt-safe pb-safe selection:bg-neutral-200 dark:selection:bg-neutral-800">
      <div className="w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-10 shadow-xs">
        {/* Step indicator */}
        <div className="flex items-center justify-between gap-2 mb-5 sm:mb-8 pb-3.5 sm:pb-4 border-b border-neutral-100 dark:border-neutral-800 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <NmimsLogo className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="font-bold text-neutral-950 dark:text-white shrink-0">
              AcadeMIX
            </span>
            <span className="text-neutral-300 dark:text-neutral-700">·</span>
            <span className="text-neutral-500 dark:text-neutral-400 font-medium truncate">
              {step === 'division' && 'Step 1/3: Division'}
              {step === 'group' && 'Step 2/3: Team Group'}
              {step === 'profile' && 'Step 3/3: Identity'}
            </span>
          </div>

          {onBackToLanding && step === 'division' && (
            <button
              onClick={onBackToLanding}
              className="text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer font-medium shrink-0 py-1"
            >
              Home
            </button>
          )}
        </div>

        {/* STEP 1: DIVISION SELECTION */}
        {step === 'division' && (
          <div>
            {nmimsEmail && (
              <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] sm:text-xs font-semibold max-w-full">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Verified: {nmimsEmail}</span>
              </div>
            )}
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
              First Year MBA · Batch 2026–2028
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-1.5 sm:mb-2">
              Select Your Division
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mb-4 sm:mb-5 leading-relaxed">
              Timetable schedules, classroom allocations, and official project groups are mapped for each division.
            </p>

            {/* 1-TAP AUTO-DETECTED PROFILE CLAIM OR INSTANT ROSTER SEARCH */}
            {autoMatchedProfile && (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
                    Official Roster Match Found
                  </div>
                  <div className="text-sm font-bold text-neutral-950 dark:text-white truncate">
                    {autoMatchedProfile.name} · Division {autoMatchedProfile.division} ({autoMatchedProfile.groupName})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onComplete(
                      autoMatchedProfile.division,
                      autoMatchedProfile.groupName,
                      autoMatchedProfile.name
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>1-Tap Claim Profile</span>
                </button>
              </div>
            )}

            <div className="mb-5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickSearchQuery}
                  onChange={(e) => setQuickSearchQuery(e.target.value)}
                  placeholder="Or type your name to auto-find your Division & Group..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700/80 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
                />
              </div>

              {searchMatches.length > 0 && (
                <div className="mt-2 p-1.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700 space-y-1 max-h-48 overflow-y-auto">
                  {searchMatches.map((match, idx) => (
                    <button
                      key={`${match.division}-${match.groupName}-${match.name}-${idx}`}
                      type="button"
                      onClick={() =>
                        onComplete(match.division, match.groupName, match.name)
                      }
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-white dark:hover:bg-neutral-900 transition-colors cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-neutral-950 dark:text-white">
                          {match.name}
                        </span>
                        <span className="ml-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                          Div {match.division} · {match.groupName}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                        Claim →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 5-column thumb-friendly grid on both mobile and desktop */}
            <div className="grid grid-cols-5 gap-2 sm:gap-2.5 mb-6 sm:mb-8">
              {APP_CONFIG.DIVISIONS.map((div) => {
                const isSelected = selectedDivision === div;
                const divCount = groups.filter((g) => g.division === div).length;
                return (
                  <button
                    key={div}
                    onClick={() => handleSelectDivision(div)}
                    className={`py-3.5 sm:p-4 px-1 rounded-2xl flex flex-col items-center justify-center border transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs scale-102'
                        : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700/60 hover:border-neutral-400'
                    }`}
                  >
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wider opacity-70">
                      Div
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold my-0.5 sm:my-1">
                      {div}
                    </span>
                    <span className="text-[9px] sm:text-[10px] opacity-75 font-normal">
                      {divCount || 10} Teams
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 text-center sm:text-left">
                Selected:{' '}
                <strong className="text-neutral-950 dark:text-white">
                  Division {selectedDivision}
                </strong>
              </span>

              <button
                onClick={() => handleDivisionConfirm(selectedDivision)}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs active:scale-98"
              >
                <span>Continue to Groups</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: GROUP SELECTION */}
        {step === 'group' && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Division {selectedDivision} · Official SBM Roster
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-1.5 sm:mb-2">
              Select Your Team Group
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mb-4 sm:mb-6 leading-relaxed">
              Division {selectedDivision} has 10 official academic teams (5 to 6 students each). Choose your group number below.
            </p>

            {/* List of 10 groups in 2 neat rows of 5 */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-5 sm:mb-6">
              {divisionGroups.map((grp) => {
                const isSelected = selectedGroup === grp.groupName;
                return (
                  <button
                    key={grp.id}
                    onClick={() => handleGroupSelect(grp.groupName)}
                    className={`py-2.5 sm:py-3 px-2.5 rounded-xl text-center text-xs font-semibold border transition-all cursor-pointer active:scale-97 ${
                      isSelected
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs'
                        : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700/60 hover:border-neutral-400'
                    }`}
                  >
                    <span>{grp.groupName}</span>
                    <div className="text-[10px] font-normal opacity-70 mt-0.5">
                      {grp.members.length} members
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Group Members Preview from PDF */}
            {activeGroupObj && (
              <div className="bg-neutral-50 dark:bg-neutral-800/40 rounded-2xl p-3.5 sm:p-5 mb-5 sm:mb-6 border border-neutral-200/80 dark:border-neutral-800">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-950 dark:text-neutral-50 mb-2.5 sm:mb-3">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-neutral-500" />
                    <span>Official Team ({activeGroupObj.groupName}):</span>
                  </div>
                  <span className="text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
                    {activeGroupObj.members.length} Students
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {activeGroupObj.members.map((member, idx) => {
                    const isSelected = selectedStudentName === member;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleMemberQuickSelect(member)}
                        className={`flex items-center justify-between py-2.5 px-3 rounded-xl border text-left transition-colors cursor-pointer min-h-[42px] ${
                          isSelected
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent font-semibold shadow-xs'
                            : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:border-neutral-400'
                        }`}
                        title="Tap to select as yourself"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-neutral-600 dark:text-neutral-300 shrink-0">
                            {idx + 1}
                          </span>
                          <span className="truncate">{member}</span>
                        </div>
                        {isSelected ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/20 text-white dark:bg-neutral-950/20 dark:text-neutral-950 shrink-0">
                            You
                          </span>
                        ) : (
                          <span className="text-[10px] text-neutral-400 shrink-0">
                            Select
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2.5 text-center">
                  Tap your name above to jump straight in, or tap <strong>Continue</strong> below.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                onClick={() => setStep('division')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Division</span>
              </button>

              <button
                onClick={() => setStep('profile')}
                className="min-h-[44px] inline-flex items-center gap-2 py-2.5 px-5 sm:px-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <span>Select Your Name</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: STUDENT IDENTITY */}
        {step === 'profile' && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
              Division {selectedDivision} · {selectedGroup}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-1.5 sm:mb-2">
              Confirm Your Name
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mb-5 sm:mb-6 leading-relaxed">
              Select your name from the {selectedGroup} roster below so AcadeMIX can personalize your greeting, schedule, and team view.
            </p>

            <div className="space-y-2 mb-6">
              {activeGroupObj?.members.map((name, idx) => {
                const isSelected = selectedStudentName === name;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedStudentName(name)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition-all cursor-pointer min-h-[48px] ${
                      isSelected
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs font-semibold'
                        : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700/60 hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          isSelected
                            ? 'bg-white/20 text-white dark:bg-neutral-900/20 dark:text-neutral-950'
                            : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className="truncate">{name}</span>
                    </div>

                    {isSelected && (
                      <span className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md bg-white/20 text-white dark:bg-neutral-950/20 dark:text-neutral-950 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>You</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                onClick={() => setStep('group')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Groups</span>
              </button>

              <button
                onClick={handleFinish}
                className="min-h-[46px] inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <span>Enter Dashboard</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Footer Credit */}
        <div className="mt-6 sm:mt-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
          <a
            href="https://www.linkedin.com/in/agarwaltanmay7"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-neutral-700 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-2 transition-colors cursor-pointer"
            title="Connect with Tanmay Agarwal on LinkedIn"
          >
            Made by Tanmay Agarwal (Div E) ↗
          </a>{' '}
          · NMIMS Hyderabad
        </div>
      </div>
    </div>
  );
};
