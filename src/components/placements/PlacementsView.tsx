import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Search,
  Filter,
  ExternalLink,
  Sparkles,
  AlertCircle,
  FileText,
  Calendar,
  Building2,
  Users,
  ShieldCheck,
  CheckCircle2,
  Info,
  Clock,
  RefreshCw
} from 'lucide-react';
import { PlacementCompany } from '../../types';
import { PlacementCompanyCard } from '../cards/PlacementCompanyCard';
import { sharedDataService } from '../../services/dataService';

interface PlacementsViewProps {
  placements: PlacementCompany[];
  currentDateString?: string;
  onOpenAdmin?: () => void;
  onOpenPlaceCom?: () => void;
}

export const PlacementsView: React.FC<PlacementsViewProps> = ({
  placements = [],
  currentDateString = '2026-10-08',
  onOpenAdmin,
  onOpenPlaceCom
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const handleSyncCloud = async () => {
    setIsSyncing(true);
    try {
      const res = await sharedDataService.forceSyncFromCloud();
      if (res.success) {
        setSyncFeedback(`Live synced! ${res.placementsCount} visiting recruiters verified from campus cloud.`);
      } else {
        setSyncFeedback('Checked cloud database: Schedule is current.');
      }
    } catch {
      setSyncFeedback('Using offline local schedule.');
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncFeedback(null), 3500);
    }
  };

  // Sectors list
  const sectors = useMemo(() => {
    const list = Array.from(new Set(placements.map((p) => p.sector))).filter(Boolean);
    return ['ALL', ...list];
  }, [placements]);

  // Filtered companies
  const filteredCompanies = useMemo(() => {
    return placements.filter((p) => {
      // Sector
      if (selectedSector !== 'ALL' && !p.sector.toLowerCase().includes(selectedSector.toLowerCase())) {
        return false;
      }
      // Status
      if (statusFilter !== 'ALL' && p.status !== statusFilter) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.companyName.toLowerCase().includes(q);
        const matchesRole = p.role.toLowerCase().includes(q);
        const matchesSector = p.sector.toLowerCase().includes(q);
        const matchesSpoc = p.spoc.name.toLowerCase().includes(q);
        if (!matchesName && !matchesRole && !matchesSector && !matchesSpoc) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;
      return new Date(a.formDeadlineDate).getTime() - new Date(b.formDeadlineDate).getTime();
    });
  }, [placements, selectedSector, statusFilter, searchQuery]);

  const activeApplications = placements.filter((p) => p.status === 'Applications Open');

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-blue-900 via-indigo-950 to-neutral-900 text-white rounded-[2rem] p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/20 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Summer Internship Programme (SIP) 2026-27</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              SIP & Placements Portal
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
              Official schedule of visiting companies, drive dates, application deadlines, JD links, and PlaceCom SPOC details for First Year MBA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSyncCloud}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              title="Pull latest live recruiter updates from campus cloud"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{isSyncing ? 'Syncing...' : 'Live Synced'}</span>
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>

            {onOpenPlaceCom && (
              <button
                type="button"
                onClick={onOpenPlaceCom}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
                title="Open Placement Committee Management Console"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-200" />
                <span>PlaceCom Portal</span>
              </button>
            )}

            <a
              href="https://app.joinsuperset.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-neutral-950 text-xs font-bold hover:bg-neutral-100 transition-colors shadow-sm"
            >
              <span>Superset Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setShowGuidelines(!showGuidelines)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{showGuidelines ? 'Hide Rules' : 'Placement Rules'}</span>
            </button>
          </div>
        </div>

        {syncFeedback && (
          <div className="mt-4 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              {syncFeedback}
            </span>
            <button
              type="button"
              onClick={() => setSyncFeedback(null)}
              className="text-emerald-300/80 hover:text-white text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* METRICS ROW */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-xs">
          <div>
            <p className="text-neutral-400 text-[10px] font-bold uppercase tracking-wider">Recruiters Visiting</p>
            <p className="text-xl sm:text-2xl font-black text-white mt-0.5">{placements.length}</p>
          </div>
          <div>
            <p className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">Forms Open</p>
            <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5">{activeApplications.length}</p>
          </div>
          <div>
            <p className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">Highest SIP Stipend</p>
            <p className="text-xl sm:text-2xl font-black text-blue-400 mt-0.5">₹2.5 L/mo</p>
          </div>
          <div>
            <p className="text-amber-400 text-[10px] font-bold uppercase tracking-wider">Placement Drive Window</p>
            <p className="text-base sm:text-lg font-bold text-amber-300 mt-0.5">Oct – Nov 2026</p>
          </div>
        </div>
      </div>

      {/* GUIDELINES BOX (TOGGLEABLE) */}
      {showGuidelines && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-xs space-y-3"
        >
          <div className="font-bold text-neutral-950 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>PlaceCom General Guidelines for First Year SIP:</span>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-neutral-600 dark:text-neutral-300 leading-relaxed">
            <li><strong>Form Deadlines:</strong> Deadlines are strict to the minute. Once closed on Google Forms / Superset, no late applications can be entertained.</li>
            <li><strong>Dress Code:</strong> Business formals (Blazer, tie, formal leather shoes) are mandatory for all Pre-Placement Talks (PPT), Group Discussions, and Interviews.</li>
            <li><strong>SPOC Contact:</strong> Please contact the designated SPOC for JD clarifications, shortlist queries, or technical glitches during the test.</li>
            <li><strong>One Offer Policy:</strong> As per Institute Placement Policy, upon receiving one formal SIP offer, candidate stands opted out from further processes.</li>
          </ul>
        </motion.div>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company name, role, domain or SPOC..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="Applications Open">Applications Open</option>
            <option value="Shortlist Released">Shortlist Released</option>
            <option value="Drive Scheduled">Drive Scheduled</option>
            <option value="Process Completed">Completed</option>
          </select>

          {/* Sector Filter */}
          {sectors.length > 1 && (
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 outline-none cursor-pointer"
            >
              <option value="ALL">All Sectors</option>
              {sectors.filter((s) => s !== 'ALL').map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* COMPANIES LIST */}
      <div className="space-y-4">
        {filteredCompanies.length === 0 ? (
          <div className="py-16 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 p-6">
            <Building2 className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-neutral-900 dark:text-white">No companies match the current filter</p>
            <p className="text-xs text-neutral-500 mt-1">Try clearing search terms or selecting 'All Sectors'.</p>
          </div>
        ) : (
          filteredCompanies.map((company) => (
            <PlacementCompanyCard
              key={company.id}
              company={company}
              currentDateString={currentDateString}
              isCompact={false}
            />
          ))
        )}
      </div>
    </div>
  );
};
