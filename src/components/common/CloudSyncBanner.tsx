import React, { useState, useEffect } from 'react';
import { Cloud, CheckCircle2, RefreshCw, Smartphone, Laptop, UserCheck } from 'lucide-react';
import { accountSyncService, AccountSyncStatus } from '../../services/accountSyncService';
import { triggerHaptic } from '../../utils/haptics';

interface CloudSyncBannerProps {
  studentName?: string;
  nmimsEmail?: string;
  division?: string | null;
  group?: string | null;
  contextLabel?: string;
  onOpenAccountSettings?: () => void;
}

export const CloudSyncBanner: React.FC<CloudSyncBannerProps> = ({
  studentName,
  nmimsEmail,
  division,
  group,
  contextLabel = 'Personal Tasks & Attendance',
  onOpenAccountSettings
}) => {
  const [status, setStatus] = useState<AccountSyncStatus>(() => accountSyncService.getStatus());
  const [manualSyncing, setManualSyncing] = useState(false);

  useEffect(() => {
    const unsub = accountSyncService.subscribeStatus((st) => {
      setStatus(st);
    });
    return () => unsub();
  }, []);

  const handleSyncNow = async () => {
    triggerHaptic('medium');
    setManualSyncing(true);
    try {
      await accountSyncService.forcePullFromCloud();
      await accountSyncService.pushAccountState({
        email: nmimsEmail,
        division: division as any,
        group,
        studentName
      });
    } finally {
      setTimeout(() => setManualSyncing(false), 450);
    }
  };

  const isBusy = status.isSyncing || manualSyncing;
  const displayIdentity = nmimsEmail || status.linkedEmail || studentName || 'Student Profile';

  return (
    <div className="bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-blue-50/80 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-blue-950/30 border border-emerald-200/80 dark:border-emerald-900/60 rounded-2xl p-3 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5 sm:mt-0">
          <Cloud className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1">
              <span>Cross-Device Cloud Account Active</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300/50 dark:border-emerald-800/60">
              <Laptop className="w-2.5 h-2.5" />
              <span>↔</span>
              <Smartphone className="w-2.5 h-2.5" />
              <span>Laptop & Phone Sync</span>
            </span>
          </div>
          <p className="text-[11px] text-neutral-600 dark:text-neutral-300 truncate mt-0.5">
            <span className="font-semibold text-neutral-800 dark:text-neutral-100">
              {displayIdentity}
            </span>
            {division && group ? ` · Div ${division} (${group})` : ''} · {contextLabel} sync automatically across devices
            {status.lastSyncedAt ? ` · Last synced ${status.lastSyncedAt}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          onClick={handleSyncNow}
          disabled={isBusy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200/80 dark:border-neutral-700/80 text-[11px] font-semibold transition-all cursor-pointer active:scale-95 disabled:opacity-60 shadow-2xs"
          title="Pull latest tasks and attendance from cloud now"
        >
          <RefreshCw className={`w-3 h-3 text-emerald-600 dark:text-emerald-400 ${isBusy ? 'animate-spin' : ''}`} />
          <span>{isBusy ? 'Syncing...' : 'Sync Now'}</span>
        </button>

        {onOpenAccountSettings && (
          <button
            type="button"
            onClick={onOpenAccountSettings}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold transition-colors cursor-pointer"
            title="Manage Linked Account & Profile"
          >
            <UserCheck className="w-3 h-3" />
            <span>Account</span>
          </button>
        )}
      </div>
    </div>
  );
};
