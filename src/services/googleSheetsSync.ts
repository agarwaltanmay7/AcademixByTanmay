import { ClubActivity } from '../types';

export interface SheetParseResult {
  activities: ClubActivity[];
  totalRows: number;
  validCount: number;
  warnings: string[];
  error?: string;
}

/**
 * Extracts the Google Spreadsheet ID and optional gid (sheet tab) from a URL or raw ID.
 */
export function extractGoogleSheetId(input: string): { sheetId: string; gid?: string } | null {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();

  // Check if it's already a plain sheet ID (alphanumeric, dashes, underscores, length ~ 25-60)
  if (/^[a-zA-Z0-9-_]{25,65}$/.test(trimmed)) {
    return { sheetId: trimmed };
  }

  // Check standard Google Sheet URL formats
  // https://docs.google.com/spreadsheets/d/{SHEET_ID}/...
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/i);
  if (match && match[1]) {
    const sheetId = match[1];
    // Check for gid parameter in URL
    const gidMatch = trimmed.match(/[?&#]gid=([0-9]+)/i);
    const gid = gidMatch ? gidMatch[1] : undefined;
    return { sheetId, gid };
  }

  // Check published web URL format: /spreadsheets/d/e/{ID}/pub
  const pubMatch = trimmed.match(/\/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/i);
  if (pubMatch && pubMatch[1]) {
    return { sheetId: pubMatch[1] };
  }

  return null;
}

/**
 * Converts a Google Sheet URL into the public CSV export URL.
 */
export function getGoogleSheetCsvExportUrl(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // If already a direct CSV link or published CSV
  if (trimmed.includes('pub?output=csv') || trimmed.includes('export?format=csv')) {
    return trimmed;
  }

  const extracted = extractGoogleSheetId(trimmed);
  if (!extracted) return null;

  // Use the reliable Google Visualization CSV export endpoint
  let url = `https://docs.google.com/spreadsheets/d/${extracted.sheetId}/gviz/tq?tqx=out:csv`;
  if (extracted.gid) {
    url += `&gid=${extracted.gid}`;
  }
  return url;
}

/**
 * Parses raw CSV string respecting double quotes, commas, and multiline cells.
 */
export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let insideQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i++; // skip escaped quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // skip CRLF
      }
      currentRow.push(currentCell.trim());
      // Only push non-empty rows
      if (currentRow.some((c) => c.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  // Push last pending cell & row
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((c) => c.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Normalizes different date formats to ISO YYYY-MM-DD.
 * Supports:
 * - YYYY-MM-DD
 * - DD-MM-YYYY or DD/MM/YYYY
 * - MM/DD/YYYY
 * - Textual dates like "15 Oct 2026", "October 15, 2026"
 */
export function normalizeDateString(dateStr: string): string {
  if (!dateStr) return '';
  const clean = dateStr.trim();

  // 1. Check already ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return clean;
  }

  // 2. Check DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const month = dmyMatch[2].padStart(2, '0');
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  // 3. Fallback to JavaScript Date parser
  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return clean;
}

/**
 * Generates a stable deterministic ID for an activity based on its content.
 */
function generateStableActivityId(title: string, clubName: string, date: string): string {
  const combined = `${clubName}-${title}-${date}`.toLowerCase().replace(/[^a-z0-9]/g, '');
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash << 5) - hash + combined.charCodeAt(i);
    hash |= 0;
  }
  return `act-sheet-${Math.abs(hash)}`;
}

/**
 * Maps header strings to known event property keys.
 */
function mapHeaderColumns(headers: string[]): Record<string, number> {
  const mapping: Record<string, number> = {};

  headers.forEach((header, idx) => {
    const h = header.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Title / Event Name
    if (/^(title|eventtitle|eventname|event|activity|activityname|name)$/.test(h) && mapping.title === undefined) {
      mapping.title = idx;
    }
    // Club Name / Committee Name
    else if (
      /^(club|clubname|committee|committeename|organizer|organizingcommittee|clubcommittee)$/.test(h) &&
      mapping.clubName === undefined
    ) {
      mapping.clubName = idx;
    }
    // Date
    else if (/^(date|eventdate|scheduledate|day)$/.test(h) && mapping.date === undefined) {
      mapping.date = idx;
    }
    // Time
    else if (/^(time|eventtime|timings|timing|slot|schedule)$/.test(h) && mapping.time === undefined) {
      mapping.time = idx;
    }
    // Location / Venue
    else if (/^(location|venue|place|hall|room|roomno|auditorium)$/.test(h) && mapping.location === undefined) {
      mapping.location = idx;
    }
    // Description
    else if (/^(description|details|info|about|summary|notes|agenda)$/.test(h) && mapping.description === undefined) {
      mapping.description = idx;
    }
    // Registration Link
    else if (
      /^(registrationlink|reglink|link|registration|formlink|googleform|rsvp|forms)$/.test(h) &&
      mapping.registrationLink === undefined
    ) {
      mapping.registrationLink = idx;
    }
    // Important / Flagship
    else if (
      /^(isimportant|important|flagship|featured|priority|mandatory|highlight)$/.test(h) &&
      mapping.isImportant === undefined
    ) {
      mapping.isImportant = idx;
    }
  });

  return mapping;
}

/**
 * Fetches and parses a Google Sheet into ClubActivity items.
 */
export async function fetchClubActivitiesFromGoogleSheet(urlOrId: string): Promise<SheetParseResult> {
  const csvUrl = getGoogleSheetCsvExportUrl(urlOrId);
  if (!csvUrl) {
    return {
      activities: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: 'Invalid Google Sheet URL or ID. Please check the link.'
    };
  }

  let csvText = '';
  try {
    const response = await fetch(csvUrl, {
      method: 'GET',
      headers: {
        Accept: 'text/csv, text/plain, */*'
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return {
          activities: [],
          totalRows: 0,
          validCount: 0,
          warnings: [],
          error: 'Google Sheet not found. Ensure the Sheet ID is correct and link sharing is set to "Anyone with the link can view".'
        };
      }
      return {
        activities: [],
        totalRows: 0,
        validCount: 0,
        warnings: [],
        error: `Failed to fetch Google Sheet (HTTP ${response.status}). Make sure the sheet permissions are set to "Anyone with the link can view".`
      };
    }

    csvText = await response.text();
  } catch (err: any) {
    return {
      activities: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: `Network error reaching Google Sheet: ${err?.message || 'CORS or offline error'}. Ensure the sheet is public/viewable.`
    };
  }

  // If Google returned HTML login redirect instead of CSV
  if (csvText.includes('<!DOCTYPE html>') || csvText.includes('<html') || csvText.includes('google-site-verification')) {
    return {
      activities: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: 'Google Sheet requires login. Please change Share settings to "Anyone with the link can view" so the app can sync.'
    };
  }

  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      activities: [],
      totalRows: rows.length,
      validCount: 0,
      warnings: ['Sheet appears empty or has only headers. No events found.'],
    };
  }

  const headerRow = rows[0];
  const colMap = mapHeaderColumns(headerRow);
  const warnings: string[] = [];

  // Fallback heuristics if standard headers were not recognized
  if (colMap.title === undefined) colMap.title = 0;
  if (colMap.clubName === undefined) colMap.clubName = headerRow.length > 1 ? 1 : 0;
  if (colMap.date === undefined) colMap.date = headerRow.length > 2 ? 2 : 0;
  if (colMap.time === undefined) colMap.time = headerRow.length > 3 ? 3 : 0;
  if (colMap.location === undefined) colMap.location = headerRow.length > 4 ? 4 : 0;
  if (colMap.description === undefined) colMap.description = headerRow.length > 5 ? 5 : 0;
  if (colMap.registrationLink === undefined) colMap.registrationLink = headerRow.length > 6 ? 6 : -1;
  if (colMap.isImportant === undefined) colMap.isImportant = headerRow.length > 7 ? 7 : -1;

  const activities: ClubActivity[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rawTitle = (row[colMap.title] || '').trim();
    if (!rawTitle) {
      continue; // Skip blank rows
    }

    const rawClub = (row[colMap.clubName] || 'Student Council / Club').trim();
    const rawDate = (row[colMap.date] || '').trim();
    const rawTime = (row[colMap.time] || 'TBD').trim();
    const rawLoc = (row[colMap.location] || 'Campus').trim();
    const rawDesc = (row[colMap.description] || 'Event session details.').trim();
    const rawReg = colMap.registrationLink >= 0 ? (row[colMap.registrationLink] || '').trim() : '';
    const rawImp = colMap.isImportant >= 0 ? (row[colMap.isImportant] || '').trim().toLowerCase() : '';

    const normalizedDate = normalizeDateString(rawDate);
    if (!normalizedDate) {
      warnings.push(`Row ${r + 1} ("${rawTitle}") has no valid date. Defaulting to upcoming.`);
    }

    const isImportant =
      rawImp === 'yes' ||
      rawImp === 'true' ||
      rawImp === '1' ||
      rawImp === 'y' ||
      rawImp === 'flagship' ||
      rawImp === 'important';

    const item: ClubActivity = {
      id: generateStableActivityId(rawTitle, rawClub, normalizedDate || rawDate),
      title: rawTitle,
      clubName: rawClub,
      date: normalizedDate || new Date().toISOString().split('T')[0],
      time: rawTime,
      location: rawLoc,
      description: rawDesc,
      isImportant: isImportant
    };

    if (rawReg && (rawReg.startsWith('http://') || rawReg.startsWith('https://'))) {
      item.registrationLink = rawReg;
    }

    activities.push(item);
  }

  return {
    activities,
    totalRows: rows.length - 1,
    validCount: activities.length,
    warnings
  };
}

/**
 * Standard CSV Template header and sample data to provide to Club/Committee heads.
 */
export const GOOGLE_SHEET_TEMPLATE_CSV = `Event Title,Club Name,Date,Time,Location,Description,Registration Link,Important
Guest Lecture: AI & FinTech,FinVest,2026-10-15,17:30 - 19:00,Auditorium,Interactive guest lecture by industry leaders on algorithmic trading and business management.,https://forms.gle/sampleLink,Yes
Civic Engagement Orientation,Nishchay,2026-10-18,16:00 - 17:30,MPH,Mandatory orientation for civic internship program. Attendance will be recorded.,,Yes
Annual Music & Band Jam,Cultural Committee,2026-10-22,18:00 - 20:30,Amphitheatre,Open mic and battle of the bands. All students welcome.,https://forms.gle/sampleJam,No`;
