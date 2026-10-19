import React from 'react';

interface NmimsLogoProps {
  className?: string;
  /** Whether to show a subtle light badge container so the transparent crest stays crisp in dark mode */
  withBadge?: boolean;
}

/**
 * Official SVKM's NMIMS (Deemed to be UNIVERSITY) Crest Logo
 */
export const NmimsLogo: React.FC<NmimsLogoProps> = ({
  className = 'w-10 h-10',
  withBadge = true
}) => {
  if (withBadge) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-white dark:bg-white/95 p-1 shadow-2xs border border-neutral-200/80 dark:border-white/20 shrink-0 select-none ${className}`}
      >
        <img
          src="/nmims-logo.svg"
          alt="SVKM's NMIMS Deemed to be University Logo"
          className="w-full h-full object-contain"
          loading="eager"
        />
      </div>
    );
  }

  return (
    <img
      src="/nmims-logo.svg"
      alt="SVKM's NMIMS Deemed to be University Logo"
      className={`object-contain shrink-0 select-none ${className}`}
      loading="eager"
    />
  );
};
