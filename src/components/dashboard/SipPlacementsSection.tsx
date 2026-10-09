import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  Calendar,
  Clock,
  Sparkles,
  Search,
  Filter,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Building,
  GraduationCap,
  Lock,
  RefreshCw
} from 'lucide-react';
import { PlacementCompany } from '../../types';
import { PlacementCompanyCard } from '../cards/PlacementCompanyCard';
import { sharedDataService } from '../../services/dataService';

interface SipPlacementsSectionProps {
  placements: PlacementCompany[];
  currentDateString?: string;
  onNavigateTab?: (tabId: any) => void;
  showAllInitially?: boolean;
  onOpenPlaceCom?: () => void;
}

export const SipPlacementsSection: React.FC<SipPlacementsSectionProps> = ({
  placements = [],
  currentDateString = '2026-10-08',
  onNavigateTab,
  showAllInitially = true,
  onOpenPlaceCom
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'UPCOMING'>('ALL');
  const [isExpanded, setIsExpanded] = useState(showAllInitially);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncCloud = async () => {
    setIsSyncing(true);
    try {
      await sharedDataService.forceSyncFromCloud();
    } catch {
    } finally {
      setIsSyncing(false);
    }
  };

  // Extract sectors
  const sectors = useMemo(() => {
    const list = Array.from(new Set(placements.map((p) => p.sector))).filter(Boolean);
    return ['ALL', ...list];
  }, [placements]);

  // Urgent deadlines checking (within next 3 days)
  const urgentDeadlines = useMemo(() => {
    const today = new Date(currentDateString);
    today.setHours(0, 0, 0, 0);

    return placements.filter((p) => {
      if (!p.formDeadlineDate || p.status === 'Process Completed') return false;
      const d = new Date(p.formDeadlineDate);
      d.setHours(23, 59, 59, 999);
      const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 3;
    });
  }, [placements, currentDateString]);

  // Sorted and filtered list
  const filteredPlacements = useMemo(() => {
    let list = [...placements];

    // Sector filter
    if (selectedSector !== 'ALL') {
      list = list.filter((p) => p.sector.toLowerCase().includes(selectedSector.toLowerCase()));
    }

    // Status filter
    if (statusFilter === 'OPEN') {
      list = list.filter((p) => p.status === 'Applications Open');
    } else if (statusFilter === 'UPCOMING') {
      list = list.filter((p) => p.status === 'Drive Scheduled' || p.status === 'Shortlist Released');
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.companyName.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.sector.toLowerCase().includes(q) ||
          p.spoc.name.toLowerCase().includes(q)
      );
    }

    // Sort by form deadline first, then drive date
    return list.sort((a, b) => {
      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;
      return new Date(a.formDeadlineDate).getTime() - new Date(b.formDeadlineDate).getTime();
    });
  }, [placements, selectedSector, statusFilter, searchQuery]);

  const visiblePlacements = isExpanded ? filteredPlacements : filteredPlacements.slice(0, 3);

  const openApplicationsCount = placements.filter((p) => p.status === 'Applications Open').length;
  const upcomingDrivesCount = placements.filter((p) => p.status === 'Drive Scheduled').length;

  return (
    <section
      id="sip-placements-section"
      className="bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md border border-neutral-200/80 dark:border-neutral-800/80 rounded-[2rem] p-5 sm:p-7 shadow-lg shadow-neutral-200/40 dark:shadow-none space-y-5 transition-all"
    >
      {/* SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                SIP & Placements
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                First Year MBA · Batch 2026–2028
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Visiting companies, placement drive schedules, SPOC contacts, application form deadlines & important documents
            </p>
          </div>
        </div>

        {/* Top Badges / Navigation */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleSyncCloud}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer disabled:opacity-50"
            title="Real-time sync with campus placement cloud"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{isSyncing ? 'Syncing...' : 'Live'}</span>
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>

          {onOpenPlaceCom && (
            <button
              type="button"
              onClick={onOpenPlaceCom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
              title="Placement Committee (PlaceCom) Coordinator Access"
            >
              <Lock className="w-3.5 h-3.5 text-blue-500" />
              <span>PlaceCom Login</span>
            </button>
          )}

          <a
            href="https://app.joinsuperset.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 text-xs font-semibold transition-colors"
            title="Open Superset Placement Portal"
          >
            <span>Superset Portal</span>
            <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
          </a>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('placements')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <span>All Companies</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* QUICK STATS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Visiting Companies</p>
          <p className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white mt-0.5">
            {placements.length}
          </p>
          <span className="text-[10px] text-neutral-500">Tier 1 & Marquee Recruiters</span>
        </div>

        <div className="p-3 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Applications Open</p>
          <p className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
            {openApplicationsCount}
          </p>
          <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80">Forms currently active</span>
        </div>

        <div className="p-3 rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Drives Scheduled</p>
          <p className="text-lg sm:text-xl font-bold text-blue-700 dark:text-blue-300 mt-0.5">
            {upcomingDrivesCount}
          </p>
          <span className="text-[10px] text-blue-600/80 dark:text-blue-400/80">PPT & interview rounds</span>
        </div>

        <div className="p-3 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Closing Soon</p>
          <p className="text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-300 mt-0.5">
            {urgentDeadlines.length}
          </p>
          <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80">Deadlines within 3 days</span>
        </div>
      </div>

      {/* URGENT DEADLINES ALERT BANNER */}
      {urgentDeadlines.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-3.5 sm:p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold flex items-center gap-1.5">
                <span>Immediate Form Submission Deadlines Alert!</span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-rose-600 text-white animate-pulse">
                  URGENT
                </span>
              </p>
              <p className="text-[11px] text-rose-700 dark:text-rose-300">
                {urgentDeadlines.map((c) => `${c.companyName} (${new Date(c.formDeadlineDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })})`).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {urgentDeadlines[0]?.applicationLink && (
              <a
                href={urgentDeadlines[0].applicationLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs transition-colors shrink-0"
              >
                <span>Fill Next Form</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </motion.div>
      )}

      {/* FILTERS & SEARCH ROW */}
      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search visiting company, role, sector or SPOC..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-neutral-100/80 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          <div className="flex items-center p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-xs shrink-0">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('OPEN')}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                statusFilter === 'OPEN'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Forms Open
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('UPCOMING')}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                statusFilter === 'UPCOMING'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Drives
            </button>
          </div>

          {sectors.length > 1 && (
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-semibold border border-neutral-200/60 dark:border-neutral-700/60 cursor-pointer outline-none shrink-0"
            >
              <option value="ALL">All Domains</option>
              {sectors.filter((s) => s !== 'ALL').map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* COMPANY CARDS LIST */}
      <div className="space-y-3.5">
        {filteredPlacements.length === 0 ? (
          <div className="py-10 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 p-4">
            <Building className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
            <p className="font-bold text-neutral-800 dark:text-neutral-200">No companies found matching your search</p>
            <p className="text-[11px] text-neutral-500 mt-1">Try resetting filters or searching another company name.</p>
          </div>
        ) : (
          visiblePlacements.map((company) => (
            <PlacementCompanyCard
              key={company.id}
              company={company}
              currentDateString={currentDateString}
              isCompact={false}
            />
          ))
        )}
      </div>

      {/* SHOW MORE / SHOW LESS TOGGLE */}
      {filteredPlacements.length > 3 && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-2.5 text-center text-xs font-bold text-neutral-700 dark:text-neutral-200 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span>
            {isExpanded
              ? 'Show fewer companies ▴'
              : `View all ${filteredPlacements.length} visiting companies & drives ▾`}
          </span>
        </button>
      )}
    </section>
  );
};
