import { motion } from "motion/react";
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, CheckCircle2, Filter, Trash2, Calendar, BookOpen, Users, ArrowUpRight, Clock } from 'lucide-react';
import { StudentTask, TaskType, TaskPriority, TaskStatus, StudentGroup, GroupDeliverableStatus } from '../../types';
import { TaskCard } from '../cards/TaskCard';
import { calculateTaskProgress } from '../../utils/timeUtils';
import { CloudSyncBanner } from '../common/CloudSyncBanner';
import { groupWorkService } from '../../services/groupWorkService';
import { Division } from '../../config/appConfig';

interface TasksViewProps {
  tasks: StudentTask[];
  onToggleTaskStatus: (taskId: string) => void;
  onAddTask: (task: Omit<StudentTask, 'id' | 'createdAt'>) => void;
  onDeleteTask: (taskId: string) => void;
  studentName?: string;
  nmimsEmail?: string;
  division?: Division | null;
  group?: string | null;
  groups?: StudentGroup[];
  onNavigateToGroup?: () => void;
  onOpenAccountSettings?: () => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onToggleTaskStatus,
  onAddTask,
  onDeleteTask,
  studentName,
  nmimsEmail,
  division,
  group,
  groups = [],
  onNavigateToGroup,
  onOpenAccountSettings
}) => {
  const [filterType, setFilterType] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Completed'>('All');
  const [isAddingTask, setIsAddingTask] = useState(false);

  // New task form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Marketing Management I');
  const [type, setType] = useState<TaskType>('Pre-reads');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('2026-10-05');
  const [dueTime, setDueTime] = useState('23:59');
  const [priority, setPriority] = useState<TaskPriority>('Medium');

  const progress = calculateTaskProgress(tasks);

  const filteredTasks = tasks.filter((t) => {
    if (filterType !== 'All' && t.type !== filterType) return false;
    if (statusFilter === 'Pending' && t.status === 'Completed') return false;
    if (statusFilter === 'Completed' && t.status !== 'Completed') return false;
    return true;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      subject,
      type,
      description: description.trim(),
      dueDate,
      dueTime,
      priority,
      status: 'Not Started'
    });

    setTitle('');
    setDescription('');
    setIsAddingTask(false);
  };

  const [wsTick, setWsTick] = useState(0);
  useEffect(() => {
    const unsub = groupWorkService.subscribe(() => setWsTick((t) => t + 1));
    return () => unsub();
  }, []);

  const myGroupObj = useMemo(() => {
    if (!division || !group) return null;
    return groups.find((g) => g.division === division && g.groupName === group) || null;
  }, [division, group, groups]);

  const myGroupDeliverables = useMemo(() => {
    if (!myGroupObj) return [];
    const ws = groupWorkService.getWorkspaceForGroup(myGroupObj);
    return (ws.deliverables || []).filter((d) => {
      if (!studentName) return true;
      return (
        d.ownerName.toLowerCase().trim() === studentName.toLowerCase().trim() ||
        d.ownerName === 'All Members'
      );
    });
  }, [myGroupObj, studentName, wsTick]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* 0. CROSS-DEVICE CLOUD ACCOUNT SYNC BANNER */}
      <CloudSyncBanner
        studentName={studentName}
        nmimsEmail={nmimsEmail}
        division={division}
        group={group}
        contextLabel="Personal Tasks"
        onOpenAccountSettings={onOpenAccountSettings}
      />

      {/* 1. PROGRESS TRACKING CARDS */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Academic Task Progress
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Individual tracking for MBA assignments, case preparation, and readings
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums">
              {progress.completed} of {progress.total} completed
            </span>
            <svg className="w-12 h-6 mr-3 text-emerald-500 opacity-80" viewBox="0 0 100 20" fill="none" xmlns="http://www.w3.org/2000/svg"><motion.path d="M0 20C10 20 15 15 25 15C35 15 40 18 50 12C60 6 70 8 80 4C90 0 95 2 100 0" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5, type: "spring", bounce: 0 }} /></svg>
            <span className="text-xl font-bold text-neutral-950 dark:text-white tabular-nums">
              {progress.percentage}%
            </span>
          </div>
        </div>

        {/* Master Progress Bar */}
        <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2.5 overflow-hidden mb-6 sm:mb-8">
          <div
            className="bg-neutral-900 dark:bg-white h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>

        {/* Category Breakdown (Homework, Pre-reads, Assignments, Other) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-neutral-100 dark:border-neutral-800">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
              <span>Homework</span>
              <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {progress.categories.homework.percentage}%
              </span>
            </div>
            <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-neutral-700 dark:bg-neutral-300 h-1.5 rounded-full"
                style={{ width: `${progress.categories.homework.percentage}%` }}
              />
            </div>
            <div className="text-[10px] text-neutral-400 mt-1 tabular-nums">
              {progress.categories.homework.completed}/{progress.categories.homework.total} tasks
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
              <span>Pre-reads</span>
              <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {progress.categories.preReads.percentage}%
              </span>
            </div>
            <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-neutral-700 dark:bg-neutral-300 h-1.5 rounded-full"
                style={{ width: `${progress.categories.preReads.percentage}%` }}
              />
            </div>
            <div className="text-[10px] text-neutral-400 mt-1 tabular-nums">
              {progress.categories.preReads.completed}/{progress.categories.preReads.total} tasks
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
              <span>Assignments</span>
              <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {progress.categories.assignments.percentage}%
              </span>
            </div>
            <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-neutral-700 dark:bg-neutral-300 h-1.5 rounded-full"
                style={{ width: `${progress.categories.assignments.percentage}%` }}
              />
            </div>
            <div className="text-[10px] text-neutral-400 mt-1 tabular-nums">
              {progress.categories.assignments.completed}/{progress.categories.assignments.total} tasks
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
              <span>Other</span>
              <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {progress.categories.other.percentage}%
              </span>
            </div>
            <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-neutral-700 dark:bg-neutral-300 h-1.5 rounded-full"
                style={{ width: `${progress.categories.other.percentage}%` }}
              />
            </div>
            <div className="text-[10px] text-neutral-400 mt-1 tabular-nums">
              {progress.categories.other.completed}/{progress.categories.other.total} tasks
            </div>
          </div>
        </div>
      </div>

      {/* 1B. SHARED GROUP DELIVERABLES ASSIGNED TO YOU */}
      {myGroupObj && myGroupDeliverables.length > 0 && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4 sm:p-6 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                  Shared Group Deliverables Assigned to You ({myGroupObj.groupName})
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Synced live with all {myGroupObj.groupName} members · Status changes update the group directory
                </p>
              </div>
            </div>

            {onNavigateToGroup && (
              <button
                type="button"
                onClick={onNavigateToGroup}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer self-start sm:self-auto"
              >
                <span>Open Group Workspace</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {myGroupDeliverables.map((del) => {
              const isDone = del.status === 'Completed';
              return (
                <div
                  key={del.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    isDone
                      ? 'bg-neutral-50/70 dark:bg-neutral-800/40 border-neutral-200/70 dark:border-neutral-800 opacity-75'
                      : 'bg-neutral-50 dark:bg-neutral-800/60 border-neutral-200/90 dark:border-neutral-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <span>{del.deliverableType}</span>
                      <span>·</span>
                      <span>Due {del.dueDate}</span>
                    </div>
                    <div
                      className={`text-xs font-bold truncate mt-0.5 ${
                        isDone ? 'line-through text-neutral-500' : 'text-neutral-900 dark:text-white'
                      }`}
                    >
                      {del.title}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Owner: <strong className="text-neutral-700 dark:text-neutral-200">{del.ownerName}</strong>
                    </div>
                  </div>

                  <select
                    aria-label="Update Group Deliverable Status"
                    value={del.status}
                    onChange={(e) => {
                      groupWorkService.updateDeliverableStatus(
                        myGroupObj,
                        del.id,
                        e.target.value as GroupDeliverableStatus,
                        studentName
                      );
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border focus:outline-none cursor-pointer shrink-0 ${
                      isDone
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : del.status === 'Under Review'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : del.status === 'In Progress'
                        ? 'bg-amber-500 text-neutral-950 border-amber-500'
                        : 'bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700'
                    }`}
                  >
                    <option value="Not Started" className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                      Not Started
                    </option>
                    <option value="In Progress" className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                      In Progress
                    </option>
                    <option value="Under Review" className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                      Under Review
                    </option>
                    <option value="Completed" className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                      Completed
                    </option>
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. FILTER & ACTION BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        {/* Category tabs */}
        <div className="flex space-x-1 overflow-x-auto no-scrollbar p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
          {['All', 'Pre-reads', 'Homework', 'Assignment', 'Case Study'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer min-h-[34px] flex items-center ${
                filterType === tab
                  ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          {/* Status filter */}
          <div className="flex items-center p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-xs">
            {(['All', 'Pending', 'Completed'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer min-h-[30px] flex items-center ${
                  statusFilter === st
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white font-medium shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsAddingTask(!isAddingTask)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer shadow-xs min-h-[36px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* 3. NEW TASK CREATION DRAWER/CARD */}
      {isAddingTask && (
        <form
          onSubmit={handleCreateTask}
          className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Create Academic Task
            </h3>
            <button
              type="button"
              onClick={() => setIsAddingTask(false)}
              className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer p-1"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Task Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Read HBR Case: Cola Wars Continue"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
              >
                <option value="Managerial Economics">Managerial Economics</option>
                <option value="Marketing Management I">Marketing Management I</option>
                <option value="Financial Accounting & Analysis">Financial Accounting & Analysis</option>
                <option value="Business Statistics & Analytics">Business Statistics & Analytics</option>
                <option value="Organizational Behavior">Organizational Behavior</option>
                <option value="Corporate Citizenship & Leadership">Corporate Citizenship & Leadership</option>
                <option value="Corporate Communication">Corporate Communication</option>
                <option value="General Academic">General Academic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Category
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as TaskType)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
              >
                <option value="Pre-reads">Pre-reads</option>
                <option value="Homework">Homework</option>
                <option value="Assignment">Assignment</option>
                <option value="Case Study">Case Study</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Due Time
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Description / Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Important instructions, group member splits, or reference chapter numbers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Add Task
            </button>
          </div>
        </form>
      )}

      {/* 4. TASK CARDS LIST */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-neutral-50/50 dark:bg-neutral-800/20 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl p-16 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-4 opacity-70" />
            <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {tasks.length === 0 ? 'No tasks yet' : 'No tasks found'}
            </h4>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
              {tasks.length === 0
                ? 'Your task list is empty. Click "+ Add Task" above to organize homework, pre-reads, and group assignments.'
                : "You're all caught up with your academic tasks in this view."}
            </p>
            {tasks.length === 0 && !isAddingTask && (
              <button
                type="button"
                onClick={() => setIsAddingTask(true)}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Your First Task</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile View: Vertical List */}
            <div className="space-y-2.5 lg:hidden">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleStatus={onToggleTaskStatus}
                  onDelete={onDeleteTask}
                />
              ))}
            </div>

            {/* Desktop View: Kanban Board */}
            <div className="hidden lg:grid grid-cols-2 xl:grid-cols-3 gap-6 items-start">
              {/* Not Started Column */}
              <div className="flex flex-col space-y-3 bg-neutral-50/50 dark:bg-neutral-800/10 p-4 rounded-3xl border border-neutral-200/50 dark:border-neutral-800/50 min-h-[500px]">
                <div className="flex items-center justify-between px-1 mb-2">
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white">To Do</h4>
                  <span className="text-xs font-semibold text-neutral-500 bg-neutral-200 dark:bg-neutral-800 px-2.5 py-0.5 rounded-full">
                    {filteredTasks.filter(t => t.status === 'Not Started').length}
                  </span>
                </div>
                {filteredTasks.filter(t => t.status === 'Not Started').map(task => (
                  <TaskCard key={task.id} task={task} onToggleStatus={onToggleTaskStatus} onDelete={onDeleteTask} />
                ))}
              </div>

              {/* In Progress Column */}
              <div className="flex flex-col space-y-3 bg-neutral-50/50 dark:bg-neutral-800/10 p-4 rounded-3xl border border-neutral-200/50 dark:border-neutral-800/50 min-h-[500px]">
                <div className="flex items-center justify-between px-1 mb-2">
                  <h4 className="text-sm font-bold text-amber-600 dark:text-amber-500">In Progress</h4>
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                    {filteredTasks.filter(t => t.status === 'In Progress').length}
                  </span>
                </div>
                {filteredTasks.filter(t => t.status === 'In Progress').map(task => (
                  <TaskCard key={task.id} task={task} onToggleStatus={onToggleTaskStatus} onDelete={onDeleteTask} />
                ))}
              </div>

              {/* Completed Column */}
              <div className="flex flex-col space-y-3 bg-neutral-50/50 dark:bg-neutral-800/10 p-4 rounded-3xl border border-neutral-200/50 dark:border-neutral-800/50 min-h-[500px] xl:col-span-1 col-span-2">
                <div className="flex items-center justify-between px-1 mb-2">
                  <h4 className="text-sm font-bold text-emerald-600 dark:text-emerald-500">Completed</h4>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                    {filteredTasks.filter(t => t.status === 'Completed').length}
                  </span>
                </div>
                {filteredTasks.filter(t => t.status === 'Completed').map(task => (
                  <TaskCard key={task.id} task={task} onToggleStatus={onToggleTaskStatus} onDelete={onDeleteTask} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
