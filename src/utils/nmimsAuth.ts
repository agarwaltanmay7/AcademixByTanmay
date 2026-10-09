import { OFFICIAL_NMIMS_ROSTER } from '../data/officialNmimsRoster';

/**
 * NMIMS Institutional Email Authentication & Domain Guardrails
 * Validates official NMIMS institutional domains (@nmims.edu and @nmims.in)
 */

export const NMIMS_ALLOWED_DOMAINS = ['@nmims.edu', '@nmims.in'];

/**
 * Checks if an email address belongs to authorized NMIMS students or faculty
 */
export function isNmimsEmail(email: string | null | undefined): boolean {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim().toLowerCase();

  // Developer / Administrator bypass
  if (clean === 'agarwaltanmay7@gmail.com') return true;

  // Direct domain matches
  if (clean.endsWith('@nmims.edu') || clean.endsWith('@nmims.in')) return true;

  // Subdomain matches (e.g. @sbm.nmims.edu, @hyd.nmims.edu, @student.nmims.in)
  if (clean.includes('@') && (clean.endsWith('.nmims.edu') || clean.endsWith('.nmims.in'))) {
    return true;
  }

  return false;
}

/**
 * Extracts a formatted full name from an institutional email address
 * e.g. "tanmay.agarwal@nmims.edu" -> "Tanmay Agarwal"
 * e.g. "priya_kulkarni@nmims.in" -> "Priya Kulkarni"
 */
export function extractNameFromNmimsEmail(email: string | null | undefined): string {
  if (!email || !email.includes('@')) return '';
  const prefix = email.split('@')[0].trim();
  
  // Split on dots, underscores, dashes
  const parts = prefix.split(/[._-]/).filter((p) => p.length > 0 && isNaN(Number(p)));
  if (parts.length > 0) {
    return parts
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  }
  return prefix;
}

/**
 * Determines likely role based on email patterns (faculty vs student)
 */
export function detectRoleFromEmail(email: string | null | undefined): 'student' | 'faculty' {
  if (!email) return 'student';
  const clean = email.toLowerCase();
  if (
    clean.includes('prof') ||
    clean.includes('faculty') ||
    clean.includes('director') ||
    clean.includes('dean') ||
    clean.includes('chair') ||
    clean.includes('staff')
  ) {
    return 'faculty';
  }
  return 'student';
}

/**
 * Validates email against the NMIMS domain and authorized roster whitelist.
 * Returns authorization status, user metadata (if available in roster), and specific error reason.
 */
export function validateNmimsEmailWithRoster(
  email: string | null | undefined,
  whitelist?: Array<string | { email: string; name?: string; role?: 'student' | 'faculty'; division?: string }> | null
): {
  authorized: boolean;
  reason?: string;
  matchedRecord?: { email: string; name?: string; role?: 'student' | 'faculty'; division?: string };
} {
  if (!email || typeof email !== 'string') {
    return { authorized: false, reason: 'Please enter your email address.' };
  }

  const clean = email.trim().toLowerCase();

  // Developer / Administrator bypass
  if (clean === 'agarwaltanmay7@gmail.com') {
    return {
      authorized: true,
      matchedRecord: {
        email: clean,
        name: 'Tanmay Agarwal',
        role: 'student',
        division: 'E'
      }
    };
  }

  // Domain check: Must end in @nmims.in or @nmims.edu
  if (!isNmimsEmail(clean)) {
    return {
      authorized: false,
      reason: 'Access Denied: Only official NMIMS addresses ending in @nmims.in or @nmims.edu are permitted.'
    };
  }

  // Strict Roster Enforcement: Use active uploaded roster, or fallback to official baseline roster
  const activeList = (whitelist && whitelist.length > 0) ? whitelist : OFFICIAL_NMIMS_ROSTER;
  const match = activeList.find((item) => {
    const emailStr = typeof item === 'string' ? item : item.email;
    return emailStr.trim().toLowerCase() === clean;
  });

  if (!match) {
    return {
      authorized: false,
      reason: `Access Denied: "${clean}" is not found in the official NMIMS authorized roster. Only enrolled students and faculty on the roster can access AcadeMIX.`
    };
  }

  return {
    authorized: true,
    matchedRecord: typeof match === 'string' ? { email: clean } : match
  };
}

