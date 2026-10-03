import React, { useState } from 'react';
import { Phone, Mail, MapPin, Copy, Check } from 'lucide-react';
import { ImportantContact } from '../../types';

interface ContactCardProps {
  contact: ImportantContact;
}

export const ContactCard: React.FC<ContactCardProps> = ({ contact }) => {
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  const phoneNumbers = contact.phoneNumber
    ? contact.phoneNumber.split('/').map((p) => p.trim()).filter(Boolean)
    : [];

  const handleCopy = (num: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(num.replace(/\s+/g, ''));
    setCopiedNumber(num);
    setTimeout(() => setCopiedNumber(null), 1800);
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 transition-all duration-150 hover:border-neutral-300 dark:hover:border-neutral-700 shadow-2xs flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h4 className="text-base font-semibold text-neutral-950 dark:text-neutral-50 tracking-tight">
            {contact.name}
          </h4>
          <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 shrink-0">
            {contact.department}
          </span>
        </div>

        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
          {contact.designation}
        </p>

        {contact.office && (
          <div className="flex items-start gap-1.5 text-neutral-500 dark:text-neutral-400 text-[11px] mt-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-neutral-400" />
            <span className="leading-snug">{contact.office}</span>
          </div>
        )}
      </div>

      <div className="space-y-2 text-xs pt-3 mt-3 border-t border-neutral-100 dark:border-neutral-800">
        {/* Phone numbers list */}
        {phoneNumbers.map((phone) => (
          <div key={phone} className="flex items-center justify-between gap-2 text-neutral-800 dark:text-neutral-200">
            <div className="flex items-center gap-2 min-w-0">
              <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                className="hover:underline font-mono font-medium tabular-nums text-neutral-900 dark:text-neutral-100 truncate"
              >
                {phone}
              </a>
            </div>

            <button
              onClick={(e) => handleCopy(phone, e)}
              className="text-[11px] p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer shrink-0"
              title="Copy number"
            >
              {copiedNumber === phone ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        ))}

        {/* Email link if available */}
        {contact.email && (
          <div className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300 pt-0.5">
            <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <a
              href={`mailto:${contact.email}`}
              className="hover:underline truncate text-neutral-800 dark:text-neutral-200 text-[11px]"
            >
              {contact.email}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
