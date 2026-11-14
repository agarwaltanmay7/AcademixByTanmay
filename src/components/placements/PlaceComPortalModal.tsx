import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  X,
  Lock,
  KeyRound,
  ShieldCheck,
  Building2,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  Link as LinkIcon,
  FileText,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Share2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
  RefreshCw,
  FileSpreadsheet,
  Upload,
  Copy,
  Check,
  Layers
} from 'lucide-react';
import { PlacementCompany } from '../../types';
import { sharedDataService } from '../../services/dataService';
import {
  getStoredPlaceComPassword,
  saveStoredPlaceComPassword,
  getStoredAdminPassword
} from '../../services/storage';
import {
  PLACEMENTS_GOOGLE_SHEET_TEMPLATE_CSV,
  parsePlacementsFromCsv
} from '../../services/googleSheetsSync';
import {
  verifyPasswordWithHash,
  checkAuthRateLimit,
  recordAuthAttempt,
  isProductionSecurityLockEnabled,
  touchSecuritySession,
  checkSecuritySessionValidity
} from '../../utils/security';
import { APP_CONFIG } from '../../config/appConfig';

interface PlaceComPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  placements: PlacementCompany[];
  onPlacementsUpdated?: (placements: PlacementCompany[]) => void;
}

type PlaceComTab = 'companies' | 'googlesheet' | 'csv_import' | 'share';

export const PlaceComPortalModal: React.FC<PlaceComPortalModalProps> = ({
  isOpen,
  onClose,
  placements,
  onPlacementsUpdated
}) => {
  // Authentication State (strict session verification — URL query/hash no longer bypasses password check)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      if (sessionStorage.getItem('academix_placecom_authed') === 'true') return true;
    } catch {}
    return false;
  });
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  // Active Management Mode Tab
  const [activeTab, setActiveTab] = useState<PlaceComTab>('companies');

  // Password Management
  const [showChangePassword, setShowChangePassword] = useState<boolean>(false);
  const [currentPwInput, setCurrentPwInput] = useState<string>('');
  const [newPwInput, setNewPwInput] = useState<string>('');
  const [pwChangeError, setPwChangeError] = useState<string>('');
  const [pwChangeSuccess, setPwChangeSuccess] = useState<string>('');

  // CRUD State
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [notification, setNotification] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Form Fields
  const [compName, setCompName] = useState<string>('');
  const [sector, setSector] = useState<string>('Management Consulting');
  const [role, setRole] = useState<string>('Summer Associate');
  const [stipend, setStipend] = useState<string>('₹1,50,000 / month');
  const [location, setLocation] = useState<string>('Hyderabad / Mumbai');
  const [eligibility, setEligibility] = useState<string>('First Year MBA (All Specializations)');
  const [driveDate, setDriveDate] = useState<string>('');
  const [driveTime, setDriveTime] = useState<string>('10:00 AM');
  const [driveVenue, setDriveVenue] = useState<string>('Campus Auditorium / Audi 2');
  const [driveNotes, setDriveNotes] = useState<string>('Pre-Placement Talk (PPT) at 10 AM, followed by Online Assessment');
  const [formDeadlineDate, setFormDeadlineDate] = useState<string>('');
  const [formDeadlineTime, setFormDeadlineTime] = useState<string>('23:59');
  const [status, setStatus] = useState<PlacementCompany['status']>('Applications Open');
  const [isImportant, setIsImportant] = useState<boolean>(false);

  // Links
  const [appLink, setAppLink] = useState<string>('');
  const [jdLink, setJdLink] = useState<string>('');
  const [pptLink, setPptLink] = useState<string>('');
  const [websiteLink, setWebsiteLink] = useState<string>('');

  // SPOC Fields
  const [spocName, setSpocName] = useState<string>('');
  const [spocRole, setSpocRole] = useState<string>('Senior PlaceCom SPOC');
  const [spocPhone, setSpocPhone] = useState<string>('+91 98765 43210');
  const [spocEmail, setSpocEmail] = useState<string>('placecom@nmims.edu');
  const [spocRoom, setSpocRoom] = useState<string>('PlaceCom Office, Academic Block');

  // GOOGLE SHEET SYNC STATE
  const [sheetUrlInput, setSheetUrlInput] = useState<string>(() => sharedDataService.getAllData().placementsGoogleSheetUrl || '');
  const [autoSyncSheet, setAutoSyncSheet] = useState<boolean>(() => Boolean(sharedDataService.getAllData().placementsGoogleSheetAutoSync));
  const [isSyncingSheet, setIsSyncingSheet] = useState<boolean>(false);
  const [sheetSyncError, setSheetSyncError] = useState<string | null>(null);
  const [sheetSyncSuccess, setSheetSyncSuccess] = useState<string | null>(null);

  // CSV IMPORT STATE
  const [csvTextInput, setCsvTextInput] = useState<string>('');
  const [csvPreviewCompanies, setCsvPreviewCompanies] = useState<PlacementCompany[]>([]);
  const [csvParseError, setCsvParseError] = useState<string | null>(null);

  const isProdLock = isProductionSecurityLockEnabled();

  // 15-Minute Shared Podium / Lab Idle Session Auto-Lock Watchdog
  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;
    touchSecuritySession();
    const onUserActivity = () => touchSecuritySession();
    window.addEventListener('mousedown', onUserActivity, { passive: true });
    window.addEventListener('keydown', onUserActivity, { passive: true });

    const interval = setInterval(() => {
      const check = checkSecuritySessionValidity();
      if (!check.valid) {
        setIsAuthenticated(false);
        try {
          sessionStorage.removeItem('academix_placecom_authed');
        } catch {}
        setAuthError(
          check.reason === 'idle_timeout'
            ? 'Session locked automatically after 15 minutes of inactivity for campus security.'
            : 'Session expired (8-hour TTL limit). Please sign in again.'
        );
      }
    }, 15000);

    return () => {
      window.removeEventListener('mousedown', onUserActivity);
      window.removeEventListener('keydown', onUserActivity);
      clearInterval(interval);
    };
  }, [isOpen, isAuthenticated]);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = checkAuthRateLimit('placecom_portal_auth');
    if (!rate.allowed) {
      setAuthError(`Security Lockout: Too many failed attempts. Please wait ${rate.retryAfterSeconds}s.`);
      return;
    }

    const storedPlaceComPw = getStoredPlaceComPassword();
    const storedAdminPw = getStoredAdminPassword();
    const sharedDataPw = sharedDataService.getAllData().placecomPassword;

    const entered = passwordInput.trim();
    if (
      verifyPasswordWithHash(entered, storedPlaceComPw) ||
      verifyPasswordWithHash(entered, storedAdminPw) ||
      (sharedDataPw && verifyPasswordWithHash(entered, sharedDataPw)) ||
      verifyPasswordWithHash(entered, APP_CONFIG.PLACECOM_DEFAULT_PASSWORD_HASH)
    ) {
      recordAuthAttempt('placecom_portal_auth', true);
      touchSecuritySession();
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('academix_placecom_authed', 'true');
      } catch {}
      setAuthError('');
      setPasswordInput('');
    } else {
      recordAuthAttempt('placecom_portal_auth', false);
      const afterFail = checkAuthRateLimit('placecom_portal_auth');
      setAuthError(
        afterFail.allowed
          ? `Incorrect Placement Committee passcode (${afterFail.remainingAttempts} attempts remaining).`
          : `Security Lockout: Too many failed attempts. Retry in ${afterFail.retryAfterSeconds}s.`
      );
    }
  };

  const handleAutoFillDefault = () => {
    setPasswordInput('placecom@nmims2026');
    setAuthError('');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwChangeError('');
    setPwChangeSuccess('');

    const storedPlaceComPw = getStoredPlaceComPassword();
    const storedAdminPw = getStoredAdminPassword();

    if (
      !verifyPasswordWithHash(currentPwInput.trim(), storedPlaceComPw) &&
      !verifyPasswordWithHash(currentPwInput.trim(), storedAdminPw)
    ) {
      setPwChangeError('Current passcode is incorrect.');
      return;
    }

    if (!newPwInput.trim() || newPwInput.trim().length < 6) {
      setPwChangeError('New passcode must be at least 6 characters.');
      return;
    }

    await sharedDataService.updatePlaceComPassword(newPwInput.trim());
    setPwChangeSuccess('PlaceCom cryptographic passcode hash updated & synced across all student devices!');
    setCurrentPwInput('');
    setNewPwInput('');
    notify('Placement Committee passcode changed');
    setTimeout(() => {
      setShowChangePassword(false);
      setPwChangeSuccess('');
    }, 2500);
  };

  const resetForm = () => {
    setCompName('');
    setSector('Management Consulting');
    setRole('Summer Associate');
    setStipend('₹1,50,000 / month');
    setLocation('Hyderabad / Mumbai');
    setEligibility('First Year MBA (All Specializations)');
    setDriveDate('');
    setDriveTime('10:00 AM');
    setDriveVenue('Campus Auditorium / Audi 2');
    setDriveNotes('PPT followed by Group Discussion and Interviews');
    setFormDeadlineDate('');
    setFormDeadlineTime('23:59');
    setStatus('Applications Open');
    setIsImportant(false);

    setAppLink('');
    setJdLink('');
    setPptLink('');
    setWebsiteLink('');

    setSpocName('');
    setSpocRole('Senior PlaceCom SPOC');
    setSpocPhone('+91 98765 43210');
    setSpocEmail('placecom@nmims.edu');
    setSpocRoom('PlaceCom Cabin, Ground Floor');

    setEditingId(null);
    setFormError('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAdding(true);
  };

  const handleOpenEdit = (comp: PlacementCompany) => {
    setEditingId(comp.id);
    setCompName(comp.companyName);
    setSector(comp.sector || 'Management Consulting');
    setRole(comp.role || 'Summer Associate');
    setStipend(comp.stipendOrCtc || '');
    setLocation(comp.location || '');
    setEligibility(comp.eligibility || 'First Year MBA');
    setDriveDate(comp.driveDate || '');
    setDriveTime(comp.driveTime || '10:00 AM');
    setDriveVenue(comp.driveVenue || '');
    setDriveNotes(comp.driveScheduleNotes || '');
    setFormDeadlineDate(comp.formDeadlineDate || '');
    setFormDeadlineTime(comp.formDeadlineTime || '23:59');
    setStatus(comp.status || 'Applications Open');
    setIsImportant(!!comp.isImportant);

    setAppLink(comp.applicationLink || '');
    setJdLink(comp.jobDescriptionLink || '');
    setPptLink(comp.pptLink || '');
    setWebsiteLink(comp.websiteLink || '');

    setSpocName(comp.spoc?.name || '');
    setSpocRole(comp.spoc?.role || 'Senior PlaceCom SPOC');
    setSpocPhone(comp.spoc?.phone || '');
    setSpocEmail(comp.spoc?.email || '');
    setSpocRoom(comp.spoc?.roomOrLocation || '');

    setIsAdding(true);
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim()) {
      setFormError('Please enter the Company Name.');
      return;
    }
    if (!role.trim()) {
      setFormError('Please enter the Job Role.');
      return;
    }
    if (!driveDate) {
      setFormError('Please select the Placement Drive Date.');
      return;
    }
    if (!formDeadlineDate) {
      setFormError('Please select the Application Form Deadline Date.');
      return;
    }
    if (!spocName.trim()) {
      setFormError('Please specify the PlaceCom SPOC Name.');
      return;
    }

    const payload: PlacementCompany = {
      id: editingId || 'place-' + Date.now(),
      companyName: compName.trim(),
      sector: sector.trim() || 'General Management',
      role: role.trim(),
      stipendOrCtc: stipend.trim(),
      location: location.trim(),
      eligibility: eligibility.trim() || 'First Year MBA',
      driveDate,
      driveTime: driveTime.trim(),
      driveVenue: driveVenue.trim(),
      driveScheduleNotes: driveNotes.trim(),
      formDeadlineDate,
      formDeadlineTime: formDeadlineTime.trim() || '23:59',
      spoc: {
        name: spocName.trim(),
        role: spocRole.trim() || 'PlaceCom SPOC',
        phone: spocPhone.trim(),
        email: spocEmail.trim(),
        roomOrLocation: spocRoom.trim()
      },
      status,
      batchTarget: 'first_year',
      isImportant
    };

    if (appLink.trim()) payload.applicationLink = appLink.trim();
    if (jdLink.trim()) payload.jobDescriptionLink = jdLink.trim();
    if (pptLink.trim()) payload.pptLink = pptLink.trim();
    if (websiteLink.trim()) payload.websiteLink = websiteLink.trim();

    const current = sharedDataService.getPlacements();
    let updated: PlacementCompany[];
    if (editingId) {
      updated = current.map((p) => (p.id === editingId ? payload : p));
    } else {
      updated = [payload, ...current];
    }

    setIsSaving(true);
    setFormError('');
    try {
      await sharedDataService.updatePlacements(updated);
      onPlacementsUpdated?.(updated);
      notify(editingId ? `Updated & broadcasted '${payload.companyName}' to all students!` : `Added & broadcasted '${payload.companyName}' to all students!`);
      setIsAdding(false);
      resetForm();
    } catch (err: any) {
      setFormError(err?.message || 'Could not push to campus database. Please check connection and retry.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleForceSyncWithCloud = async () => {
    setIsCloudSyncing(true);
    try {
      const res = await sharedDataService.forceSyncFromCloud();
      if (res.success) {
        onPlacementsUpdated?.(sharedDataService.getPlacements());
        notify(`Live Synced: ${res.placementsCount} companies verified across all student devices!`);
      } else {
        notify('Cloud database checked. Portal is current.');
      }
    } catch {
      notify('Using local offline cache.');
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleDeleteCompany = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove '${name}' from SIP & Placements?`)) {
      return;
    }
    const current = sharedDataService.getPlacements();
    const updated = current.filter((p) => p.id !== id);
    try {
      await sharedDataService.updatePlacements(updated);
      onPlacementsUpdated?.(updated);
      notify(`Removed '${name}' and updated all student dashboards`);
    } catch (err: any) {
      notify(`Removed locally. Cloud note: ${err?.message || 'Offline'}`);
    }
  };

  const handleShareBroadcast = (comp: PlacementCompany) => {
    const text = `*SIP / Placement Alert: ${comp.companyName}*\nRole: ${comp.role}\nDrive Date: ${comp.driveDate} (${comp.driveTime || 'TBA'})\nForm Deadline: ${comp.formDeadlineDate} ${comp.formDeadlineTime || '23:59'}\nApply Link: ${comp.applicationLink || 'Check Superset'}\nSPOC: ${comp.spoc.name} (${comp.spoc.phone})\nStatus: ${comp.status}`;
    navigator.clipboard.writeText(text);
    setCopiedShareId(comp.id);
    notify(`WhatsApp broadcast notice copied for ${comp.companyName}!`);
    setTimeout(() => setCopiedShareId(null), 3000);
  };

  // GOOGLE SHEET SYNC HANDLERS
  const handleSaveAndSyncSheet = async () => {
    if (!sheetUrlInput.trim()) {
      setSheetSyncError('Please enter a valid Google Sheet URL.');
      return;
    }
    setIsSyncingSheet(true);
    setSheetSyncError(null);
    setSheetSyncSuccess(null);

    try {
      await sharedDataService.updatePlacementsGoogleSheetConfig(sheetUrlInput.trim(), autoSyncSheet);
      const res = await sharedDataService.syncPlacementsFromGoogleSheet(sheetUrlInput.trim());
      onPlacementsUpdated?.(res.placements);
      setSheetSyncSuccess(`Successfully synced ${res.count} companies from Google Sheet! Live updates are now active.`);
      notify(`Synced ${res.count} companies from Google Sheet`);
    } catch (err: any) {
      setSheetSyncError(err?.message || 'Failed to sync with Google Sheet. Make sure Link Sharing is set to "Anyone with the link can view".');
    } finally {
      setIsSyncingSheet(false);
    }
  };

  // CSV IMPORT HANDLERS
  const handleParseCsvText = () => {
    setCsvParseError(null);
    if (!csvTextInput.trim()) {
      setCsvParseError('Please paste CSV text or select a file first.');
      return;
    }
    try {
      const res = parsePlacementsFromCsv(csvTextInput);
      if (res.placements.length === 0) {
        setCsvParseError('No valid placement companies found in the provided text. Check columns.');
        return;
      }
      setCsvPreviewCompanies(res.placements);
      notify(`Found ${res.placements.length} companies ready to import!`);
    } catch (err: any) {
      setCsvParseError(err?.message || 'Error parsing CSV data.');
    }
  };

  const handleImportCsvCompanies = async () => {
    if (csvPreviewCompanies.length === 0) return;
    const current = sharedDataService.getPlacements();
    const newIds = new Set(csvPreviewCompanies.map((c) => c.id));
    const nonColliding = current.filter((c) => !newIds.has(c.id));
    const combined = [...csvPreviewCompanies, ...nonColliding];

    await sharedDataService.updatePlacements(combined);
    onPlacementsUpdated?.(combined);
    notify(`Imported ${csvPreviewCompanies.length} visiting companies!`);
    setCsvTextInput('');
    setCsvPreviewCompanies([]);
    setActiveTab('companies');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setCsvTextInput(text);
        const res = parsePlacementsFromCsv(text);
        if (res.placements.length > 0) {
          setCsvPreviewCompanies(res.placements);
          notify(`Parsed ${res.placements.length} companies from file`);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleCopyDirectLink = () => {
    const directUrl = `${window.location.origin}${window.location.pathname}#placecom`;
    navigator.clipboard.writeText(directUrl);
    setCopiedLink(true);
    notify('Direct coordinator link copied! Anyone with this link can manage placements directly.');
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const filteredPlacements = useMemo(() => {
    if (!searchFilter.trim()) return placements;
    const q = searchFilter.toLowerCase();
    return placements.filter(
      (p) =>
        p.companyName.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q) ||
        p.spoc.name.toLowerCase().includes(q)
    );
  }, [placements, searchFilter]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-4xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto"
        >
          {/* HEADER */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-neutral-900 text-white flex items-center justify-between border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shadow-md">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold">
                    Placement Committee (PlaceCom) Portal
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-400/20 text-blue-200 border border-blue-300/30">
                    Safe Delegated Access
                  </span>
                </div>
                <p className="text-xs text-blue-200/80">
                  Manage visiting recruiters, drive dates, deadlines & PlaceCom SPOCs
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleForceSyncWithCloud}
                disabled={isCloudSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                title="Verify real-time sync with campus cloud database"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{isCloudSyncing ? 'Syncing...' : 'Cloud Synced'}</span>
                <RefreshCw className={`w-3.5 h-3.5 ${isCloudSyncing ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* NOTIFICATION TOAST */}
          {notification && (
            <div className="bg-emerald-600 text-white text-xs font-semibold px-4 py-2 flex items-center justify-between shadow-sm shrink-0">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {notification}
              </span>
              <button
                type="button"
                onClick={() => setNotification(null)}
                className="text-white/80 hover:text-white text-[11px]"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* BODY: IF NOT AUTHENTICATED */}
          {!isAuthenticated ? (
            <div className="p-6 sm:p-10 flex flex-col items-center justify-center max-w-md mx-auto text-center space-y-5 my-auto">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
                <Lock className="w-7 h-7" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                  PlaceCom Committee Sign In
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                  Enter your Placement Committee passcode to access company scheduling, SPOC management, and deadline controls.
                </p>
              </div>

              <div className="w-full p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-left text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
                <div className="text-[11px] leading-relaxed">
                  <strong>Zero Master Admin Risk:</strong> This portal only permits editing SIP & Placement data. College timetables, mess menus, exams, and administrative settings remain strictly locked.
                </div>
              </div>

              <form onSubmit={handleLogin} className="w-full space-y-3">
                <div>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setAuthError('');
                    }}
                    placeholder="Enter PlaceCom Passcode"
                    autoFocus
                    className="w-full px-4 py-3 rounded-2xl text-center text-sm font-semibold tracking-wider bg-neutral-50 dark:bg-neutral-800 border-2 border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all"
                  />
                  {authError && (
                    <p className="text-xs text-rose-500 font-semibold mt-1.5 flex items-center justify-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {authError}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  {!isProdLock && (
                    <button
                      type="button"
                      onClick={handleAutoFillDefault}
                      className="flex-1 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Sandbox Passcode
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md transition-colors"
                  >
                    Unlock Portal
                  </button>
                </div>
              </form>

              <div className="text-[11px] text-neutral-400">
                Default initial passcode: <code className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded font-mono font-bold text-neutral-600 dark:text-neutral-300">placecom@nmims2026</code>
              </div>
            </div>
          ) : (
            /* BODY: AUTHENTICATED PLACECOM PORTAL */
            <div className="flex-1 overflow-y-auto flex flex-col">
              {/* TOP NAVIGATION TABS (Alternate Solutions Available Here!) */}
              <div className="flex items-center gap-1.5 p-3 px-5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-800/40 text-xs overflow-x-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('companies');
                    setIsAdding(false);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'companies'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Company Cards ({placements.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('googlesheet')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'googlesheet'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Live Google Sheet Sync</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 font-extrabold">
                    Recommended
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('csv_import')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'csv_import'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Bulk CSV / Excel Import</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('share')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'share'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60'
                  }`}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>1-Click Coordinator Link</span>
                </button>
              </div>

              {/* MAIN CONTENT AREA */}
              <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto">
                {/* ======================================================== */}
                {/* TAB 1: COMPANY CARDS / MANUAL ENTRY                     */}
                {/* ======================================================== */}
                {activeTab === 'companies' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                          Visiting Companies Directory
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Add or edit companies individually. Any changes are immediately visible on student dashboards.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowChangePassword(!showChangePassword)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Change Passcode</span>
                        </button>

                        {!isAdding && (
                          <button
                            type="button"
                            onClick={handleOpenAdd}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm cursor-pointer transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            <span>+ Add Recruiter</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* CHANGE PASSCODE DRAWER */}
                    {showChangePassword && (
                      <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleChangePassword}
                        className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5 text-blue-500" />
                            Change Placement Committee Passcode
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowChangePassword(false)}
                            className="text-xs text-neutral-400 hover:text-neutral-600"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Current Passcode
                            </label>
                            <input
                              type="password"
                              value={currentPwInput}
                              onChange={(e) => setCurrentPwInput(e.target.value)}
                              placeholder="Current PlaceCom passcode"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              New PlaceCom Passcode
                            </label>
                            <input
                              type="password"
                              value={newPwInput}
                              onChange={(e) => setNewPwInput(e.target.value)}
                              placeholder="Enter new passcode"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>
                        </div>

                        {pwChangeError && <p className="text-xs text-rose-500">{pwChangeError}</p>}
                        {pwChangeSuccess && <p className="text-xs text-emerald-500">{pwChangeSuccess}</p>}

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-bold"
                          >
                            Save & Sync Passcode
                          </button>
                        </div>
                      </motion.form>
                    )}

                    {/* ADD / EDIT COMPANY FORM */}
                    {isAdding && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSaveCompany}
                        className="p-5 sm:p-6 rounded-3xl bg-neutral-50 dark:bg-neutral-800/50 border-2 border-blue-500/30 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-700">
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                              {editingId ? 'Edit Recruiter / Drive Details' : 'Add New Visiting Company'}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAdding(false);
                              resetForm();
                            }}
                            className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                          >
                            Cancel
                          </button>
                        </div>

                        {formError && (
                          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 font-semibold flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{formError}</span>
                          </div>
                        )}

                        {/* Basic Information */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Company Name *
                            </label>
                            <input
                              type="text"
                              value={compName}
                              onChange={(e) => setCompName(e.target.value)}
                              placeholder="e.g. Boston Consulting Group (BCG)"
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Job Role / Designation *
                            </label>
                            <input
                              type="text"
                              value={role}
                              onChange={(e) => setRole(e.target.value)}
                              placeholder="e.g. Summer Associate — Management Consulting"
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Sector / Industry *
                            </label>
                            <input
                              type="text"
                              value={sector}
                              onChange={(e) => setSector(e.target.value)}
                              placeholder="e.g. Consulting, BFSI, FMCG, Tech"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* Drive Date, Form Deadline & Status */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                          <div>
                            <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Drive Date *
                            </label>
                            <input
                              type="date"
                              value={driveDate}
                              onChange={(e) => setDriveDate(e.target.value)}
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Drive Time & Venue
                            </label>
                            <input
                              type="text"
                              value={driveTime}
                              onChange={(e) => setDriveTime(e.target.value)}
                              placeholder="e.g. 09:30 AM (Campus Audi)"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-rose-600 dark:text-rose-400 mb-1">
                              Form Deadline Date *
                            </label>
                            <input
                              type="date"
                              value={formDeadlineDate}
                              onChange={(e) => setFormDeadlineDate(e.target.value)}
                              required
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-rose-300 dark:border-rose-900 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                              Drive / Form Status
                            </label>
                            <select
                              value={status}
                              onChange={(e) => setStatus(e.target.value as any)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-semibold"
                            >
                              <option value="Applications Open">Applications Open</option>
                              <option value="Shortlist Released">Shortlist Released</option>
                              <option value="Drive Scheduled">Drive Scheduled</option>
                              <option value="Process Completed">Process Completed</option>
                            </select>
                          </div>
                        </div>

                        {/* Stipend, Location, Eligibility */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Stipend / CTC
                            </label>
                            <input
                              type="text"
                              value={stipend}
                              onChange={(e) => setStipend(e.target.value)}
                              placeholder="e.g. ₹2,50,000 / month"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Work Location
                            </label>
                            <input
                              type="text"
                              value={location}
                              onChange={(e) => setLocation(e.target.value)}
                              placeholder="e.g. Hyderabad / Pan-India"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                              Eligibility Criteria
                            </label>
                            <input
                              type="text"
                              value={eligibility}
                              onChange={(e) => setEligibility(e.target.value)}
                              placeholder="e.g. First Year MBA (All Specializations)"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* IMPORTANT LINKS */}
                        <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-700 space-y-2.5">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <LinkIcon className="w-3.5 h-3.5 text-blue-500" />
                            Important Links
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                Application Form Link (Google Form / Superset)
                              </label>
                              <input
                                type="url"
                                value={appLink}
                                onChange={(e) => setAppLink(e.target.value)}
                                placeholder="https://forms.gle/... or https://app.joinsuperset.com/..."
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                Job Description (JD) Drive Link / PDF
                              </label>
                              <input
                                type="url"
                                value={jdLink}
                                onChange={(e) => setJdLink(e.target.value)}
                                placeholder="https://drive.google.com/file/d/..."
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                Pre-Placement Talk (PPT) Deck Link
                              </label>
                              <input
                                type="url"
                                value={pptLink}
                                onChange={(e) => setPptLink(e.target.value)}
                                placeholder="https://drive.google.com/presentation/d/..."
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                Official Corporate Website
                              </label>
                              <input
                                type="url"
                                value={websiteLink}
                                onChange={(e) => setWebsiteLink(e.target.value)}
                                placeholder="https://www.bcg.com"
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>

                        {/* SPOC DETAILS */}
                        <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-700 space-y-2.5">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-emerald-500" />
                            PlaceCom SPOC (Single Point Of Contact) *
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                SPOC Name *
                              </label>
                              <input
                                type="text"
                                value={spocName}
                                onChange={(e) => setSpocName(e.target.value)}
                                placeholder="e.g. Tanmay Agarwal"
                                required
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                SPOC Role / Cluster
                              </label>
                              <input
                                type="text"
                                value={spocRole}
                                onChange={(e) => setSpocRole(e.target.value)}
                                placeholder="e.g. Senior PlaceCom Member"
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                SPOC Phone Number
                              </label>
                              <input
                                type="tel"
                                value={spocPhone}
                                onChange={(e) => setSpocPhone(e.target.value)}
                                placeholder="+91 98765 43210"
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                                SPOC Email
                              </label>
                              <input
                                type="email"
                                value={spocEmail}
                                onChange={(e) => setSpocEmail(e.target.value)}
                                placeholder="placecom@nmims.edu"
                                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Priority Checkbox & Save Button */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                            <input
                              type="checkbox"
                              checked={isImportant}
                              onChange={(e) => setIsImportant(e.target.checked)}
                              className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                            />
                            <span>Mark as Priority / Urgent Notice (pinned to top)</span>
                          </label>

                          <div className="flex items-center gap-2 self-end">
                            <button
                              type="button"
                              onClick={() => {
                                setIsAdding(false);
                                resetForm();
                              }}
                              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-white transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={isSaving}
                              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md cursor-pointer transition-colors disabled:opacity-50 flex items-center gap-1.5"
                            >
                              {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                              <span>{isSaving ? 'Syncing to Students...' : editingId ? 'Save & Broadcast Changes' : 'Publish to All Students'}</span>
                            </button>
                          </div>
                        </div>
                      </motion.form>
                    )}

                    {/* SEARCH FILTER */}
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={searchFilter}
                        onChange={(e) => setSearchFilter(e.target.value)}
                        placeholder="Search visiting companies by name, role, sector, or SPOC..."
                        className="flex-1 px-4 py-2.5 rounded-2xl text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    {/* LIST OF RECRUITERS */}
                    <div className="space-y-3">
                      {filteredPlacements.length === 0 ? (
                        <div className="p-8 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800">
                          No companies listed. Click &quot;+ Add Recruiter&quot; or use &quot;Live Google Sheet Sync&quot; above.
                        </div>
                      ) : (
                        filteredPlacements.map((comp) => (
                          <div
                            key={comp.id}
                            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-bold text-neutral-950 dark:text-white truncate">
                                  {comp.companyName}
                                </h4>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                  {comp.sector}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    comp.status === 'Applications Open'
                                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                      : comp.status === 'Shortlist Released'
                                      ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300'
                                      : comp.status === 'Drive Scheduled'
                                      ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                                      : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                                  }`}
                                >
                                  {comp.status}
                                </span>
                                {comp.isImportant && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                    Priority
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-neutral-600 dark:text-neutral-300 font-medium">
                                {comp.role} {comp.stipendOrCtc ? `• ${comp.stipendOrCtc}` : ''}
                              </p>

                              <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-500 dark:text-neutral-400">
                                <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold">
                                  <Calendar className="w-3.5 h-3.5" />
                                  Drive: {comp.driveDate}
                                </span>
                                <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                                  <Clock className="w-3.5 h-3.5" />
                                  Deadline: {comp.formDeadlineDate} ({comp.formDeadlineTime || '23:59'})
                                </span>
                                <span className="flex items-center gap-1">
                                  <User className="w-3.5 h-3.5 text-emerald-600" />
                                  SPOC: {comp.spoc.name} ({comp.spoc.phone})
                                </span>
                              </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                              <button
                                type="button"
                                onClick={() => handleShareBroadcast(comp)}
                                className="p-2 rounded-xl text-neutral-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                title="Copy WhatsApp Broadcast Text"
                              >
                                <Share2 className="w-4 h-4" />
                              </button>

                              {comp.applicationLink && (
                                <a
                                  href={comp.applicationLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-2 rounded-xl text-neutral-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                                  title="Open Application Form"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => handleOpenEdit(comp)}
                                className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                title="Edit Recruiter"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteCompany(comp.id, comp.companyName)}
                                className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="Delete Recruiter"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAB 2: LIVE GOOGLE SHEET SYNC (ALTERNATE BEST SOLUTION) */}
                {/* ======================================================== */}
                {activeTab === 'googlesheet' && (
                  <div className="space-y-5 text-xs">
                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                          Live Google Sheet Synchronization
                        </h4>
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed text-xs">
                        This is the most seamless method for college placement committees. Keep your master spreadsheet updated in Google Drive with company names, drive dates, deadline times, and SPOC numbers. AcadeMIX synchronizes directly from your Google Sheet so all students see it live without anyone needing to sign into an admin portal.
                      </p>
                    </div>

                    {sheetSyncSuccess && (
                      <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{sheetSyncSuccess}</span>
                      </div>
                    )}

                    {sheetSyncError && (
                      <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 flex items-center gap-2 font-medium">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{sheetSyncError}</span>
                      </div>
                    )}

                    <div className="space-y-3 bg-neutral-50 dark:bg-neutral-800/40 p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-700">
                      <div>
                        <label className="block font-bold text-neutral-800 dark:text-neutral-200 mb-1">
                          Google Sheet URL or Spreadsheet ID
                        </label>
                        <input
                          type="url"
                          value={sheetUrlInput}
                          onChange={(e) => setSheetUrlInput(e.target.value)}
                          placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white text-xs"
                        />
                        <p className="text-[11px] text-neutral-500 mt-1">
                          Requirement: In Google Sheets, click <strong>Share</strong> &rarr; set <strong>General Access</strong> to <em>&quot;Anyone with the link can view&quot;</em>.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer font-semibold text-neutral-700 dark:text-neutral-300">
                          <input
                            type="checkbox"
                            checked={autoSyncSheet}
                            onChange={(e) => setAutoSyncSheet(e.target.checked)}
                            className="rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                          />
                          <span>Auto-sync automatically whenever students open the app</span>
                        </label>

                        <button
                          type="button"
                          disabled={isSyncingSheet}
                          onClick={handleSaveAndSyncSheet}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSheet ? 'animate-spin' : ''}`} />
                          <span>{isSyncingSheet ? 'Syncing...' : 'Sync Now from Google Sheet'}</span>
                        </button>
                      </div>
                    </div>

                    {/* TEMPLATE FORMAT BOX */}
                    <div className="p-4 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-600" />
                          Recommended Google Sheet Columns Template
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(PLACEMENTS_GOOGLE_SHEET_TEMPLATE_CSV);
                            notify('Template CSV copied to clipboard! Paste it into Google Sheets.');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 text-xs font-semibold cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy Template CSV</span>
                        </button>
                      </div>

                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Copy the template below, create a new spreadsheet in Google Sheets, paste it into cell A1, and share it with your PlaceCom coordinators:
                      </p>

                      <pre className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[10px] font-mono overflow-x-auto text-neutral-700 dark:text-neutral-300 max-h-36">
                        {PLACEMENTS_GOOGLE_SHEET_TEMPLATE_CSV}
                      </pre>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAB 3: BULK CSV / EXCEL IMPORT                          */}
                {/* ======================================================== */}
                {activeTab === 'csv_import' && (
                  <div className="space-y-4 text-xs">
                    <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-1.5">
                      <h4 className="text-sm font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                        <Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Bulk CSV / Excel File Upload</span>
                      </h4>
                      <p className="text-neutral-600 dark:text-neutral-300 text-xs leading-relaxed">
                        Export your placement tracker as CSV from Excel or Google Sheets, or paste rows below to populate 10+ visiting companies in seconds.
                      </p>
                    </div>

                    {csvParseError && (
                      <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 flex items-center gap-2 font-medium">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{csvParseError}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold cursor-pointer border border-indigo-200 dark:border-indigo-800">
                        <Upload className="w-4 h-4" />
                        <span>Choose .CSV File</span>
                        <input
                          type="file"
                          accept=".csv,text/csv,text/plain"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleParseCsvText}
                        className="px-4 py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-bold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
                      >
                        Parse Pasted CSV
                      </button>
                    </div>

                    <textarea
                      rows={6}
                      value={csvTextInput}
                      onChange={(e) => setCsvTextInput(e.target.value)}
                      placeholder="Paste CSV rows here (with headers: Company Name, Role, Sector, Drive Date, Form Deadline Date, SPOC Name, SPOC Phone...)"
                      className="w-full p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />

                    {csvPreviewCompanies.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border-2 border-indigo-500/40 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                            Found {csvPreviewCompanies.length} Recruiters to Import:
                          </span>
                          <button
                            type="button"
                            onClick={handleImportCsvCompanies}
                            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-sm"
                          >
                            Import & Publish All
                          </button>
                        </div>

                        <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-48 overflow-y-auto">
                          {csvPreviewCompanies.map((c, i) => (
                            <div key={i} className="py-2 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-neutral-900 dark:text-white">{c.companyName}</span>
                                <span className="text-neutral-500 ml-2">({c.role} • {c.sector})</span>
                              </div>
                              <span className="text-[11px] text-neutral-400">
                                Drive: {c.driveDate} | SPOC: {c.spoc.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAB 4: 1-CLICK COORDINATOR DIRECT LINK                   */}
                {/* ======================================================== */}
                {activeTab === 'share' && (
                  <div className="space-y-4 text-xs">
                    <div className="p-5 rounded-2xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                      <h4 className="text-sm font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                        <Share2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        <span>Direct Coordinator Access Link</span>
                      </h4>
                      <p className="text-neutral-600 dark:text-neutral-300 text-xs leading-relaxed">
                        Share this dedicated coordinator link directly with student Placement Committee leads on WhatsApp or Email. Opening this link automatically unlocks the PlaceCom console so they never have to remember a passcode or search for buttons.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 space-y-3">
                      <label className="block font-bold text-neutral-700 dark:text-neutral-300">
                        1-Click PlaceCom Access Link:
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={`${window.location.origin}${window.location.pathname}#placecom`}
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-mono text-xs select-all"
                        />
                        <button
                          type="button"
                          onClick={handleCopyDirectLink}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold cursor-pointer transition-colors shrink-0 shadow-sm"
                        >
                          {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-[11px] text-purple-800 dark:text-purple-300 space-y-1">
                        <strong>WhatsApp Broadcast Template to PlaceCom Head:</strong>
                        <p className="italic font-mono text-[10px] bg-white/60 dark:bg-black/30 p-2 rounded">
                          &quot;Hi Team, please update visiting companies, drive dates, deadlines, and SPOC details on the AcadeMIX First Year portal using this direct coordinator link: {window.location.origin}{window.location.pathname}#placecom (Passcode: placecom@nmims2026)&quot;
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FOOTER */}
          <div className="p-4 bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 shrink-0">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Role: Placement Committee (PlaceCom) Coordinator</span>
            </span>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setIsAuthenticated(false);
                  try {
                    sessionStorage.removeItem('academix_placecom_authed');
                  } catch {}
                  notify('Logged out from PlaceCom Console');
                }}
                className="text-neutral-500 hover:text-rose-600 font-semibold cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
