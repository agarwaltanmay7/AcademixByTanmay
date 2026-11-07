import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  Copy,
  Check,
  Users,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  ExternalLink,
  Link2,
  Trash2,
  UserCheck,
  Sparkles,
  FolderKanban,
  Edit3,
  Share2,
  AlertCircle,
  ArrowUpRight
} from 'lucide-react';
import { Division } from '../../config/appConfig';
import {
  StudentGroup,
  ClassSession,
  GroupDeliverable,
  GroupDeliverableStatus,
  GroupDeliverableType,
  TaskPriority,
  SharedGroupWorkspace
} from '../../types';
import { CampusSpaceFinder } from '../timetable/CampusSpaceFinder';
import { groupWorkService } from '../../services/groupWorkService';
import { buildGroupDeliverableCalendarEvent } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';
import { triggerHaptic } from '../../utils/haptics';

interface GroupViewProps {
  division: Division;
  userGroupName: string;
  studentName?: string;
  groups: StudentGroup[];
  timetable: ClassSession[];
  currentDay: string;
  currentTimeString: string;
  initialSection?: 'workspace' | 'matcher';
  onChangeGroupClick: () => void;
}

const DELIVERABLE_TYPES: GroupDeliverableType[] = [
  'Presentation Deck',
  'Report / Doc',
  'Spreadsheet / Model',
  'Research / Survey',
  'Case Analysis',
  'Final Submission'
];

const DELIVERABLE_STATUSES: GroupDeliverableStatus[] = [
  'Not Started',
  'In Progress',
  'Under Review',
  'Completed'
];

const SUBJECT_OPTIONS = [
  'Trimester Integrated Case Project',
  'Marketing Management I',
  'Financial Accounting & Analysis',
  'Business Statistics & Analytics',
  'Organizational Behavior',
  'Managerial Economics',
  'Corporate Communication',
  'Corporate Citizenship & Leadership'
];

function formatShortDate(dateStr: string): string {
  if (!dateStr) return 'TBD';
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return dateStr;
  }
}

function getDaysUntilDeadline(dateStr: string): { label: string; tone: 'urgent' | 'soon' | 'normal' | 'overdue' } {
  if (!dateStr) return { label: 'No date', tone: 'normal' };
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  if (dateStr === todayIso) {
    return { label: 'Due Today', tone: 'urgent' };
  }
  const target = new Date(`${dateStr}T23:59:00`);
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / 86400000);
  if (diffDays < 0) {
    return { label: `${Math.abs(diffDays)}d overdue`, tone: 'overdue' };
  }
  if (diffDays === 1) {
    return { label: 'Due Tomorrow', tone: 'urgent' };
  }
  if (diffDays <= 3) {
    return { label: `In ${diffDays} days`, tone: 'soon' };
  }
  return { label: `In ${diffDays} days`, tone: 'normal' };
}

export const GroupView: React.FC<GroupViewProps> = ({
  division,
  userGroupName,
  studentName,
  groups,
  timetable,
  currentDay,
  currentTimeString,
  initialSection = 'workspace',
  onChangeGroupClick
}) => {
  const [activeSection, setActiveSection] = useState<'workspace' | 'matcher'>(initialSection);
  const [copiedRoster, setCopiedRoster] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  const divisionGroups = useMemo(
    () => groups.filter((g) => g.division === division),
    [groups, division]
  );

  // Allow inspecting any group in the division directory (defaults to the student's own group)
  const [selectedDirectoryGroupName, setSelectedDirectoryGroupName] = useState<string>(userGroupName);

  useEffect(() => {
    setSelectedDirectoryGroupName(userGroupName);
  }, [userGroupName, division]);

  const activeGroup = useMemo(() => {
    return (
      divisionGroups.find((g) => g.groupName === selectedDirectoryGroupName) ||
      divisionGroups.find((g) => g.groupName === userGroupName) ||
      divisionGroups[0]
    );
  }, [divisionGroups, selectedDirectoryGroupName, userGroupName]);

  // Real-time workspace state from groupWorkService
  const [workspaceTick, setWorkspaceTick] = useState(0);
  useEffect(() => {
    const unsub = groupWorkService.subscribe(() => {
      setWorkspaceTick((t) => t + 1);
    });
    groupWorkService.forceSyncGroupWorkspaces().catch(() => {});
    return () => unsub();
  }, []);

  const workspace: SharedGroupWorkspace | null = useMemo(() => {
    if (!activeGroup) return null;
    return groupWorkService.getWorkspaceForGroup(activeGroup);
  }, [activeGroup, workspaceTick]);

  // Filters for Deliverables
  const [ownerFilter, setOwnerFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [showPeerRubric, setShowPeerRubric] = useState<boolean>(false);
  const [peerRatings, setPeerRatings] = useState<Record<string, number>>({});

  // Add Deliverable Modal/Drawer State
  const [isAddingDeliverable, setIsAddingDeliverable] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState(SUBJECT_OPTIONS[0]);
  const [newType, setNewType] = useState<GroupDeliverableType>('Presentation Deck');
  const [newOwner, setNewOwner] = useState<string>('');
  const [newReviewer, setNewReviewer] = useState<string>('');
  const [newDueDate, setNewDueDate] = useState<string>('');
  const [newDueTime, setNewDueTime] = useState<string>('23:59');
  const [newPriority, setNewPriority] = useState<TaskPriority>('High');
  const [newLink, setNewLink] = useState<string>('');
  const [newDescription, setNewDescription] = useState<string>('');

  // Edit Project Metadata & Master Deadline State
  const [isEditingProjectMeta, setIsEditingProjectMeta] = useState(false);
  const [editProjectTitle, setEditProjectTitle] = useState('');
  const [editProjectSubject, setEditProjectSubject] = useState('');
  const [editMasterDate, setEditMasterDate] = useState('');
  const [editMasterTime, setEditMasterTime] = useState('23:59');
  const [editSharedDriveLink, setEditSharedDriveLink] = useState('');

  // Inline Deliverable Link editor
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editingLinkValue, setEditingLinkValue] = useState<string>('');

  useEffect(() => {
    if (activeGroup && workspace) {
      const defaultOwner =
        activeGroup.members.find(
          (m) => studentName && m.toLowerCase().trim() === studentName.toLowerCase().trim()
        ) ||
        activeGroup.members[0] ||
        'All Members';
      setNewOwner(defaultOwner);
      setNewDueDate(workspace.masterDeadlineDate);
      setEditProjectTitle(workspace.projectTitle);
      setEditProjectSubject(workspace.projectSubject);
      setEditMasterDate(workspace.masterDeadlineDate);
      setEditMasterTime(workspace.masterDeadlineTime || '23:59');
      setEditSharedDriveLink(workspace.sharedDriveLink || '');
    }
  }, [activeGroup, workspace?.groupId]);

  const handleCopyRoster = () => {
    if (!activeGroup) return;
    const text =
      `${activeGroup.groupName} (Division ${division}):\n` +
      activeGroup.members.map((m, i) => `${i + 1}. ${m}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedRoster(true);
    setTimeout(() => setCopiedRoster(false), 2000);
  };

  const handleCopyWhatsAppUpdate = () => {
    if (!activeGroup || !workspace) return;
    triggerHaptic('success');
    const completedCount = workspace.deliverables.filter((d) => d.status === 'Completed').length;
    const totalCount = workspace.deliverables.length;
    const overallPct =
      totalCount > 0
        ? Math.round(
            workspace.deliverables.reduce((acc, d) => acc + (d.progressPercent || 0), 0) / totalCount
          )
        : 0;

    const statusIcon = (st: GroupDeliverableStatus) => {
      if (st === 'Completed') return '✅';
      if (st === 'Under Review') return '🔎';
      if (st === 'In Progress') return '⏳';
      return '⭕';
    };

    const lines = [
      `📌 *${activeGroup.groupName} (Div ${division}) — Shared Deliverable Tracker*`,
      `🎯 *Project:* ${workspace.projectTitle}`,
      `📅 *Master Deadline:* ${formatShortDate(workspace.masterDeadlineDate)} (${workspace.masterDeadlineTime || '23:59'})`,
      `📊 *Overall Progress:* ${overallPct}% (${completedCount}/${totalCount} Deliverables Completed)`,
      workspace.sharedDriveLink ? `🔗 *Team Drive:* ${workspace.sharedDriveLink}` : '',
      ``,
      `*Deliverables & Task Owners:*`,
      ...workspace.deliverables.map(
        (d, idx) =>
          `${idx + 1}. ${statusIcon(d.status)} *${d.title}* (${d.deliverableType})\n   👤 Owner: ${d.ownerName}${
            d.reviewerName ? ` · Reviewer: ${d.reviewerName}` : ''
          }\n   ⏰ Due: ${formatShortDate(d.dueDate)} by ${d.dueTime || '23:59'} · Status: *${d.status}* (${d.progressPercent}%)`
      )
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  };

  const handleSaveProjectMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspace) return;
    triggerHaptic('success');
    await groupWorkService.saveWorkspace(
      {
        ...workspace,
        projectTitle: editProjectTitle.trim() || workspace.projectTitle,
        projectSubject: editProjectSubject.trim() || workspace.projectSubject,
        masterDeadlineDate: editMasterDate || workspace.masterDeadlineDate,
        masterDeadlineTime: editMasterTime || '23:59',
        sharedDriveLink: editSharedDriveLink.trim()
      },
      studentName || 'Group Member'
    );
    setIsEditingProjectMeta(false);
  };

  const handleAddDeliverableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup || !newTitle.trim()) return;
    triggerHaptic('success');
    await groupWorkService.addDeliverable(
      activeGroup,
      {
        title: newTitle,
        subject: newSubject,
        deliverableType: newType,
        description: newDescription,
        ownerName: newOwner || activeGroup.members[0] || 'All Members',
        reviewerName: newReviewer,
        dueDate: newDueDate || workspace?.masterDeadlineDate || '2026-10-25',
        dueTime: newDueTime || '23:59',
        priority: newPriority,
        deliverableLink: newLink
      },
      studentName || newOwner
    );
    setNewTitle('');
    setNewDescription('');
    setNewLink('');
    setIsAddingDeliverable(false);
  };

  // Compute Deliverable Metrics
  const deliverables = workspace?.deliverables || [];
  const totalDeliverables = deliverables.length;
  const completedDeliverables = deliverables.filter((d) => d.status === 'Completed').length;
  const inReviewDeliverables = deliverables.filter((d) => d.status === 'Under Review').length;
  const inProgressDeliverables = deliverables.filter((d) => d.status === 'In Progress').length;
  const overallProgressPercent =
    totalDeliverables > 0
      ? Math.round(
          deliverables.reduce((sum, d) => sum + (d.progressPercent || 0), 0) / totalDeliverables
        )
      : 0;

  // Per-member workload stats
  const memberStats = useMemo(() => {
    const map: Record<string, { total: number; completed: number }> = {};
    if (!activeGroup) return map;
    for (const member of activeGroup.members) {
      map[member] = { total: 0, completed: 0 };
    }
    for (const del of deliverables) {
      if (del.ownerName === 'All Members') {
        for (const member of activeGroup.members) {
          if (map[member]) {
            map[member].total += 1;
            if (del.status === 'Completed') map[member].completed += 1;
          }
        }
      } else if (map[del.ownerName]) {
        map[del.ownerName].total += 1;
        if (del.status === 'Completed') map[del.ownerName].completed += 1;
      }
    }
    return map;
  }, [activeGroup, deliverables]);

  const filteredDeliverables = useMemo(() => {
    return deliverables.filter((d) => {
      if (ownerFilter === 'MINE') {
        const isMine =
          (studentName &&
            d.ownerName.toLowerCase().trim() === studentName.toLowerCase().trim()) ||
          d.ownerName === 'All Members';
        if (!isMine) return false;
      } else if (ownerFilter !== 'ALL') {
        if (d.ownerName !== ownerFilter && d.ownerName !== 'All Members') return false;
      }

      if (statusFilter === 'PENDING' && d.status === 'Completed') return false;
      if (statusFilter === 'COMPLETED' && d.status !== 'Completed') return false;
      return true;
    });
  }, [deliverables, ownerFilter, statusFilter, studentName]);

  const isViewingOwnGroup = activeGroup?.groupName === userGroupName;

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* TOP-LEVEL TEAM COLLABORATION SWITCHER (My Group Workspace | Cross-Div Slot Matcher) */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-rose-700 dark:text-rose-400 font-bold">
            Team Collaboration Hub
          </span>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-neutral-950 dark:text-white font-display">
            {activeSection === 'workspace'
              ? `Division ${division} · ${activeGroup?.groupName || userGroupName} Shared Workspace`
              : 'Cross-Division Free-Slot Matcher (Div A–E Committees & Case Teams)'}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200/60 dark:border-neutral-700/60 shrink-0">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setActiveSection('workspace');
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeSection === 'workspace'
                ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-2xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
            <span>My Group Workspace</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setActiveSection('matcher');
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeSection === 'matcher'
                ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-2xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Cross-Div Slot Matcher</span>
          </button>
        </div>
      </div>

      {activeSection === 'matcher' ? (
        <CampusSpaceFinder
          key="matcher"
          timetable={timetable}
          userDivision={division}
          currentDay={currentDay}
          currentTimeString={currentTimeString}
          initialMode="matcher"
          hideModeSwitcher
        />
      ) : (
        <>
          {/* 1. YOUR GROUP HERO CARD & SHARED PROJECT WORKSPACE HEADER */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1 flex-wrap">
              <span>Division {division}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {isViewingOwnGroup ? 'Your Official Assignment Team' : 'Inspecting Division Group Workspace'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60 normal-case font-bold">
                <Sparkles className="w-2.5 h-2.5" />
                <span>Live Shared Group Sync</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
              {isViewingOwnGroup ? `YOUR GROUP · ${activeGroup?.groupName}` : `${activeGroup?.groupName} · Shared Workspace`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {!isViewingOwnGroup && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedDirectoryGroupName(userGroupName);
                  setOwnerFilter('ALL');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer min-h-[36px]"
              >
                <span>← Back to My Group ({userGroupName})</span>
              </button>
            )}

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCopyRoster}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer min-h-[36px]"
            >
              {copiedRoster ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-neutral-500" />
              )}
              <span>{copiedRoster ? 'Copied!' : 'Copy Roster'}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onChangeGroupClick}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer min-h-[36px]"
            >
              <Settings className="w-3.5 h-3.5 text-neutral-500" />
              <span>Switch Group</span>
            </motion.button>
          </div>
        </div>

        {/* SHARED PROJECT BANNER & MASTER SUBMISSION DEADLINE */}
        {workspace && (
          <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/70 dark:border-neutral-700/70 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Assigned Trimester Case Project
                  </span>
                  <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                    · {workspace.projectSubject}
                  </span>
                </div>
                <p className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 leading-snug">
                  {workspace.projectTitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-neutral-600 dark:text-neutral-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      Master Deadline: {formatShortDate(workspace.masterDeadlineDate)} ·{' '}
                      {workspace.masterDeadlineTime || '23:59'} IST
                    </span>
                  </span>

                  {workspace.sharedDriveLink ? (
                    <a
                      href={workspace.sharedDriveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <FolderKanban className="w-3.5 h-3.5" />
                      <span>Open Shared Team Drive / Deck ↗</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditingProjectMeta(true)}
                      className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white underline underline-offset-2 cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>+ Link Shared Google Drive / Canva Folder</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <AddToCalendarButton
                  event={{
                    title: `[Master Submission · Div ${division} ${activeGroup?.groupName}] ${workspace.projectTitle}`,
                    description: `Final Group Submission for ${workspace.projectTitle} (${workspace.projectSubject}).\nTeam: ${activeGroup?.members.join(', ')}`,
                    location: `Division ${division} · ${activeGroup?.groupName} · NMIMS SBM Portal`,
                    date: workspace.masterDeadlineDate,
                    startTime: '22:00',
                    endTime: workspace.masterDeadlineTime || '23:59',
                    reminderMinutesBefore: 30
                  }}
                  label="Calendar Alarm"
                  compact
                />

                <button
                  type="button"
                  onClick={() => setIsEditingProjectMeta(!isEditingProjectMeta)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-200 border border-neutral-200/80 dark:border-neutral-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Project / Deadline</span>
                </button>
              </div>
            </div>

            {/* Inline Project & Master Deadline Editor */}
            <AnimatePresence>
              {isEditingProjectMeta && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleSaveProjectMeta}
                  className="mt-4 pt-4 border-t border-neutral-200/70 dark:border-neutral-700/70 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-hidden"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-neutral-600 dark:text-neutral-300 mb-1">
                      Project / Case Study Title
                    </label>
                    <input
                      type="text"
                      value={editProjectTitle}
                      onChange={(e) => setEditProjectTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-600 dark:text-neutral-300 mb-1">
                      Course / Subject
                    </label>
                    <input
                      type="text"
                      value={editProjectSubject}
                      onChange={(e) => setEditProjectSubject(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-600 dark:text-neutral-300 mb-1">
                        Master Deadline Date
                      </label>
                      <input
                        type="date"
                        value={editMasterDate}
                        onChange={(e) => setEditMasterDate(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-600 dark:text-neutral-300 mb-1">
                        Submission Time
                      </label>
                      <input
                        type="time"
                        value={editMasterTime}
                        onChange={(e) => setEditMasterTime(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-neutral-600 dark:text-neutral-300 mb-1">
                      Shared Google Drive / Canva / Slides Folder Link (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://drive.google.com/drive/folders/..."
                      value={editSharedDriveLink}
                      onChange={(e) => setEditSharedDriveLink(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditingProjectMeta(false)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90 cursor-pointer"
                    >
                      Save Shared Project Settings
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Member Roster with Interactive Task Ownership Filter */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Team Members & Task Owners ({activeGroup?.members.length || 0}) · Click a member to filter their deliverables
            </h3>
            {ownerFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setOwnerFilter('ALL')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Reset Owner Filter (Show All)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {activeGroup?.members.map((member, idx) => {
              const isCurrentUser =
                studentName && member.toLowerCase().trim() === studentName.toLowerCase().trim();
              const isLeader =
                activeGroup.leader &&
                member.toLowerCase().trim() === activeGroup.leader.toLowerCase().trim();
              const isSelectedOwner = ownerFilter === member;
              const stats = memberStats[member] || { total: 0, completed: 0 };

              const memberInitials = member
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <motion.button
                  type="button"
                  key={idx}
                  whileHover={{ y: -1 }}
                  onClick={() => {
                    triggerHaptic('light');
                    setOwnerFilter((prev) => (prev === member ? 'ALL' : member));
                  }}
                  className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between text-left transition-all cursor-pointer ${
                    isSelectedOwner
                      ? 'bg-emerald-950 text-white dark:bg-emerald-400 dark:text-neutral-950 border-emerald-700 dark:border-emerald-300 ring-2 ring-emerald-500/40 shadow-sm'
                      : isCurrentUser
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-neutral-900 dark:border-white shadow-xs'
                      : 'bg-neutral-50 hover:bg-neutral-100/80 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 border-neutral-200/80 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelectedOwner || isCurrentUser
                          ? 'bg-white/20 text-white dark:bg-neutral-900/20 dark:text-neutral-900'
                          : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {memberInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate leading-tight flex items-center gap-1.5">
                        <span className="truncate">{member}</span>
                        {isCurrentUser && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-white/25 text-white dark:bg-neutral-950/20 dark:text-neutral-950 shrink-0">
                            You
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[10px] font-medium mt-0.5 flex items-center gap-1.5 ${
                          isSelectedOwner || isCurrentUser
                            ? 'text-neutral-300 dark:text-neutral-700'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {isLeader && <span>Team Leader ·</span>}
                        <span>
                          {stats.total} {stats.total === 1 ? 'Task' : 'Tasks'} ({stats.completed} Done)
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. SHARED GROUP DELIVERABLES, TASK OWNERS & SHARED DEADLINES BOARD */}
      {activeGroup && workspace && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-xs space-y-6">
          {/* Top Summary & Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
                  Shared Group Deliverables & Deadlines
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  {overallProgressPercent}% Complete
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Assign task owners, track deliverable stages, and sync shared deadlines across all{' '}
                {activeGroup.groupName} members
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setShowPeerRubric((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer min-h-[38px] ${
                  showPeerRubric
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent'
                    : 'bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border-neutral-200/80 dark:border-neutral-700'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
                <span>AACSB 360° Peer Rubric</span>
              </button>

              <button
                type="button"
                onClick={handleCopyWhatsAppUpdate}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
              >
                {copiedWhatsApp ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Share2 className="w-3.5 h-3.5" />
                )}
                <span>{copiedWhatsApp ? 'WhatsApp Summary Copied!' : 'Copy Status for WhatsApp'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddingDeliverable(!isAddingDeliverable)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 text-xs font-bold transition-colors cursor-pointer shadow-xs min-h-[38px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Shared Deliverable</span>
              </button>
            </div>
          </div>

          {/* AACSB 360° PEER CONTRIBUTION & ASSURANCE OF LEARNING (AoL) RUBRIC DRAWER */}
          {showPeerRubric && (
            <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-200/80 dark:border-neutral-700">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-rose-700 dark:text-rose-400">
                    SVKM NMIMS · AACSB Assurance of Learning (AoL) Compliance
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-neutral-950 dark:text-white">
                    360° Peer Contribution &amp; Deliverable Grading Matrix ({activeGroup.groupName})
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('success');
                    const rows = [
                      ['Division', 'Group', 'Student Name', 'Assigned Deliverables', 'Completed Deliverables', 'Peer Rating (Out of 5)', 'Weighted Contribution Score (%)'],
                      ...activeGroup.members.map((m) => {
                        const st = memberStats[m] || { total: 0, completed: 0 };
                        const rating = peerRatings[m] ?? 5;
                        const taskRatio = st.total > 0 ? st.completed / st.total : 1;
                        const weighted = Math.round((taskRatio * 0.6 + (rating / 5) * 0.4) * 100);
                        return [
                          `Division ${division}`,
                          activeGroup.groupName,
                          m,
                          String(st.total),
                          String(st.completed),
                          String(rating),
                          `${weighted}%`
                        ];
                      })
                    ];
                    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `NMIMS_AACSB_Peer_Rubric_Div${division}_${activeGroup.groupName.replace(/\s+/g, '')}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-xs font-bold cursor-pointer self-start sm:self-auto"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Export Faculty AoL Sheet (.CSV)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {activeGroup.members.map((member) => {
                  const st = memberStats[member] || { total: 0, completed: 0 };
                  const rating = peerRatings[member] ?? 5;
                  const taskRatio = st.total > 0 ? st.completed / st.total : 1;
                  const weightedScore = Math.round((taskRatio * 0.6 + (rating / 5) * 0.4) * 100);

                  return (
                    <div
                      key={member}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-neutral-950 dark:text-white truncate">
                            {member}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                            {st.completed}/{st.total} Tasks Done
                          </div>
                        </div>
                        <span
                          className={`text-xs font-mono font-bold tabular-nums ${
                            weightedScore >= 85
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : weightedScore >= 70
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {weightedScore}% Index
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <span className="text-[11px] text-neutral-500">Peer Score:</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((score) => (
                            <button
                              key={score}
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                setPeerRatings((prev) => ({ ...prev, [member]: score }));
                              }}
                              className={`w-6 h-6 rounded-md font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                                rating >= score
                                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                              }`}
                            >
                              {score}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Deliverable Pipeline Progress Bar & Stage Counters */}
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-neutral-700 dark:text-neutral-300">
                Deliverable Pipeline ({completedDeliverables} of {totalDeliverables} Completed)
              </span>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-amber-600 dark:text-amber-400 font-bold">
                  {inProgressDeliverables} In Progress
                </span>
                <span>·</span>
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  {inReviewDeliverables} Under Review
                </span>
                <span>·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {completedDeliverables} Done
                </span>
              </div>
            </div>
            <div className="w-full h-2.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                style={{ width: `${overallProgressPercent}%` }}
              />
            </div>
          </div>

          {/* ADD NEW DELIVERABLE DRAWER */}
          <AnimatePresence>
            {isAddingDeliverable && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={handleAddDeliverableSubmit}
                className="p-4 sm:p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-neutral-200/80 dark:border-neutral-700">
                  <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                    New Shared Group Deliverable · {activeGroup.groupName}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingDeliverable(false)}
                    className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Deliverable Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Competitor Benchmarking & 5-Year DCF Valuation Model"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Deliverable Type
                    </label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as GroupDeliverableType)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    >
                      {DELIVERABLE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Task Owner (Primary Responsible) *
                    </label>
                    <select
                      value={newOwner}
                      onChange={(e) => setNewOwner(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none font-semibold"
                    >
                      {activeGroup.members.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      <option value="All Members">All Members (Joint Deliverable)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Reviewer / Co-Owner (Optional)
                    </label>
                    <select
                      value={newReviewer}
                      onChange={(e) => setNewReviewer(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    >
                      <option value="">None</option>
                      {activeGroup.members.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      <option value="All Members">All Members</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Subject / Course
                    </label>
                    <select
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    >
                      {SUBJECT_OPTIONS.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Shared Deadline Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Deadline Time
                    </label>
                    <input
                      type="time"
                      value={newDueTime}
                      onChange={(e) => setNewDueTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Priority
                    </label>
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Deliverable Document Link (Google Docs / Slides / Sheets / Canva)
                    </label>
                    <input
                      type="url"
                      placeholder="https://docs.google.com/presentation/d/..."
                      value={newLink}
                      onChange={(e) => setNewLink(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Deliverable Scope & Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Specify slide count, formatting requirements, or key data sources..."
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingDeliverable(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:opacity-90 cursor-pointer shadow-xs"
                  >
                    Assign & Publish to Group
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* FILTER BAR (By Owner & By Status) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setOwnerFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  ownerFilter === 'ALL'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                All Owners ({deliverables.length})
              </button>
              <button
                type="button"
                onClick={() => setOwnerFilter('MINE')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  ownerFilter === 'MINE'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Assigned to Me
              </button>
              {activeGroup.members.map((m) => {
                const firstName = m.split(' ')[0];
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setOwnerFilter(m)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      ownerFilter === m
                        ? 'bg-emerald-600 text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {firstName}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-xs self-start sm:self-auto shrink-0">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'PENDING', label: 'Active' },
                  { id: 'COMPLETED', label: 'Completed' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* DELIVERABLE CARDS LIST */}
          {filteredDeliverables.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 text-xs">
              No group deliverables match this filter. Click &ldquo;Add Shared Deliverable&rdquo; above to assign a new group task.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredDeliverables.map((del) => {
                const isOwnerCurrentUser =
                  studentName &&
                  del.ownerName.toLowerCase().trim() === studentName.toLowerCase().trim();
                const deadlineMeta = getDaysUntilDeadline(del.dueDate);
                const isDone = del.status === 'Completed';

                return (
                  <div
                    key={del.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      isDone
                        ? 'bg-neutral-50/70 dark:bg-neutral-900/50 border-neutral-200/70 dark:border-neutral-800/80 opacity-85'
                        : isOwnerCurrentUser
                        ? 'bg-white dark:bg-neutral-900 border-emerald-500/50 dark:border-emerald-500/40 shadow-xs ring-1 ring-emerald-500/20'
                        : 'bg-white dark:bg-neutral-900 border-neutral-200/90 dark:border-neutral-800 shadow-2xs'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3.5">
                      {/* Left Content: Badges, Title, Description, Owner & Reviewer */}
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                            {del.deliverableType}
                          </span>
                          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                            {del.subject}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              del.priority === 'Urgent'
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                                : del.priority === 'High'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                                : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                            }`}
                          >
                            {del.priority}
                          </span>

                          {!isDone && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                deadlineMeta.tone === 'overdue' || deadlineMeta.tone === 'urgent'
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : deadlineMeta.tone === 'soon'
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                              }`}
                            >
                              {deadlineMeta.label}
                            </span>
                          )}
                        </div>

                        <h4
                          className={`text-sm sm:text-base font-bold leading-snug ${
                            isDone
                              ? 'line-through text-neutral-500 dark:text-neutral-400'
                              : 'text-neutral-950 dark:text-white'
                          }`}
                        >
                          {del.title}
                        </h4>

                        {del.description && (
                          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                            {del.description}
                          </p>
                        )}

                        {/* Task Owner, Reviewer, Shared Deadline & Deliverable Link Row */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
                          {/* Task Owner Quick Selector */}
                          <div
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-semibold ${
                              isOwnerCurrentUser
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                                : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                              Owner:
                            </span>
                            <select
                              aria-label="Reassign Task Owner"
                              value={del.ownerName}
                              onChange={(e) => {
                                triggerHaptic('light');
                                groupWorkService.updateDeliverableOwner(
                                  activeGroup,
                                  del.id,
                                  e.target.value,
                                  studentName
                                );
                              }}
                              className="bg-transparent font-bold focus:outline-none cursor-pointer pr-1"
                            >
                              {activeGroup.members.map((m) => (
                                <option key={m} value={m} className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                                  {m}
                                </option>
                              ))}
                              <option value="All Members" className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                                All Members
                              </option>
                            </select>
                            {isOwnerCurrentUser && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-600 text-white">
                                You
                              </span>
                            )}
                          </div>

                          {del.reviewerName && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
                              <span>Reviewer:</span>
                              <strong className="text-neutral-900 dark:text-white">
                                {del.reviewerName}
                              </strong>
                            </span>
                          )}

                          {/* Shared Deadline Pill */}
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                            <Clock className="w-3 h-3 text-neutral-500" />
                            <span>
                              Due {formatShortDate(del.dueDate)} · {del.dueTime || '23:59'}
                            </span>
                          </span>

                          {/* Deliverable Link or Attach Link */}
                          {del.deliverableLink ? (
                            <div className="inline-flex items-center gap-1">
                              <a
                                href={del.deliverableLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70 text-[11px] font-bold hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Open Deliverable</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingLinkId(del.id);
                                  setEditingLinkValue(del.deliverableLink || '');
                                }}
                                className="text-[11px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 px-1 cursor-pointer"
                                title="Edit Deliverable URL"
                              >
                                Edit
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingLinkId(del.id);
                                setEditingLinkValue('');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                            >
                              <Link2 className="w-3 h-3" />
                              <span>+ Link File / Doc</span>
                            </button>
                          )}
                        </div>

                        {/* Inline Deliverable Link Editor */}
                        {editingLinkId === del.id && (
                          <div className="flex items-center gap-2 pt-2 max-w-md">
                            <input
                              type="url"
                              placeholder="Paste Google Docs / Slides / Drive URL..."
                              value={editingLinkValue}
                              onChange={(e) => setEditingLinkValue(e.target.value)}
                              className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                groupWorkService.updateDeliverableDetails(
                                  activeGroup,
                                  del.id,
                                  { deliverableLink: editingLinkValue.trim() },
                                  studentName
                                );
                                setEditingLinkId(null);
                              }}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingLinkId(null)}
                              className="text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Right Controls: Deliverable Status Pipeline + Calendar Alarm + Delete */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2.5 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-neutral-100 dark:border-neutral-800">
                        {/* Status Stage Selector */}
                        <div className="flex flex-wrap items-center gap-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl">
                          {DELIVERABLE_STATUSES.map((st) => {
                            const active = del.status === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => {
                                  triggerHaptic(st === 'Completed' ? 'success' : 'light');
                                  groupWorkService.updateDeliverableStatus(
                                    activeGroup,
                                    del.id,
                                    st,
                                    studentName
                                  );
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                                  active
                                    ? st === 'Completed'
                                      ? 'bg-emerald-600 text-white shadow-2xs'
                                      : st === 'Under Review'
                                      ? 'bg-blue-600 text-white shadow-2xs'
                                      : st === 'In Progress'
                                      ? 'bg-amber-500 text-neutral-950 shadow-2xs'
                                      : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-2xs'
                                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          {!isDone && (
                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(
                                `Hey ${
                                  del.ownerName === 'All Members'
                                    ? 'Team'
                                    : del.ownerName.split(' ')[0]
                                }! Quick reminder from ${
                                  activeGroup.groupName
                                } (Div ${division}) on AcadeMIX:\n\n• Deliverable: ${
                                  del.title
                                } (${del.subject})\n• Status: ${del.status}\n• Due: ${formatShortDate(
                                  del.dueDate
                                )} at ${del.dueTime || '23:59'} IST${
                                  del.deliverableLink
                                    ? `\n• Doc Link: ${del.deliverableLink}`
                                    : workspace.sharedDriveLink
                                    ? `\n• Team Drive: ${workspace.sharedDriveLink}`
                                    : ''
                                }`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => triggerHaptic('light')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 text-[11px] font-bold transition-colors cursor-pointer"
                              title={`Send 1-tap WhatsApp reminder to ${del.ownerName}`}
                            >
                              <Share2 className="w-3 h-3" />
                              <span>Nudge</span>
                            </a>
                          )}
                          <AddToCalendarButton
                            event={buildGroupDeliverableCalendarEvent(del, workspace.projectTitle)}
                            label="Remind"
                            compact
                          />
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('medium');
                              groupWorkService.deleteDeliverable(activeGroup, del.id, studentName);
                            }}
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Delete Deliverable"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

          {/* 3. ALL GROUPS IN DIVISION DIRECTORY (With Live Deliverable Progress, Task Owners & Deadlines) */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                  All Division {division} Teams Directory & Deliverable Tracker
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Click any team in Division {division} to view their assigned project, task owners, shared deadlines, and deliverable progress
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {divisionGroups.map((grp) => {
                const isUserGrp = grp.groupName === userGroupName;
                const isInspectingGrp = grp.groupName === activeGroup?.groupName;
                const grpWs = groupWorkService.getWorkspaceForGroup(grp);
                const grpDeliverables = grpWs.deliverables || [];
                const grpDone = grpDeliverables.filter((d) => d.status === 'Completed').length;
                const grpTotal = grpDeliverables.length;
                const grpPct =
                  grpTotal > 0
                    ? Math.round(
                        grpDeliverables.reduce((acc, d) => acc + (d.progressPercent || 0), 0) / grpTotal
                      )
                    : 0;

                return (
                  <div
                    key={grp.id}
                    onClick={() => {
                      triggerHaptic('light');
                      setSelectedDirectoryGroupName(grp.groupName);
                      setOwnerFilter('ALL');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isInspectingGrp
                        ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50/90 dark:bg-neutral-800/60 ring-1 ring-neutral-900 dark:ring-neutral-100 shadow-xs'
                        : 'border-neutral-200/80 dark:border-neutral-800 bg-white hover:bg-neutral-50/60 dark:bg-neutral-900 dark:hover:bg-neutral-800/40'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-neutral-950 dark:text-white">
                            {grp.groupName}
                          </span>
                          {isUserGrp && (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 rounded-full">
                              Your Group
                            </span>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                          <span>{isInspectingGrp ? 'Viewing Workspace' : 'Open Workspace'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 line-clamp-1">
                        {grpWs.projectTitle}
                      </div>

                      {/* Mini Deliverable Progress & Shared Deadline */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
                          <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                            Deliverables: {grpDone}/{grpTotal} Done ({grpPct}%)
                          </span>
                          <span>Due {formatShortDate(grpWs.masterDeadlineDate)}</span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${grpPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Members & Active Task Owners */}
                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-wrap gap-1.5">
                      {grp.members.map((m, idx) => {
                        const ownedCount = grpDeliverables.filter((d) => d.ownerName === m).length;
                        return (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px] text-neutral-700 dark:text-neutral-300"
                          >
                            <span>{m}</span>
                            {ownedCount > 0 && (
                              <span className="text-[9px] font-bold px-1 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200">
                                {ownedCount}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
