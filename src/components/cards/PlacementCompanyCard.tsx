import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Phone,
  Mail,
  User,
  AlertTriangle,
  FileText,
  Presentation,
  Globe,
  Building2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  Share2,
  BadgeAlert
} from 'lucide-react';
import { PlacementCompany } from '../../types';
import { buildPlacementCalendarEvent } from '../../utils/calendarExport';
import { AddToCalendarButton } from '../common/AddToCalendarButton';

interface PlacementCompanyCardProps {
  company: PlacementCompany;
  currentDateString?: string;
  isCompact?: boolean;
}

export const PlacementCompanyCard: React.FC<PlacementCompanyCardProps> = ({
  company,
  currentDateString,
  isCompact = false
}) => {
  // Always expand by default so Drive details, Form Deadlines, SPOC and Links are visible immediately
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  // Calculate deadline urgency
  const calculateDeadlineUrgency = () => {
    if (!company.formDeadlineDate) return null;

    const today = currentDateString ? new Date(currentDateString) : new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(company.formDeadlineDate);
    deadline.setHours(23, 59, 59, 999);

    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'passed', label: 'Form Closed', color: 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400' };
    } else if (diffDays === 0) {
      return { status: 'today', label: 'Form Closes TODAY!', color: 'bg-rose-500 text-white animate-pulse' };
    } else if (diffDays === 1) {
      return { status: 'tomorrow', label: 'Closes Tomorrow', color: 'bg-amber-500 text-white' };
    } else if (diffDays <= 3) {
      return { status: 'urgent', label: `Closes in ${diffDays} days`, color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300' };
    } else {
      return { status: 'open', label: `${diffDays} days left`, color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' };
    }
  };

  const deadlineUrgency = calculateDeadlineUrgency();

  const getStatusBadge = () => {
    switch (company.status) {
      case 'Applications Open':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Applications Open
          </span>
        );
      case 'Shortlist Released':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            Shortlist Released
          </span>
        );
      case 'Drive Scheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            Drive Scheduled
          </span>
        );
      case 'Process Completed':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
            Completed
          </span>
        );
    }
  };

  const handleCopyShare = () => {
    const text = `*SIP / Placement Alert: ${company.companyName}*\nRole: ${company.role}\nDrive Date: ${company.driveDate}\nForm Deadline: ${company.formDeadlineDate} ${company.formDeadlineTime || ''}\nApply Link: ${company.applicationLink || 'Check Portal'}\nSPOC: ${company.spoc.name} (${company.spoc.phone})`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        company.isImportant
          ? 'bg-gradient-to-br from-amber-500/5 via-white to-white dark:from-amber-500/10 dark:via-neutral-900 dark:to-neutral-900 border-amber-500/30 shadow-md shadow-amber-500/5'
          : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 shadow-sm hover:shadow-md'
      }`}
    >
      {/* CARD TOP BANNER */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {/* Company Avatar / Icon */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-700 text-white dark:from-white dark:to-neutral-200 dark:text-neutral-950 flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              {company.companyName.charAt(0)}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h4 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white truncate">
                  {company.companyName}
                </h4>
                {company.isImportant && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Marquee / Tier 1
                  </span>
                )}
                {getStatusBadge()}
              </div>

              <p className="text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300 line-clamp-1">
                {company.role}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                <span className="inline-flex items-center gap-1 font-medium text-neutral-600 dark:text-neutral-300">
                  <Building2 className="w-3 h-3 text-neutral-400" />
                  {company.sector}
                </span>

                {company.stipendOrCtc && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {company.stipendOrCtc}
                    </span>
                  </>
                )}

                {company.location && (
                  <>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-rose-400" />
                      {company.location}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Deadline Flag */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100 dark:border-neutral-800">
            {deadlineUrgency && (
              <div className={`px-2.5 py-1 rounded-xl text-[11px] font-bold shadow-xs ${deadlineUrgency.color}`}>
                {deadlineUrgency.label}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyShare}
                className="p-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition-colors cursor-pointer"
                title="Copy event details to share on WhatsApp"
              >
                {copiedLink ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 cursor-pointer transition-colors"
              >
                <span>{isExpanded ? 'Less' : 'Details'}</span>
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* HIGHLIGHT STRIP: DRIVE DATE & APPLICATION DEADLINE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4 pt-3.5 border-t border-neutral-100 dark:border-neutral-800/80">
          {/* Placement Drive Schedule */}
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  Placement Drive Date
                </p>
                <p className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white truncate">
                  {new Date(company.driveDate).toLocaleDateString('en-US', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
                {company.driveTime && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                    {company.driveTime} {company.driveVenue ? `• ${company.driveVenue}` : ''}
                  </p>
                )}
              </div>
            </div>

            <AddToCalendarButton
              event={buildPlacementCalendarEvent(company, 'drive')}
              label="Calendar"
              compact
            />
          </div>

          {/* Form Deadline */}
          <div className="p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 dark:border-amber-500/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Form Submission Deadline
                </p>
                <p className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white truncate">
                  {new Date(company.formDeadlineDate).toLocaleDateString('en-US', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                  {company.formDeadlineTime && (
                    <span className="font-mono text-amber-700 dark:text-amber-300 ml-1">
                      @ {company.formDeadlineTime}
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                  Strict deadline by Placement Committee
                </p>
              </div>
            </div>

            <AddToCalendarButton
              event={buildPlacementCalendarEvent(company, 'deadline')}
              label="Remind"
              compact
            />
          </div>
        </div>

        {/* PRIMARY APPLY BUTTON (ALWAYS VISIBLE) */}
        {company.applicationLink && (
          <div className="mt-3.5 flex items-center gap-2">
            <a
              href={company.applicationLink}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs sm:text-sm font-bold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-xs"
            >
              <span>Fill Company Application Form</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      {/* EXPANDED DETAILS: DRIVE PROCESS, SPOC, AND IMPORTANT LINKS */}
      {isExpanded && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5 space-y-4 pt-2 border-t border-neutral-100 dark:border-neutral-800">
          {/* Eligibility & Selection Process Notes */}
          {(company.eligibility || company.driveScheduleNotes) && (
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 text-xs space-y-2">
              {company.eligibility && (
                <div>
                  <span className="font-bold text-neutral-800 dark:text-neutral-200">Eligibility Criteria: </span>
                  <span className="text-neutral-600 dark:text-neutral-300">{company.eligibility}</span>
                </div>
              )}
              {company.driveScheduleNotes && (
                <div>
                  <span className="font-bold text-neutral-800 dark:text-neutral-200">Drive Timeline & Rounds: </span>
                  <span className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {company.driveScheduleNotes}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* IMPORTANT LINKS BAR */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Important Placement Links & Documents
            </p>
            <div className="flex flex-wrap gap-2">
              {company.jobDescriptionLink && (
                <a
                  href={company.jobDescriptionLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-750 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  <span>Job Description (JD)</span>
                  <ExternalLink className="w-3 h-3 text-neutral-400" />
                </a>
              )}

              {company.pptLink && (
                <a
                  href={company.pptLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-750 transition-colors"
                >
                  <Presentation className="w-3.5 h-3.5 text-amber-500" />
                  <span>Pre-Placement Talk Deck</span>
                  <ExternalLink className="w-3 h-3 text-neutral-400" />
                </a>
              )}

              {company.websiteLink && (
                <a
                  href={company.websiteLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-750 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Company Website</span>
                  <ExternalLink className="w-3 h-3 text-neutral-400" />
                </a>
              )}
            </div>
          </div>

          {/* SPOC (SINGLE POINT OF CONTACT) CARD */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-neutral-50 to-neutral-100 dark:from-neutral-800/60 dark:to-neutral-800/30 border border-neutral-200 dark:border-neutral-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 flex items-center justify-center font-bold text-xs shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      SPOC (Single Point Of Contact)
                    </span>
                    <span className="text-[10px] text-neutral-500 font-medium">({company.spoc.role})</span>
                  </div>
                  <h5 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    {company.spoc.name}
                  </h5>
                  {company.spoc.roomOrLocation && (
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {company.spoc.roomOrLocation}
                    </p>
                  )}
                </div>
              </div>

              {/* Direct Contact Buttons */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                {company.spoc.phone && (
                  <>
                    <a
                      href={`tel:${company.spoc.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-colors"
                      title="Call SPOC"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{company.spoc.phone}</span>
                    </a>

                    <a
                      href={`https://wa.me/${company.spoc.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 transition-colors"
                      title="WhatsApp SPOC"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </a>
                  </>
                )}

                {company.spoc.email && (
                  <a
                    href={`mailto:${company.spoc.email}`}
                    className="p-1.5 rounded-xl bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-colors"
                    title={`Email ${company.spoc.email}`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
