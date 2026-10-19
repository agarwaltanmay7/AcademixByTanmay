import React, { useState } from 'react';
import { Check, ArrowRight, ArrowLeft, Users, Sparkles, UserCheck, ShieldCheck } from 'lucide-react';
import { APP_CONFIG, Division } from '../../config/appConfig';
import { StudentGroup } from '../../types';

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

  // Filter groups for selected division (all 10 groups from official PDF roster)
  const divisionGroups = groups.filter((g) => g.division === selectedDivision);
  const activeGroupObj = divisionGroups.find((g) => g.groupName === selectedGroup) || divisionGroups[0];

  const handleSelectDivision = (div: Division) => {
    setSelectedDivision(div);
    const divGrps = groups.filter((g) => g.division === div);
    if (divGrps.length > 0) {
      // If Division E, default to Group 3 (Tanmay Agarwal)
      const defaultGrp = div === 'E' 
        ? (divGrps.find((g) => g.groupName === 'Group 3') || divGrps[0])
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
    // Proceed to profile step or finish
    setStep('profile');
  };

  const handleFinish = () => {
    onComplete(selectedDivision, selectedGroup, selectedStudentName);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col justify-center items-center px-4 py-8 sm:py-12 selection:bg-neutral-200 dark:selection:bg-neutral-800">
      <div className="w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-6 sm:p-10 shadow-xs">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-100 dark:border-neutral-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-950 dark:text-white">AcadeMIX Setup</span>
            <span className="text-neutral-300 dark:text-neutral-700">·</span>
            <span className="text-neutral-500 dark:text-neutral-400 font-medium">
              {step === 'division' && 'Step 1 of 3: Division'}
              {step === 'group' && 'Step 2 of 3: Academic Team Group'}
              {step === 'profile' && 'Step 3 of 3: Student Identity'}
            </span>
          </div>

          {onBackToLanding && step === 'division' && (
            <button
              onClick={onBackToLanding}
              className="text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer font-medium"
            >
              Exit to Home
            </button>
          )}
        </div>

        {/* STEP 1: DIVISION SELECTION */}
        {step === 'division' && (
          <div>
            {nmimsEmail && (
              <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
                <Check className="w-3.5 h-3.5" />
                <span>Verified NMIMS Account: {nmimsEmail}</span>
              </div>
            )}
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
              First Year MBA · Batch 2026–2028
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2">
              Select Your Division
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
              Timetable schedules, classroom allocations, and official project groups are mapped for each division.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 mb-8">
              {APP_CONFIG.DIVISIONS.map((div) => {
                const isSelected = selectedDivision === div;
                const divCount = groups.filter((g) => g.division === div).length;
                return (
                  <button
                    key={div}
                    onClick={() => handleSelectDivision(div)}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs scale-102'
                        : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700/60 hover:border-neutral-400'
                    }`}
                  >
                    <span className="text-[11px] uppercase tracking-wider opacity-70">Division</span>
                    <span className="text-3xl font-extrabold my-1">{div}</span>
                    <span className="text-[10px] opacity-75 font-normal">{divCount || 10} Teams</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Selected: <strong className="text-neutral-950 dark:text-white">Division {selectedDivision}</strong>
              </span>

              <button
                onClick={() => handleDivisionConfirm(selectedDivision)}
                className="inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs"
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
            <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2">
              Select Your Team Group
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
              Division {selectedDivision} has 10 official academic teams (5 to 6 students each). Choose your group number below.
            </p>

            {/* List of 10 groups in 2 neat rows of 5 */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
              {divisionGroups.map((grp) => {
                const isSelected = selectedGroup === grp.groupName;
                return (
                  <button
                    key={grp.id}
                    onClick={() => handleGroupSelect(grp.groupName)}
                    className={`py-3 px-3 rounded-xl text-center text-xs font-semibold border transition-all cursor-pointer ${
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
              <div className="bg-neutral-50 dark:bg-neutral-800/40 rounded-2xl p-4 sm:p-5 mb-6 border border-neutral-200/80 dark:border-neutral-800">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-950 dark:text-neutral-50 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-neutral-500" />
                    <span>Official Team Members ({activeGroupObj.groupName}):</span>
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
                        className={`flex items-center justify-between py-2 px-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent font-semibold shadow-xs'
                            : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:border-neutral-400'
                        }`}
                        title="Click to select as yourself"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-neutral-600 dark:text-neutral-300 shrink-0">
                            {idx + 1}
                          </span>
                          <span className="truncate">{member}</span>
                        </div>
                        {isSelected ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/20 text-white dark:bg-neutral-950/20 dark:text-neutral-950">
                            You
                          </span>
                        ) : (
                          <span className="text-[10px] text-neutral-400 group-hover:text-neutral-600">
                            Select
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-3 text-center">
                  💡 Click your name above to select yourself directly, or click <strong>Continue</strong> below.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                onClick={() => setStep('division')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Change Division</span>
              </button>

              <button
                onClick={() => setStep('profile')}
                className="inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs"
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
            <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white mb-2">
              Confirm Your Name
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
              Select your name from the {selectedGroup} roster below so AcadeMIX can personalize your greeting, schedule, and team view.
            </p>

            <div className="space-y-2 mb-6">
              {activeGroupObj?.members.map((name, idx) => {
                const isSelected = selectedStudentName === name;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedStudentName(name)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-transparent shadow-xs font-semibold'
                        : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700/60 hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                          isSelected
                            ? 'bg-white/20 text-white dark:bg-neutral-900/20 dark:text-neutral-950'
                            : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span>{name}</span>
                    </div>

                    {isSelected && (
                      <span className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md bg-white/20 text-white dark:bg-neutral-950/20 dark:text-neutral-950">
                        <Check className="w-3.5 h-3.5" />
                        <span>You</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                onClick={() => setStep('group')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Groups</span>
              </button>

              <button
                onClick={handleFinish}
                className="inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <span>Enter Dashboard</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Footer Credit */}
        <div className="mt-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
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
