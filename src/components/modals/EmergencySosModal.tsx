import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  Siren,
  HeartPulse,
  ShieldAlert,
  X,
  Building2,
  UserCheck
} from 'lucide-react';
import { ImportantContact } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface EmergencySosModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts?: ImportantContact[];
}

interface EmergencyQuickNumber {
  id: string;
  title: string;
  subtitle: string;
  phone: string;
  displayPhone: string;
  category: 'medical' | 'security' | 'warden' | 'helpline';
}

const CORE_EMERGENCY_NUMBERS: EmergencyQuickNumber[] = [
  {
    id: 'sos-ambulance-1',
    title: 'Campus Ambulance (24x7)',
    subtitle: 'Driver Anjaneyulu · Immediate Medical Transport',
    phone: '8790656478',
    displayPhone: '87906 56478',
    category: 'medical'
  },
  {
    id: 'sos-ambulance-2',
    title: 'Backup Campus Ambulance',
    subtitle: 'Alternate Emergency Driver Line',
    phone: '9542308304',
    displayPhone: '95423 08304',
    category: 'medical'
  },
  {
    id: 'sos-health-center',
    title: 'Campus Health Center & Infirmary',
    subtitle: 'Staff Nurse Sunitha · On-Campus Medical Aid',
    phone: '9963756049',
    displayPhone: '99637 56049',
    category: 'medical'
  },
  {
    id: 'sos-security-gate',
    title: 'Security Gate 1 Control Room',
    subtitle: '24x7 Main Campus Security Desk',
    phone: '7347546314',
    displayPhone: '73475 46314',
    category: 'security'
  },
  {
    id: 'sos-admin-officer',
    title: 'Campus Admin Officer',
    subtitle: 'Mr. Bijan Mitra · Emergency Escalation',
    phone: '7980692214',
    displayPhone: '79806 92214',
    category: 'warden'
  },
  {
    id: 'sos-police',
    title: 'Jadcherla Police Station',
    subtitle: 'Local Law Enforcement & Campus Jurisdiction',
    phone: '08542257233',
    displayPhone: '08542-257233',
    category: 'security'
  },
  {
    id: 'sos-national-er',
    title: 'National Emergency Response (ERSS)',
    subtitle: 'Police · Fire · Medical Dispatch',
    phone: '112',
    displayPhone: '112',
    category: 'helpline'
  },
  {
    id: 'sos-anti-ragging',
    title: 'National Anti-Ragging Helpline',
    subtitle: '24x7 Toll-Free Student Safety Line',
    phone: '18001805522',
    displayPhone: '1800-180-5522',
    category: 'helpline'
  }
];

export const EmergencySosModal: React.FC<EmergencySosModalProps> = ({
  isOpen,
  onClose,
  contacts = []
}) => {
  // Also surface any hostel wardens or additional emergency contacts from directory
  const wardenContacts = contacts.filter((c) => {
    const d = `${c.designation} ${c.department}`.toLowerCase();
    return d.includes('warden') || d.includes('rector') || d.includes('hostel');
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 border border-rose-200 dark:border-rose-900/60 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90dvh] sm:max-h-[88vh] pb-safe flex flex-col"
          >
            {/* Urgent Red Header */}
            <div className="p-4 sm:p-5 sm:px-6 bg-rose-600 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <Siren className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-rose-100 font-semibold truncate">
                    NMIMS Hyderabad · 24x7 Direct Dial
                  </div>
                  <h2 className="text-base sm:text-xl font-bold tracking-tight font-display truncate">
                    Campus SOS &amp; Emergency Numbers
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Close SOS Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-5">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Tap any contact below to immediately place a direct phone call (<span className="font-mono font-semibold">tel:</span>) from your smartphone.
              </p>

              {/* Primary 1-Tap Emergency Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CORE_EMERGENCY_NUMBERS.map((item) => (
                  <a
                    key={item.id}
                    href={`tel:${item.phone}`}
                    onClick={() => triggerHaptic('medium')}
                    className="group p-4 rounded-2xl bg-neutral-50 hover:bg-rose-50/70 dark:bg-neutral-800/60 dark:hover:bg-rose-950/30 border border-neutral-200/80 hover:border-rose-300 dark:border-neutral-800 dark:hover:border-rose-800/70 flex items-center justify-between gap-3 transition-all"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-950 dark:text-white group-hover:text-rose-700 dark:group-hover:text-rose-300">
                        {item.category === 'medical' && (
                          <HeartPulse className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                        {item.category === 'security' && (
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        )}
                        {item.category === 'warden' && (
                          <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        )}
                        {item.category === 'helpline' && (
                          <Siren className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                        <span className="truncate">{item.title}</span>
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                      <div className="text-xs font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400 mt-1.5">
                        {item.displayPhone}
                      </div>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-rose-600 group-hover:bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs transition-colors">
                      <Phone className="w-4 h-4" />
                    </div>
                  </a>
                ))}
              </div>

              {/* Hostel Wardens & Additional Campus Safety Contacts */}
              {wardenContacts.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Hostel Wardens &amp; Residence Support</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {wardenContacts.slice(0, 6).map((w) => (
                      <a
                        key={w.id}
                        href={`tel:${w.phoneNumber.replace(/[^0-9+]/g, '')}`}
                        onClick={() => triggerHaptic('light')}
                        className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 hover:border-rose-300 dark:hover:border-rose-800 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
                            {w.name}
                          </div>
                          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                            {w.designation} · {w.office}
                          </div>
                          <div className="text-xs font-mono tabular-nums font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
                            {w.phoneNumber}
                          </div>
                        </div>

                        <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                          <Phone className="w-3.5 h-3.5" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200/70 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
              <span>SVKM's NMIMS Hyderabad Campus Safety Protocol</span>
              <button
                type="button"
                onClick={onClose}
                className="font-semibold text-neutral-800 dark:text-neutral-200 hover:underline cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
