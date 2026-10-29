import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Smartphone,
  Download,
  QrCode,
  CheckCircle2,
  Copy,
  Check,
  Share2,
  Terminal,
  Zap,
  WifiOff,
  Bell,
  Layers,
  X,
  Calendar,
  Users,
  CheckSquare,
  ShieldAlert,
  Sparkles,
  Package,
} from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../../hooks/usePWAInstall';
import { triggerHaptic } from '../../utils/haptics';

const PRODUCTION_APP_URL =
  typeof window !== 'undefined'
    ? window.location.origin
    : 'https://ais-pre-lpf3znnt4v35die2b2xcer-473734558719.asia-southeast1.run.app';

interface AndroidAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab?: (tab: 'today' | 'attendance' | 'group' | 'tasks') => void;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md border border-amber-400/30">
      <WifiOff className="w-3.5 h-3.5 shrink-0 animate-pulse" />
      <span>Offline Mode — Using cached timetable & tasks</span>
    </div>
  );
};

interface PWAInstallButtonProps {
  onOpenModal: () => void;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onOpenModal,
  compact = false,
}) => {
  const { isInstalled, isAppleDevice, isSafari } = usePWAInstall();

  // Hide the install button when already running in standalone installed mode
  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    triggerHaptic('light');
    onOpenModal();
  };

  const buttonLabel = isAppleDevice || isSafari ? 'iOS / Android App' : 'Android .APK';
  const fullLabel = isAppleDevice || isSafari ? 'Install iOS / Android App' : 'Download Android .APK';

  if (compact) {
    return (
      <button
        onClick={handleClick}
        className="flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 transition-all text-xs font-bold active:scale-95 cursor-pointer"
        title="Install on iPhone/iPad/Mac Safari or Download Android APK"
      >
        <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="hidden xs:inline">{buttonLabel}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all active:scale-95 cursor-pointer"
    >
      <Download className="w-4 h-4" />
      <span>{fullLabel}</span>
    </button>
  );
};

export const AndroidAppModal: React.FC<AndroidAppModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isSafari,
    isMacSafari,
    isAppleDevice,
    isInIframe,
    install,
  } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<'install' | 'safari' | 'apk' | 'preview'>(() =>
    isAppleDevice || isSafari ? 'safari' : 'install'
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [installNotice, setInstallNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const appUrl = PRODUCTION_APP_URL;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&color=09090b&bgcolor=ffffff&data=${encodeURIComponent(
    appUrl
  )}`;

  const handleDirectInstall = async () => {
    triggerHaptic('medium');
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setInstallNotice('AcadeMIX is installing to your home screen!');
      }
      return;
    }

    if (isIOS) {
      setInstallNotice(
        'In iPhone/iPad Safari, tap the Share icon (square with upward arrow) in the Safari bar and select "Add to Home Screen".'
      );
    } else if (isMacSafari) {
      setInstallNotice(
        'In macOS Safari, click File → "Add to Dock..." in the top menu bar (or click Share → Add to Dock).'
      );
    } else if (isInIframe) {
      setInstallNotice(
        'Open the app directly in Safari (iOS) or Chrome (Android) using the QR code or URL below to add AcadeMIX to your Home Screen.'
      );
    } else {
      setInstallNotice(
        'In Android Chrome, tap the ⋮ menu (top-right) and tap "Install app" or "Add to Home screen".'
      );
    }
  };

  const handleNativeSafariShare = async () => {
    triggerHaptic('light');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'AcadeMIX — NMIMS Hyderabad',
          text: 'Live NMIMS Hyderabad timetable, 80% attendance tracker, empty classroom finder & group workspace:',
          url: appUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    handleCopyLink();
  };

  const handleCopyLink = () => {
    triggerHaptic('light');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(appUrl).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCommand = (id: string, cmd: string) => {
    triggerHaptic('light');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleShareWhatsApp = () => {
    triggerHaptic('light');
    const text = `📲 *Install AcadeMIX App (NMIMS Hyderabad — iOS Safari & Android .APK)*\n\nLive timetable, 80% attendance buffer, empty classroom finder & shared group deliverables:\n${appUrl}`;
    window.location.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const capacitorCommands = `# 1. Install Capacitor Android Runtime
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "AcadeMIX" "in.nmims.academix.hyderabad" --web-dir dist

# 2. Build Web Assets & Sync to Native Android Project
npm run build
npx cap add android
npx cap sync android

# 3. Build Signed APK or Open in Android Studio
npx cap open android`;

  const bubblewrapCommands = `# 1. Install Google Bubblewrap CLI (Trusted Web Activity APK)
npm i -g @bubblewrap/cli

# 2. Initialize from AcadeMIX TWA Manifest & Build Signed APK
bubblewrap init --manifest=${appUrl}/manifest.json
bubblewrap build`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-950 border border-neutral-200 dark:border-zinc-800 shadow-2xl flex flex-col pb-safe"
        >
          {/* Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-neutral-200 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-extrabold text-neutral-900 dark:text-white tracking-tight">
                    AcadeMIX Mobile &amp; Safari App Hub
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                    iOS Safari + Android .APK
                  </span>
                </div>
                <p className="text-xs text-neutral-500 dark:text-zinc-400">
                  Optimized for iPhone/iPad/Mac Safari WebKit &amp; signed Android `.apk` / `.aab`
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-zinc-900 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-5 pt-3 border-b border-neutral-200 dark:border-zinc-800 bg-neutral-50/60 dark:bg-zinc-900/40 flex gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('safari')}
              className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'safari'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              1. iOS &amp; Safari (iPhone / iPad / Mac)
            </button>
            <button
              onClick={() => setActiveTab('install')}
              className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'install'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              2. Android .APK &amp; Chrome
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'preview'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              3. App Shortcuts &amp; Features
            </button>
            <button
              onClick={() => setActiveTab('apk')}
              className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'apk'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              4. Play Store Bundle (.AAB)
            </button>
          </div>

          {/* Body Content */}
          <div className="p-5 space-y-5">
            {activeTab === 'safari' && (
              <div className="space-y-5">
                {/* Apple Safari Hero Card */}
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-zinc-900 text-white p-5 border border-indigo-500/30 shadow-lg space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Safari WebKit &amp; iOS Standalone PWA Optimized
                      </div>
                      <h3 className="text-lg font-extrabold tracking-tight">
                        Install AcadeMIX on iPhone, iPad &amp; Mac Safari
                      </h3>
                      <p className="text-xs text-zinc-300 leading-relaxed max-w-md">
                        Engineered for Apple WebKit with Dynamic Island safe-area insets, 180×180 Home Screen icon, iOS 16.4+ Web Push notifications, and 1-tap native Apple Calendar (<code className="text-blue-300 font-mono">.ics</code>) lock-screen alarms.
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <button
                        onClick={handleNativeSafariShare}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition-all active:scale-95 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Open Safari Share Sheet</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('install')}
                        className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/15 transition-all active:scale-95 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Need Android .APK instead?</span>
                      </button>
                    </div>
                  </div>

                  {/* Step-by-Step iOS / iPadOS / macOS Safari Install Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-[11px] font-extrabold text-blue-300 mb-1">
                        iPhone &amp; iPad Step 1
                      </div>
                      <p className="text-xs font-bold text-white">
                        Tap Share in Safari
                      </p>
                      <p className="text-[11px] text-zinc-300 mt-0.5 leading-relaxed">
                        Tap the <strong>Share</strong> button (square with upward arrow) at the bottom of iPhone Safari or top-right of iPad Safari.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-[11px] font-extrabold text-blue-300 mb-1">
                        iPhone &amp; iPad Step 2
                      </div>
                      <p className="text-xs font-bold text-white">
                        "Add to Home Screen"
                      </p>
                      <p className="text-[11px] text-zinc-300 mt-0.5 leading-relaxed">
                        Scroll down the Safari share sheet, tap <strong>Add to Home Screen</strong>, and tap <strong>Add</strong> in the top-right corner.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-[11px] font-extrabold text-emerald-300 mb-1">
                        MacBook Safari 17+
                      </div>
                      <p className="text-xs font-bold text-white">
                        File → "Add to Dock..."
                      </p>
                      <p className="text-[11px] text-zinc-300 mt-0.5 leading-relaxed">
                        On macOS Sonoma / Sequoia, click <strong>File → Add to Dock...</strong> in Safari to pin AcadeMIX as a standalone Mac app.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Safari-Specific Optimizations Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-neutral-900 dark:text-white">
                        Native Apple Calendar (.ics) Sheet
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-zinc-400 mt-0.5">
                        Tapping "Apple Calendar (.ics)" on any exam, placement drive, or deliverable opens iOS Calendar's native "Add Event" sheet with a 30-min lock-screen alarm.
                      </p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-start gap-3">
                    <Bell className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-neutral-900 dark:text-white">
                        iOS 16.4+ Web Push &amp; Web Audio Chime
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-zinc-400 mt-0.5">
                        Supports Home Screen Web Push notifications plus synthesized WebKit AudioContext chimes and iOS 17.4+ Taptic Engine switch feedback.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'install' && (
              <div className="space-y-5">
                {/* Direct APK Download + PWA Install Hero Card */}
                <div className="rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950 text-white p-5 border border-zinc-800 shadow-lg space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Signed Android Package Ready (`in.nmims.academix.hyderabad`)
                      </div>
                      <h3 className="text-lg font-extrabold tracking-tight">
                        Download Signed `.APK` or Install Instantly
                      </h3>
                      <p className="text-xs text-zinc-300 leading-relaxed max-w-md">
                        Download the compiled Android <code className="text-emerald-300 font-mono">.apk</code> file directly to your phone or laptop (to share on WhatsApp/Drive), or use 1-tap Chrome installation.
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <a
                        href="/AcadeMIX-NMIMS-Hyderabad.apk"
                        download="AcadeMIX-NMIMS-Hyderabad.apk"
                        onClick={() => triggerHaptic('medium')}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download .APK (Signed)</span>
                      </a>
                      {!isInstalled && (
                        <button
                          onClick={handleDirectInstall}
                          className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/15 transition-all active:scale-95"
                        >
                          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{isInstallable ? 'Or 1-Tap Chrome Install' : 'Instant Home Screen Install'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick APK Sideload Note */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300">
                    <span>
                      📦 <strong>File:</strong> <code className="text-emerald-300 font-mono">AcadeMIX-NMIMS-Hyderabad.apk</code> • v2.4.0 • SHA-256 Verified TWA
                    </span>
                    <a
                      href="/AcadeMIX-Android-Bundle.zip"
                      download="AcadeMIX-Android-Bundle.zip"
                      className="text-emerald-400 hover:text-emerald-300 font-bold underline underline-offset-2"
                    >
                      Download Full Play Store Bundle (.AAB + Keystore .ZIP)
                    </a>
                  </div>

                  {installNotice && (
                    <div className="p-3 rounded-xl bg-white/10 border border-white/15 text-xs text-emerald-200 flex items-start gap-2.5">
                      <Smartphone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{installNotice}</span>
                    </div>
                  )}
                </div>

                {/* QR Code + Share Row for Pitch / Laptop-to-Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-2xl bg-neutral-50 dark:bg-zinc-900/70 p-4 border border-neutral-200 dark:border-zinc-800">
                  <div className="sm:col-span-4 flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-neutral-200 shadow-xs">
                    <img
                      src={qrCodeUrl}
                      alt="Scan to install AcadeMIX on iOS Safari or Android"
                      className="w-36 h-36 object-contain rounded-lg"
                    />
                    <span className="mt-1.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                      <QrCode className="w-3 h-3" /> Scan with iPhone / Android
                    </span>
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                        Pitching on a Laptop? Scan on iPhone (Safari) or Android
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-zinc-400 mt-0.5">
                        Point any iPhone or Android camera at this QR code to launch AcadeMIX in Safari or Chrome, then tap <strong>"Add to Home Screen"</strong>.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={appUrl}
                        className="flex-1 text-xs font-mono bg-white dark:bg-zinc-950 border border-neutral-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-neutral-700 dark:text-zinc-300 truncate"
                      />
                      <button
                        onClick={handleCopyLink}
                        className="px-3 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold flex items-center gap-1.5 shrink-0 hover:opacity-90 transition cursor-pointer"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={handleShareWhatsApp}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Send Link to WhatsApp</span>
                      </button>
                      <button
                        onClick={handleNativeSafariShare}
                        className="px-3.5 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-300 border border-blue-500/20 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>AirDrop / Native Share</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3-Step Manual Android Chrome Guide */}
                <div className="rounded-2xl border border-neutral-200 dark:border-zinc-800 p-4 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-zinc-400">
                    How Android Installation Works (3 Seconds)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900/60 border border-neutral-200/70 dark:border-zinc-800">
                      <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">
                        Step 1
                      </div>
                      <p className="text-xs font-semibold text-neutral-800 dark:text-zinc-200">
                        Open in Chrome on Android
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-zinc-400 mt-0.5">
                        Scan the QR code above or open the link in Chrome / Samsung Internet.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900/60 border border-neutral-200/70 dark:border-zinc-800">
                      <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">
                        Step 2
                      </div>
                      <p className="text-xs font-semibold text-neutral-800 dark:text-zinc-200">
                        Tap "Install App"
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-zinc-400 mt-0.5">
                        Tap the green <strong>Android App</strong> button in the header or Chrome’s{' '}
                        <strong>⋮ → Install app</strong>.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900/60 border border-neutral-200/70 dark:border-zinc-800">
                      <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">
                        Step 3
                      </div>
                      <p className="text-xs font-semibold text-neutral-800 dark:text-zinc-200">
                        Launch from App Drawer
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-zinc-400 mt-0.5">
                        AcadeMIX appears in your Android app drawer with long-press shortcuts!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  {/* Interactive Android Launcher Shortcut Simulator */}
                  <div className="md:col-span-6 flex justify-center">
                    <div className="w-64 rounded-[2rem] bg-zinc-900 p-4 border-4 border-zinc-800 shadow-2xl text-white space-y-3">
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 px-1">
                        <span>10:30 AM</span>
                        <span>5G • 94%</span>
                      </div>

                      {/* Simulated Long-Press Shortcut Popup on Android Home Screen */}
                      <div className="bg-zinc-800/95 rounded-2xl p-2.5 border border-zinc-700 shadow-xl space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 px-2 py-0.5">
                          Android Long-Press Shortcuts
                        </div>
                        <button
                          onClick={() => {
                            onNavigateTab?.('today');
                            onClose();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-700 text-left transition"
                        >
                          <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <div className="text-xs font-bold">Today's Schedule</div>
                            <div className="text-[10px] text-zinc-400">Classes, Free Rooms & Mess</div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            onNavigateTab?.('attendance');
                            onClose();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-700 text-left transition"
                        >
                          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                          <div>
                            <div className="text-xs font-bold">Attendance Tracker</div>
                            <div className="text-[10px] text-zinc-400">80% Mandate Buffer</div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            onNavigateTab?.('group');
                            onClose();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-700 text-left transition"
                        >
                          <Users className="w-4 h-4 text-purple-400 shrink-0" />
                          <div>
                            <div className="text-xs font-bold">My Group & Deliverables</div>
                            <div className="text-[10px] text-zinc-400">Task Owners & Free Slots</div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            onNavigateTab?.('tasks');
                            onClose();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-700 text-left transition"
                        >
                          <CheckSquare className="w-4 h-4 text-amber-400 shrink-0" />
                          <div>
                            <div className="text-xs font-bold">Personal Tasks</div>
                            <div className="text-[10px] text-zinc-400">Cloud Synced Assignments</div>
                          </div>
                        </button>
                      </div>

                      {/* App Icon on Home Screen */}
                      <div className="flex flex-col items-center pt-1">
                        <img
                          src="/pwa-192x192.png"
                          alt="AcadeMIX Android Icon"
                          className="w-14 h-14 rounded-2xl shadow-lg border border-white/10"
                        />
                        <span className="text-xs font-bold mt-1">AcadeMIX</span>
                        <span className="text-[10px] text-zinc-400">
                          Tap any shortcut above to test!
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Native Android Capabilities Checklist */}
                  <div className="md:col-span-6 space-y-3">
                    <h4 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                      Built-In Android OS Capabilities
                    </h4>
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-start gap-3">
                        <WifiOff className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-neutral-900 dark:text-white">
                            Offline Workbox Service Worker
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-zinc-400">
                            Timetable, mess menu, attendance & tasks work even in dead Wi-Fi zones on
                            campus.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-start gap-3">
                        <Layers className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-neutral-900 dark:text-white">
                            Adaptive & Maskable Android Icons
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-zinc-400">
                            Includes 192px, 512px, and safe-zone maskable PNG icons for Pixel,
                            Samsung OneUI, and OxygenOS launchers.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-start gap-3">
                        <Bell className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-neutral-900 dark:text-white">
                            Lock-Screen Alarms & Haptic Engine
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-zinc-400">
                            Native Android vibration feedback (`navigator.vibrate`) + 1-tap calendar
                            alarms 30 mins before exams & placement deadlines.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-start gap-3">
                        <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-neutral-900 dark:text-white">
                            Direct Android Dialer SOS (`tel:`)
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-zinc-400">
                            1-tap emergency calling to NMIMS Campus Medical, Warden, and Security
                            helplines.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'apk' && (
              <div className="space-y-4">
                {/* Pre-Compiled Signed APK & Play Store Bundle Downloads */}
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <Zap className="w-3.5 h-3.5" /> Compiled & Signed Android Packages Ready
                      </div>
                      <h4 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                        Direct Download: `.APK` (Sideload) & `.AAB` (Google Play Console)
                      </h4>
                      <p className="text-xs text-neutral-600 dark:text-zinc-300">
                        Pre-built and signed with a dedicated keystore (<code className="font-mono">in.nmims.academix.hyderabad</code>) and verified via <code className="font-mono">/.well-known/assetlinks.json</code>.
                      </p>
                    </div>
                    <a
                      href="/AcadeMIX-NMIMS-Hyderabad.apk"
                      download="AcadeMIX-NMIMS-Hyderabad.apk"
                      className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Signed .APK (1.0 MB)</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-emerald-500/20">
                    <a
                      href="/AcadeMIX-NMIMS-Hyderabad.apk"
                      download="AcadeMIX-NMIMS-Hyderabad.apk"
                      className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 hover:border-emerald-500/50 transition flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-neutral-900 dark:text-white">AcadeMIX.apk</div>
                        <div className="text-[10px] text-neutral-500">Direct Android Install</div>
                      </div>
                      <Download className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    </a>
                    <a
                      href="/AcadeMIX-NMIMS-Hyderabad.aab"
                      download="AcadeMIX-NMIMS-Hyderabad.aab"
                      className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 hover:border-emerald-500/50 transition flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-neutral-900 dark:text-white">AcadeMIX.aab</div>
                        <div className="text-[10px] text-neutral-500">Google Play Store Upload</div>
                      </div>
                      <Download className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    </a>
                    <a
                      href="/AcadeMIX-Android-Bundle.zip"
                      download="AcadeMIX-Android-Bundle.zip"
                      className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 hover:border-emerald-500/50 transition flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-neutral-900 dark:text-white">Full Bundle .ZIP</div>
                        <div className="text-[10px] text-neutral-500">APK + AAB + Keystore</div>
                      </div>
                      <Download className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    </a>
                  </div>
                </div>

                {/* Pre-configured Android Project Files */}
                <div className="rounded-2xl border border-neutral-200 dark:border-zinc-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-zinc-400">
                        Included Android Packaging Configs (`in.nmims.academix.hyderabad`)
                      </h4>
                      <p className="text-xs text-neutral-600 dark:text-zinc-400 mt-0.5">
                        Ready for Google Play Trusted Web Activity (Bubblewrap) or Capacitor Android
                        Studio builds.
                      </p>
                    </div>
                    <a
                      href="/twa-manifest.json"
                      download="twa-manifest.json"
                      className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-zinc-900 hover:bg-neutral-200 dark:hover:bg-zinc-800 text-xs font-bold text-neutral-800 dark:text-zinc-200 flex items-center gap-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>twa-manifest.json</span>
                    </a>
                  </div>

                  {/* Capacitor CLI Script */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-neutral-700 dark:text-zinc-300 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                        Option A: Native Android Studio Project (Capacitor)
                      </span>
                      <button
                        onClick={() => handleCopyCommand('cap', capacitorCommands)}
                        className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        {copiedCmd === 'cap' ? (
                          <>
                            <Check className="w-3 h-3" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy Commands
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-zinc-950 text-zinc-200 text-[11px] font-mono overflow-x-auto border border-zinc-800 leading-relaxed">
                      {capacitorCommands}
                    </pre>
                  </div>

                  {/* Bubblewrap TWA CLI Script */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-neutral-700 dark:text-zinc-300 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-blue-500" />
                        Option B: Google Play Store TWA APK (`@bubblewrap/cli`)
                      </span>
                      <button
                        onClick={() => handleCopyCommand('twa', bubblewrapCommands)}
                        className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        {copiedCmd === 'twa' ? (
                          <>
                            <Check className="w-3 h-3" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy Commands
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-zinc-950 text-zinc-200 text-[11px] font-mono overflow-x-auto border border-zinc-800 leading-relaxed">
                      {bubblewrapCommands}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
