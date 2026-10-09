import React, { useState } from 'react';
import { BookOpen, Phone, ExternalLink, Search, Siren, ShieldAlert, HeartPulse } from 'lucide-react';
import { ImportantContact, PortalLink } from '../../types';
import { ContactCard } from '../cards/ContactCard';
import { PortalCard } from '../cards/PortalCard';
import { StudyMaterialCard } from '../cards/StudyMaterialCard';

interface DirectoryViewProps {
  contacts: ImportantContact[];
  portals: PortalLink[];
  studyMaterialDriveUrl: string;
}

const CATEGORIES = [
  'All',
  'Administration',
  'Medical & Ambulance',
  'Security & Emergency',
  'Anti-Ragging & Safety',
  'Hostel & Wardens',
  'IT Support',
  'Maintenance',
  'Drivers & Transport'
] as const;

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  contacts,
  portals,
  studyMaterialDriveUrl
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const matchesCategory = (contact: ImportantContact, category: string): boolean => {
    if (category === 'All') return true;
    const dep = contact.department.toLowerCase();
    const des = contact.designation.toLowerCase();
    const name = contact.name.toLowerCase();

    if (category === 'Medical & Ambulance') {
      return dep.includes('medical') || des.includes('ambulance') || des.includes('doctor') || des.includes('nurse') || des.includes('hospital') || dep.includes('health') || name.includes('ambulance');
    }
    if (category === 'Security & Emergency') {
      return dep.includes('security') || dep.includes('fire') || des.includes('police') || des.includes('security') || des.includes('fire') || des.includes('emergency') || name.includes('police');
    }
    if (category === 'Anti-Ragging & Safety') {
      return des.includes('anti-ragging') || dep.includes('anti-ragging') || des.includes('icc') || des.includes('harassment') || des.includes('grievance') || des.includes('women') || des.includes('she teams') || des.includes('wellness') || des.includes('counseling') || name.includes('anti-ragging');
    }
    if (category === 'Hostel & Wardens') {
      return dep.includes('hostel') || des.includes('warden') || des.includes('rector') || des.includes('housekeeping');
    }
    if (category === 'Maintenance') {
      return dep.includes('maintenance') || des.includes('electrician') || des.includes('plumber') || des.includes('carpenter') || des.includes('hvac') || des.includes('engineering');
    }
    if (category === 'Drivers & Transport') {
      return dep.includes('driver') || dep.includes('transport') || des.includes('driver') || des.includes('ev') || des.includes('fleet');
    }
    if (category === 'IT Support') {
      return dep.includes('it') || des.includes('it') || des.includes('network') || des.includes('systems engineer');
    }
    if (category === 'Administration') {
      return dep.includes('administration') || dep.includes('academic') || dep.includes('examination') || des.includes('director') || des.includes('chairperson') || des.includes('reception') || des.includes('accounts') || des.includes('crc') || des.includes('placement') || des.includes('secretariat') || des.includes('admin');
    }
    return true;
  };

  const filteredContacts = contacts.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      c.name.toLowerCase().includes(q) ||
      c.designation.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q) ||
      c.office.toLowerCase().includes(q) ||
      c.phoneNumber.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q));

    return matchesSearch && matchesCategory(c, selectedCategory);
  });

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* 1. STUDY MATERIAL PROMINENT CARD */}
      <StudyMaterialCard driveUrl={studyMaterialDriveUrl} />

      {/* 2. STUDENT PORTALS */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
            College Portals & ERP Links
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Single-click access to all SVKM NMIMS administrative portals
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {portals.map((portal) => (
            <PortalCard key={portal.id} portal={portal} />
          ))}
        </div>
      </div>

      {/* 3. IMPORTANT CONTACTS DIRECTORY */}
      <div>
        {/* Emergency Quick-Dial Top Banner */}
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-4 sm:p-5 mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
              <HeartPulse className="w-4 h-4 text-rose-600 animate-pulse" />
              <span>24x7 Campus Emergency Quick Dial</span>
            </div>
            <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
              Immediate Assistance
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 text-xs">
            {/* Ambulance */}
            <a
              href="tel:8790656478"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-rose-100 dark:border-rose-900/40 text-neutral-900 dark:text-neutral-100 hover:border-rose-300 transition-colors shadow-2xs"
            >
              <div>
                <span className="font-semibold block">Campus Ambulance (Anjaneyulu)</span>
                <span className="text-[11px] text-neutral-500 font-mono">8790656478 / 9542308304</span>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            {/* Campus Health Center */}
            <a
              href="tel:9963756049"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-rose-100 dark:border-rose-900/40 text-neutral-900 dark:text-neutral-100 hover:border-rose-300 transition-colors shadow-2xs"
            >
              <div>
                <span className="font-semibold block">Campus Health Center (Nurse Sunitha)</span>
                <span className="text-[11px] text-neutral-500 font-mono">9963756049</span>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            {/* Security Control Room */}
            <a
              href="tel:7347546314"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-rose-100 dark:border-rose-900/40 text-neutral-900 dark:text-neutral-100 hover:border-rose-300 transition-colors shadow-2xs"
            >
              <div>
                <span className="font-semibold block">Security Gate 1 Control Room</span>
                <span className="text-[11px] text-neutral-500 font-mono">7347546314</span>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            {/* Campus Admin Officer */}
            <a
              href="tel:7980692214"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-rose-100 dark:border-rose-900/40 text-neutral-900 dark:text-neutral-100 hover:border-rose-300 transition-colors shadow-2xs"
            >
              <div>
                <span className="font-semibold block">Campus Admin Officer (Mr. Bijan Mitra)</span>
                <span className="text-[11px] text-neutral-500 font-mono">7980692214</span>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            {/* Anti-Ragging Helpline */}
            <a
              href="tel:18001805522"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-rose-100 dark:border-rose-900/40 text-neutral-900 dark:text-neutral-100 hover:border-rose-300 transition-colors shadow-2xs"
            >
              <div>
                <span className="font-semibold block">National Anti-Ragging Helpline</span>
                <span className="text-[11px] text-neutral-500 font-mono">1800-180-5522 (Toll Free)</span>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>

            {/* Police Station */}
            <a
              href="tel:08542257233"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-rose-100 dark:border-rose-900/40 text-neutral-900 dark:text-neutral-100 hover:border-rose-300 transition-colors shadow-2xs"
            >
              <div>
                <span className="font-semibold block">Jadcherla Police Station / ERSS</span>
                <span className="text-[11px] text-neutral-500 font-mono">08542-257233 / 112</span>
              </div>
              <Phone className="w-4 h-4 text-rose-600 shrink-0" />
            </a>
          </div>
        </div>

        {/* Header + Search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Campus Administration & Emergency Contacts
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Official SVKM NMIMS Hyderabad contacts from the campus emergency directory
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by name, role, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-400 shadow-2xs"
            />
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex space-x-1.5 overflow-x-auto no-scrollbar pb-1 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer min-h-[34px] flex items-center ${
                selectedCategory === cat
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-semibold shadow-2xs'
                  : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Contacts Grid */}
        {filteredContacts.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-12 text-center text-xs text-neutral-500">
            No contacts match "{searchQuery}".
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {filteredContacts.map((contact) => (
              <ContactCard key={contact.id} contact={contact} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
