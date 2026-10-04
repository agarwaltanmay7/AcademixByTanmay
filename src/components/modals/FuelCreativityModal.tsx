import React, { useState } from 'react';
import { X, Copy, Check, Coffee, Heart, ExternalLink, Sparkles, Smartphone } from 'lucide-react';

interface FuelCreativityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FuelCreativityModal: React.FC<FuelCreativityModalProps> = ({
  isOpen,
  onClose
}) => {
  const [copied, setCopied] = useState(false);
  const upiId = '8433196390@superyes';
  const payeeName = 'TANMAY AGARWAL';
  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&cu=INR`;

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-neutral-950/60 backdrop-blur-md animate-in fade-in duration-200 pt-safe pb-safe"
      onClick={onClose}
    >
      <div
        className="bg-white/60 dark:bg-neutral-950/60 backdrop-blur-3xl border border-white/50 dark:border-neutral-800/80 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white flex items-center gap-1.5">
                Support AcademiX
                <Sparkles className="w-4 h-4 text-amber-500" />
              </h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Help cover cloud sync, hosting & campus updates by Tanmay
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto overscroll-contain">
          {/* QR Code Presentation Box */}
          <div className="bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-700/60 rounded-2xl p-4 text-center">
            <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 tracking-wide uppercase mb-3">
              Scan & Pay using any UPI App
            </p>

            {/* QR Image */}
            <div className="bg-white p-3 rounded-2xl shadow-xs inline-block mx-auto border border-neutral-100 dark:border-neutral-700">
              <img
                src="/tanmay-upi-qr.png"
                alt="Tanmay Agarwal UPI QR Code"
                className="w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-lg"
              />
            </div>

            {/* Beneficiary Details */}
            <div className="mt-3">
              <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                {payeeName}
              </h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono mt-0.5">
                Division E · MBA First Year
              </p>
            </div>

            {/* Copyable UPI ID Pill */}
            <div className="mt-3 flex items-center justify-between gap-2 p-2 px-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700">
              <div className="text-left min-w-0">
                <span className="text-[10px] text-neutral-400 block font-medium uppercase tracking-wider">
                  UPI ID
                </span>
                <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate block">
                  {upiId}
                </span>
              </div>

              <button
                onClick={handleCopy}
                className="px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 1-Tap Pay Link for Mobile Users */}
          <a
            href={upiLink}
            className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer min-h-[42px]"
          >
            <Smartphone className="w-4 h-4" />
            <span>Open in GPay / PhonePe / Paytm</span>
          </a>

          {/* Supported Apps */}
          <div className="text-center pt-1">
            <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
              Accepted on Google Pay · PhonePe · Paytm · BHIM · CRED
            </p>
          </div>

          {/* Creator Note */}
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center">
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Built with care for NMIMS Hyderabad batchmates. Your encouragement fuels late-night feature updates!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
