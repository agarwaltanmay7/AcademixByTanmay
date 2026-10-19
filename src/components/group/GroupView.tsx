import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, Copy, Check, Users, DoorOpen } from 'lucide-react';
import { Division } from '../../config/appConfig';
import { StudentGroup, ClassSession } from '../../types';
import { CampusSpaceFinder } from '../timetable/CampusSpaceFinder';

interface GroupViewProps {
  division: Division;
  userGroupName: string;
  studentName?: string;
  groups: StudentGroup[];
  timetable: ClassSession[];
  currentDay: string;
  currentTimeString: string;
  onChangeGroupClick: () => void;
}

export const GroupView: React.FC<GroupViewProps> = ({
  division,
  userGroupName,
  studentName,
  groups,
  timetable,
  currentDay,
  currentTimeString,
  onChangeGroupClick
}) => {
  const [copied, setCopied] = useState(false);
  const divisionGroups = groups.filter((g) => g.division === division);
  const myGroup = divisionGroups.find((g) => g.groupName === userGroupName) || divisionGroups[0];

  const handleCopyRoster = () => {
    if (!myGroup) return;
    const text =
      `${myGroup.groupName} (Division ${division}):\n` +
      myGroup.members.map((m, i) => `${i + 1}. ${m}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* 1. YOUR GROUP PROMINENT HERO CARD */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1">
              <span>Division {division}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-600 dark:text-emerald-400">Official Assignment Team</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
              YOUR GROUP · {myGroup?.groupName || userGroupName}
            </h2>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCopyRoster}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer min-h-[36px]"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-neutral-500" />
              )}
              <span>{copied ? 'Copied!' : 'Copy Roster'}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onChangeGroupClick}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer min-h-[36px]"
            >
              <Settings className="w-3.5 h-3.5 text-neutral-500" />
              <span>Change</span>
            </motion.button>
          </div>
        </div>

        {myGroup?.assignedProject && (
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/60 mb-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-1">
              Assigned Trimester Case Project
            </span>
            <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {myGroup.assignedProject}
            </p>
          </div>
        )}

        {/* Member Roster */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
            Team Members ({myGroup?.members.length || 0})
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {myGroup?.members.map((member, idx) => {
              const isCurrentUser =
                studentName && member.toLowerCase().trim() === studentName.toLowerCase().trim();
              const isLeader =
                myGroup.leader && member.toLowerCase().trim() === myGroup.leader.toLowerCase().trim();

              const memberInitials = member
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -1 }}
                  className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                    isCurrentUser
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-neutral-900 dark:border-white shadow-xs'
                      : 'bg-neutral-50 dark:bg-neutral-800/50 border-neutral-200/80 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        isCurrentUser
                          ? 'bg-white/20 text-white dark:bg-neutral-900/20 dark:text-neutral-900'
                          : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {memberInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate leading-tight">{member}</div>
                      {isLeader && (
                        <div
                          className={`text-[10px] font-medium mt-0.5 ${
                            isCurrentUser
                              ? 'text-neutral-300 dark:text-neutral-700'
                              : 'text-neutral-500 dark:text-neutral-400'
                          }`}
                        >
                          Team Leader
                        </div>
                      )}
                    </div>
                  </div>

                  {isCurrentUser && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/25 text-white dark:bg-neutral-950/20 dark:text-neutral-950 shrink-0">
                      You
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. CROSS-DIVISION FREE-SLOT MATCHER & EMPTY CLASSROOM FINDER */}
      <CampusSpaceFinder
        timetable={timetable}
        userDivision={division}
        currentDay={currentDay}
        currentTimeString={currentTimeString}
        initialMode="matcher"
      />

      {/* 3. ALL GROUPS IN DIVISION PREVIEW */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xs">
        <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-1">
          All Division {division} Teams
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
          Official assignment and case study groups in your division
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {divisionGroups.map((grp) => {
            const isUserGrp = grp.groupName === userGroupName;
            return (
              <div
                key={grp.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isUserGrp
                    ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50/80 dark:bg-neutral-800/60 ring-1 ring-neutral-900 dark:ring-neutral-100'
                    : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                    {grp.groupName}
                  </span>
                  {isUserGrp && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                      Your Group
                    </span>
                  )}
                </div>

                <div className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {grp.members.join(' · ')}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
