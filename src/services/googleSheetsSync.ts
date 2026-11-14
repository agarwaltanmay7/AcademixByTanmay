import { ClubActivity, PlacementCompany, ClassSession } from '../types';
import { Division } from '../config/appConfig';
import { isTrustedGoogleSheetsInput, sanitizePlainText } from '../utils/security';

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
  if (!input || !isTrustedGoogleSheetsInput(input)) return null;
  const trimmed = input.trim();

  // If already a direct CSV link or published CSV on docs.google.com/spreadsheets
  if (
    trimmed.startsWith('https://docs.google.com/spreadsheets/') &&
    (trimmed.includes('pub?output=csv') || trimmed.includes('export?format=csv'))
  ) {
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
      title: sanitizePlainText(rawTitle, 180),
      clubName: sanitizePlainText(rawClub, 120),
      date: normalizedDate || new Date().toISOString().split('T')[0],
      time: sanitizePlainText(rawTime, 64),
      location: sanitizePlainText(rawLoc, 120),
      description: sanitizePlainText(rawDesc, 600),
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

export interface PlacementsSheetParseResult {
  placements: PlacementCompany[];
  totalRows: number;
  validCount: number;
  warnings: string[];
  error?: string;
}

function generateStablePlacementId(companyName: string, role: string, driveDate: string): string {
  const combined = `${companyName}-${role}-${driveDate}`.toLowerCase().replace(/[^a-z0-9]/g, '');
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash << 5) - hash + combined.charCodeAt(i);
    hash |= 0;
  }
  return `place-sheet-${Math.abs(hash)}`;
}

function mapPlacementHeaderColumns(headers: string[]): Record<string, number> {
  const mapping: Record<string, number> = {};

  headers.forEach((header, idx) => {
    const h = header.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Company Name
    if (/^(company|companyname|recruiter|organization|org)$/.test(h) && mapping.companyName === undefined) {
      mapping.companyName = idx;
    }
    // Role / Job Title
    else if (/^(role|jobrole|jobtitle|designation|title|profile)$/.test(h) && mapping.role === undefined) {
      mapping.role = idx;
    }
    // Sector
    else if (/^(sector|industry|domain|cluster)$/.test(h) && mapping.sector === undefined) {
      mapping.sector = idx;
    }
    // Drive Date
    else if (/^(drivedate|placementdate|processdate|date)$/.test(h) && mapping.driveDate === undefined) {
      mapping.driveDate = idx;
    }
    // Drive Time
    else if (/^(drivetime|time|timing|slot)$/.test(h) && mapping.driveTime === undefined) {
      mapping.driveTime = idx;
    }
    // Drive Venue
    else if (/^(drivevenue|venue|location|room|hall|mode)$/.test(h) && mapping.driveVenue === undefined) {
      mapping.driveVenue = idx;
    }
    // Drive Notes / Schedule
    else if (/^(driveschedule|notes|schedule|rounds|rounddetails|process)$/.test(h) && mapping.driveNotes === undefined) {
      mapping.driveNotes = idx;
    }
    // Form Deadline Date
    else if (/^(formdeadlinedate|deadlinedate|formdeadline|deadline|lastdate|lastdateforform)$/.test(h) && mapping.formDeadlineDate === undefined) {
      mapping.formDeadlineDate = idx;
    }
    // Form Deadline Time
    else if (/^(formdeadlinetime|deadlinetime|time)$/.test(h) && mapping.formDeadlineTime === undefined) {
      mapping.formDeadlineTime = idx;
    }
    // Application Link
    else if (/^(applicationlink|applylink|formlink|googleform|supersetlink|apply|formurl)$/.test(h) && mapping.applicationLink === undefined) {
      mapping.applicationLink = idx;
    }
    // Job Description Link
    else if (/^(jobdescriptionlink|jdlink|jd|jobdescription|jddrivelink|jdurl)$/.test(h) && mapping.jobDescriptionLink === undefined) {
      mapping.jobDescriptionLink = idx;
    }
    // PPT Deck Link
    else if (/^(pptlink|pptdeck|presentationlink|ppt|decklink)$/.test(h) && mapping.pptLink === undefined) {
      mapping.pptLink = idx;
    }
    // Website Link
    else if (/^(website|websitelink|companywebsite|url)$/.test(h) && mapping.websiteLink === undefined) {
      mapping.websiteLink = idx;
    }
    // SPOC Name
    else if (/^(spocname|spoc|contactperson|coordinator|pointofcontact)$/.test(h) && mapping.spocName === undefined) {
      mapping.spocName = idx;
    }
    // SPOC Phone
    else if (/^(spocphone|phone|contact|mobile|spocmobile|phoneno)$/.test(h) && mapping.spocPhone === undefined) {
      mapping.spocPhone = idx;
    }
    // SPOC Email
    else if (/^(spocemail|email|mail|spocmail)$/.test(h) && mapping.spocEmail === undefined) {
      mapping.spocEmail = idx;
    }
    // SPOC Role
    else if (/^(spocrole|designation|clusterlead|placecomrole)$/.test(h) && mapping.spocRole === undefined) {
      mapping.spocRole = idx;
    }
    // Stipend / CTC
    else if (/^(stipend|ctc|stipendorctc|compensation|salary|pay)$/.test(h) && mapping.stipendOrCtc === undefined) {
      mapping.stipendOrCtc = idx;
    }
    // Eligibility
    else if (/^(eligibility|criteria|eligiblespecializations|eligible)$/.test(h) && mapping.eligibility === undefined) {
      mapping.eligibility = idx;
    }
    // Status
    else if (/^(status|applicationstatus|processstatus|state)$/.test(h) && mapping.status === undefined) {
      mapping.status = idx;
    }
    // Priority / Important
    else if (/^(isimportant|important|priority|urgent|highlight)$/.test(h) && mapping.isImportant === undefined) {
      mapping.isImportant = idx;
    }
  });

  return mapping;
}

export function parsePlacementsFromCsv(csvText: string): PlacementsSheetParseResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      placements: [],
      totalRows: rows.length,
      validCount: 0,
      warnings: ['Spreadsheet appears empty or has only headers. No placement records found.']
    };
  }

  const headerRow = rows[0];
  const colMap = mapPlacementHeaderColumns(headerRow);
  const warnings: string[] = [];

  // Fallbacks if headers were not recognized
  if (colMap.companyName === undefined) colMap.companyName = 0;
  if (colMap.role === undefined) colMap.role = headerRow.length > 1 ? 1 : 0;
  if (colMap.sector === undefined) colMap.sector = headerRow.length > 2 ? 2 : 0;
  if (colMap.driveDate === undefined) colMap.driveDate = headerRow.length > 3 ? 3 : 0;
  if (colMap.formDeadlineDate === undefined) colMap.formDeadlineDate = headerRow.length > 4 ? 4 : 0;
  if (colMap.spocName === undefined) colMap.spocName = headerRow.length > 5 ? 5 : 0;
  if (colMap.spocPhone === undefined) colMap.spocPhone = headerRow.length > 6 ? 6 : -1;
  if (colMap.applicationLink === undefined) colMap.applicationLink = headerRow.length > 7 ? 7 : -1;
  if (colMap.status === undefined) colMap.status = headerRow.length > 8 ? 8 : -1;

  const placements: PlacementCompany[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rawCompany = (row[colMap.companyName] || '').trim();
    if (!rawCompany) {
      continue; // Skip blank row
    }

    const rawRole = (row[colMap.role] || 'Summer Associate').trim();
    const rawSector = (row[colMap.sector] || 'General Management').trim();
    const rawDriveDate = (row[colMap.driveDate] || '').trim();
    const rawDriveTime = colMap.driveTime !== undefined ? (row[colMap.driveTime] || '10:00 AM').trim() : '10:00 AM';
    const rawVenue = colMap.driveVenue !== undefined ? (row[colMap.driveVenue] || 'Campus Audi').trim() : 'Campus Audi';
    const rawNotes = colMap.driveNotes !== undefined ? (row[colMap.driveNotes] || '').trim() : '';

    const rawDeadlineDate = (row[colMap.formDeadlineDate] || '').trim();
    const rawDeadlineTime = colMap.formDeadlineTime !== undefined ? (row[colMap.formDeadlineTime] || '23:59').trim() : '23:59';

    const rawApp = colMap.applicationLink !== undefined && colMap.applicationLink >= 0 ? (row[colMap.applicationLink] || '').trim() : '';
    const rawJd = colMap.jobDescriptionLink !== undefined && colMap.jobDescriptionLink >= 0 ? (row[colMap.jobDescriptionLink] || '').trim() : '';
    const rawPpt = colMap.pptLink !== undefined && colMap.pptLink >= 0 ? (row[colMap.pptLink] || '').trim() : '';
    const rawWeb = colMap.websiteLink !== undefined && colMap.websiteLink >= 0 ? (row[colMap.websiteLink] || '').trim() : '';

    const rawSpoc = (row[colMap.spocName] || 'PlaceCom Coordinator').trim();
    const rawPhone = colMap.spocPhone !== undefined && colMap.spocPhone >= 0 ? (row[colMap.spocPhone] || '+91 98765 43210').trim() : '+91 98765 43210';
    const rawEmail = colMap.spocEmail !== undefined && colMap.spocEmail >= 0 ? (row[colMap.spocEmail] || 'placecom@nmims.edu').trim() : 'placecom@nmims.edu';
    const rawSpocRole = colMap.spocRole !== undefined && colMap.spocRole >= 0 ? (row[colMap.spocRole] || 'Senior PlaceCom Member').trim() : 'Senior PlaceCom Member';

    const rawStipend = colMap.stipendOrCtc !== undefined && colMap.stipendOrCtc >= 0 ? (row[colMap.stipendOrCtc] || '').trim() : '';
    const rawElig = colMap.eligibility !== undefined && colMap.eligibility >= 0 ? (row[colMap.eligibility] || 'First Year MBA').trim() : 'First Year MBA';
    const rawStatus = colMap.status !== undefined && colMap.status >= 0 ? (row[colMap.status] || 'Applications Open').trim() : 'Applications Open';
    const rawImp = colMap.isImportant !== undefined && colMap.isImportant >= 0 ? (row[colMap.isImportant] || '').trim().toLowerCase() : '';

    const normDriveDate = normalizeDateString(rawDriveDate) || new Date().toISOString().split('T')[0];
    const normDeadlineDate = normalizeDateString(rawDeadlineDate) || normDriveDate;

    // Normalize status to valid union
    let cleanStatus: PlacementCompany['status'] = 'Applications Open';
    const sLower = rawStatus.toLowerCase();
    if (sLower.includes('shortlist')) {
      cleanStatus = 'Shortlist Released';
    } else if (sLower.includes('schedule') || sLower.includes('drive')) {
      cleanStatus = 'Drive Scheduled';
    } else if (sLower.includes('complete') || sLower.includes('closed') || sLower.includes('done')) {
      cleanStatus = 'Process Completed';
    }

    const isImportant =
      rawImp === 'yes' ||
      rawImp === 'true' ||
      rawImp === '1' ||
      rawImp === 'y' ||
      rawImp === 'priority' ||
      rawImp === 'urgent';

    const item: PlacementCompany = {
      id: generateStablePlacementId(rawCompany, rawRole, normDriveDate),
      companyName: rawCompany,
      sector: rawSector,
      role: rawRole,
      stipendOrCtc: rawStipend,
      location: 'Hyderabad / Pan-India',
      eligibility: rawElig,
      driveDate: normDriveDate,
      driveTime: rawDriveTime,
      driveVenue: rawVenue,
      driveScheduleNotes: rawNotes,
      formDeadlineDate: normDeadlineDate,
      formDeadlineTime: rawDeadlineTime,
      spoc: {
        name: rawSpoc,
        role: rawSpocRole,
        phone: rawPhone,
        email: rawEmail
      },
      status: cleanStatus,
      batchTarget: 'first_year',
      isImportant
    };

    if (rawApp && (rawApp.startsWith('http://') || rawApp.startsWith('https://'))) {
      item.applicationLink = rawApp;
    }
    if (rawJd && (rawJd.startsWith('http://') || rawJd.startsWith('https://'))) {
      item.jobDescriptionLink = rawJd;
    }
    if (rawPpt && (rawPpt.startsWith('http://') || rawPpt.startsWith('https://'))) {
      item.pptLink = rawPpt;
    }
    if (rawWeb && (rawWeb.startsWith('http://') || rawWeb.startsWith('https://'))) {
      item.websiteLink = rawWeb;
    }

    placements.push(item);
  }

  return {
    placements,
    totalRows: rows.length - 1,
    validCount: placements.length,
    warnings
  };
}

export async function fetchPlacementsFromGoogleSheet(inputUrlOrId: string): Promise<PlacementsSheetParseResult> {
  const csvUrl = getGoogleSheetCsvExportUrl(inputUrlOrId);
  if (!csvUrl) {
    return {
      placements: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: 'Invalid Google Sheet URL or ID. Please check the spreadsheet link.'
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
          placements: [],
          totalRows: 0,
          validCount: 0,
          warnings: [],
          error: 'Google Sheet not found. Ensure the Sheet ID is correct and link sharing is set to "Anyone with the link can view".'
        };
      }
      return {
        placements: [],
        totalRows: 0,
        validCount: 0,
        warnings: [],
        error: `Failed to fetch Google Sheet (HTTP ${response.status}). Ensure sharing is set to "Anyone with the link can view".`
      };
    }

    csvText = await response.text();
  } catch (err: any) {
    return {
      placements: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: `Network error fetching Google Sheet: ${err?.message || 'CORS or offline'}. Ensure sheet is public.`
    };
  }

  if (csvText.includes('<!DOCTYPE html>') || csvText.includes('<html') || csvText.includes('google-site-verification')) {
    return {
      placements: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: 'Google Sheet requires login. Please change Share settings to "Anyone with the link can view" to allow sync.'
    };
  }

  return parsePlacementsFromCsv(csvText);
}

export const PLACEMENTS_GOOGLE_SHEET_TEMPLATE_CSV = `Company Name,Role,Sector,Drive Date,Drive Time,Drive Venue,Form Deadline Date,Form Deadline Time,Application Link,Job Description Link,PPT Link,Website,SPOC Name,SPOC Phone,SPOC Email,SPOC Role,Stipend CTC,Eligibility,Status,Priority
Boston Consulting Group (BCG),Summer Associate,Management Consulting,2026-10-24,09:30 AM,Campus Audi & Virtual,2026-10-18,23:59,https://forms.gle/sampleBCGForm,https://drive.google.com/sampleJD,https://drive.google.com/samplePPT,https://www.bcg.com,Tanmay Agarwal,+91 98765 43210,placecom@nmims.edu,Senior PlaceCom SPOC,₹2,50,000 / month,First Year MBA (All),Applications Open,Yes
McKinsey & Company,Summer Associate — Operations,Management Consulting,2026-10-28,10:00 AM,Executive Hall 1,2026-10-20,23:59,https://app.joinsuperset.com,https://drive.google.com/sampleMcKinseyJD,,https://www.mckinsey.com,Priya Sharma,+91 98765 11223,placecom@nmims.edu,Consulting Cluster Lead,₹2,40,000 / month,First Year MBA,Applications Open,Yes
Hindustan Unilever Limited (HUL),UFLP Summer Intern — Sales & Marketing,FMCG & Retail,2026-11-03,09:00 AM,Room 402,2026-10-25,18:00,https://forms.gle/sampleHULForm,,,https://www.hul.co.in,Ananya Sen,+91 98765 33445,placecom@nmims.edu,FMCG Cluster SPOC,₹1,75,000 / month,Marketing Majors,Drive Scheduled,No
Microsoft Corporation,Product Management Summer Intern,Technology & Product,2026-11-08,11:00 AM,Virtual Zoom,2026-10-29,23:59,https://app.joinsuperset.com,,,https://careers.microsoft.com,Kunal Verma,+91 98765 55667,placecom@nmims.edu,Tech & PM Coordinator,₹2,00,000 / month,First Year MBA,Applications Open,Yes`;

export interface TimetableSheetParseResult {
  classes: ClassSession[];
  totalRows: number;
  validCount: number;
  warnings: string[];
  error?: string;
}

/**
 * Normalizes raw division string from Google Sheet to a valid Division ('A' | 'B' | 'C' | 'D' | 'E').
 */
export function normalizeDivision(raw: string): Division {
  if (!raw) return 'A';
  const clean = raw.trim().toUpperCase();
  const match = clean.match(/\b([A-E])\b/) || clean.match(/(?:DIV|DIVISION|SECTION|BATCH)\s*([A-E])/i);
  if (match && match[1]) {
    return match[1].toUpperCase() as Division;
  }
  const firstChar = clean.charAt(0);
  if (['A', 'B', 'C', 'D', 'E'].includes(firstChar)) {
    return firstChar as Division;
  }
  return 'A';
}

/**
 * Normalizes day name to full title case (Monday - Sunday).
 */
export function normalizeDayOfWeek(raw: string): string {
  if (!raw) return 'Monday';
  const clean = raw.trim().toLowerCase();
  if (clean.startsWith('mon')) return 'Monday';
  if (clean.startsWith('tue')) return 'Tuesday';
  if (clean.startsWith('wed')) return 'Wednesday';
  if (clean.startsWith('thu')) return 'Thursday';
  if (clean.startsWith('fri')) return 'Friday';
  if (clean.startsWith('sat')) return 'Saturday';
  if (clean.startsWith('sun')) return 'Sunday';
  return 'Monday';
}

/**
 * Converts various time string notations (e.g. "9:30", "9:30 AM", "09:30", "1:30 PM", "13:30") to 24h "HH:mm".
 */
export function normalizeTimeFormat(raw: string, defaultTime = '09:30'): string {
  if (!raw) return defaultTime;
  const clean = raw.trim();

  // Handle 12-hour AM/PM format (e.g. "9:30 AM", "01:30 PM", "11:00am")
  const ampmMatch = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?$/i);
  if (ampmMatch) {
    let hours = parseInt(ampmMatch[1], 10);
    const minutes = ampmMatch[2];
    const modifier = (ampmMatch[3] || '').toLowerCase();

    if (modifier === 'pm' && hours < 12) {
      hours += 12;
    } else if (modifier === 'am' && hours === 12) {
      hours = 0;
    }
    return `${String(hours).padStart(2, '0')}:${minutes}`;
  }

  // Handle simple HH:mm format
  const simpleMatch = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (simpleMatch) {
    const hours = String(parseInt(simpleMatch[1], 10)).padStart(2, '0');
    return `${hours}:${simpleMatch[2]}`;
  }

  return clean.length >= 5 ? clean.slice(0, 5) : defaultTime;
}

/**
 * Generates a stable deterministic ID for a class session.
 */
function generateStableClassId(div: string, day: string, startTime: string, subject: string): string {
  const normSub = subject.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  const normTime = startTime.replace(/[^0-9]/g, '');
  const base = `${div.toLowerCase()}-${day.toLowerCase().slice(0, 3)}-${normTime}-${normSub}`;
  return `cls-sheet-${base}`;
}

interface TimetableColumnMap {
  division?: number;
  day?: number;
  startTime?: number;
  endTime?: number;
  subject?: number;
  subjectCode?: number;
  faculty?: number;
  classroom?: number;
  sessionType?: number;
}

function mapTimetableHeaderColumns(headers: string[]): TimetableColumnMap {
  const map: TimetableColumnMap = {};

  headers.forEach((h, idx) => {
    const clean = h.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

    if (map.division === undefined && (clean.includes('div') || clean.includes('sec') || clean.includes('batch'))) {
      map.division = idx;
    } else if (map.day === undefined && (clean.includes('day') || clean.includes('weekday') || clean.includes('dow'))) {
      map.day = idx;
    } else if (map.startTime === undefined && (clean.includes('start') || clean.includes('from') || clean.includes('begin'))) {
      map.startTime = idx;
    } else if (map.endTime === undefined && (clean.includes('end') || clean.includes('to') || clean.includes('finish'))) {
      map.endTime = idx;
    } else if (
      map.subjectCode === undefined &&
      (clean.includes('code') || clean.includes('subjectcode') || clean.includes('coursecode'))
    ) {
      map.subjectCode = idx;
    } else if (
      map.subject === undefined &&
      (clean.includes('subject') || clean.includes('course') || clean.includes('topic') || clean.includes('class'))
    ) {
      map.subject = idx;
    } else if (
      map.faculty === undefined &&
      (clean.includes('facult') || clean.includes('prof') || clean.includes('teach') || clean.includes('instructor'))
    ) {
      map.faculty = idx;
    } else if (
      map.classroom === undefined &&
      (clean.includes('room') || clean.includes('class') || clean.includes('hall') || clean.includes('venue') || clean.includes('audi'))
    ) {
      map.classroom = idx;
    } else if (
      map.sessionType === undefined &&
      (clean.includes('type') || clean.includes('format') || clean.includes('mode') || clean.includes('sessiontype'))
    ) {
      map.sessionType = idx;
    }
  });

  return map;
}

/**
 * Parses raw CSV text into typed ClassSession[] records across all divisions.
 */
export function parseTimetableFromCsv(csvText: string): TimetableSheetParseResult {
  const rows = parseCsvRows(csvText);

  if (rows.length < 2) {
    return {
      classes: [],
      totalRows: 0,
      validCount: 0,
      warnings: ['Spreadsheet contains no data rows. Please add class sessions below the header row.'],
      error: 'Spreadsheet has no data rows.'
    };
  }

  const headerRow = rows[0];
  const colMap = mapTimetableHeaderColumns(headerRow);
  const warnings: string[] = [];

  // Fallbacks if headers were not named standardly
  if (colMap.division === undefined) colMap.division = 0;
  if (colMap.day === undefined) colMap.day = headerRow.length > 1 ? 1 : 0;
  if (colMap.startTime === undefined) colMap.startTime = headerRow.length > 2 ? 2 : 0;
  if (colMap.endTime === undefined) colMap.endTime = headerRow.length > 3 ? 3 : 0;
  if (colMap.subject === undefined) colMap.subject = headerRow.length > 4 ? 4 : 0;
  if (colMap.faculty === undefined) colMap.faculty = headerRow.length > 5 ? 5 : 0;
  if (colMap.classroom === undefined) colMap.classroom = headerRow.length > 6 ? 6 : -1;
  if (colMap.sessionType === undefined) colMap.sessionType = headerRow.length > 7 ? 7 : -1;
  if (colMap.subjectCode === undefined) colMap.subjectCode = headerRow.length > 8 ? 8 : -1;

  const classes: ClassSession[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rawSubject = (row[colMap.subject] || '').trim();
    if (!rawSubject) {
      continue; // Skip blank row
    }

    const rawDiv = colMap.division !== undefined ? (row[colMap.division] || 'A').trim() : 'A';
    const rawDay = colMap.day !== undefined ? (row[colMap.day] || 'Monday').trim() : 'Monday';
    const rawStart = colMap.startTime !== undefined ? (row[colMap.startTime] || '09:30').trim() : '09:30';
    const rawEnd = colMap.endTime !== undefined ? (row[colMap.endTime] || '11:00').trim() : '11:00';
    const rawFaculty = colMap.faculty !== undefined ? (row[colMap.faculty] || 'Faculty Member').trim() : 'Faculty Member';
    const rawRoom = colMap.classroom !== undefined && colMap.classroom >= 0 ? (row[colMap.classroom] || 'L05').trim() : 'L05';
    const rawType = colMap.sessionType !== undefined && colMap.sessionType >= 0 ? (row[colMap.sessionType] || 'Core Lecture').trim() : 'Core Lecture';
    const rawCode = colMap.subjectCode !== undefined && colMap.subjectCode >= 0 ? (row[colMap.subjectCode] || '').trim() : '';

    const division = normalizeDivision(rawDiv);
    const day = normalizeDayOfWeek(rawDay);
    const startTime = normalizeTimeFormat(rawStart, '09:30');
    const endTime = normalizeTimeFormat(rawEnd, '11:00');
    const subjectCode = rawCode || rawSubject.slice(0, 4).toUpperCase();

    const session: ClassSession = {
      id: generateStableClassId(division, day, startTime, rawSubject),
      division,
      day,
      startTime,
      endTime,
      subject: sanitizePlainText(rawSubject, 160),
      subjectCode: sanitizePlainText(subjectCode, 32),
      faculty: sanitizePlainText(rawFaculty, 120),
      classroom: sanitizePlainText(rawRoom, 64),
      sessionType: sanitizePlainText(rawType, 64)
    };

    classes.push(session);
  }

  return {
    classes,
    totalRows: rows.length - 1,
    validCount: classes.length,
    warnings
  };
}

/**
 * Fetches and parses class timetable records from a public Google Sheet URL or ID.
 */
export async function fetchTimetableFromGoogleSheet(inputUrlOrId: string): Promise<TimetableSheetParseResult> {
  const csvUrl = getGoogleSheetCsvExportUrl(inputUrlOrId);
  if (!csvUrl) {
    return {
      classes: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: 'Invalid Google Sheet URL or ID. Please check the spreadsheet link.'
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
          classes: [],
          totalRows: 0,
          validCount: 0,
          warnings: [],
          error: 'Google Sheet not found. Ensure the Sheet ID is correct and link sharing is set to "Anyone with the link can view".'
        };
      }
      return {
        classes: [],
        totalRows: 0,
        validCount: 0,
        warnings: [],
        error: `Failed to fetch Google Sheet (HTTP ${response.status}). Ensure sharing is set to "Anyone with the link can view".`
      };
    }

    csvText = await response.text();
  } catch (err: any) {
    return {
      classes: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: `Network error fetching Google Sheet: ${err?.message || 'CORS or offline'}. Ensure sheet is public.`
    };
  }

  if (csvText.includes('<!DOCTYPE html>') || csvText.includes('<html') || csvText.includes('google-site-verification')) {
    return {
      classes: [],
      totalRows: 0,
      validCount: 0,
      warnings: [],
      error: 'Google Sheet requires login. Please change Share settings to "Anyone with the link can view" to allow automatic sync.'
    };
  }

  return parseTimetableFromCsv(csvText);
}

export const TIMETABLE_GOOGLE_SHEET_TEMPLATE_CSV = `Division,Day,Start Time,End Time,Subject,Subject Code,Faculty,Classroom,Session Type
A,Monday,09:30,11:00,Financial Management - II,FINA502,Dr. Rajesh Kumar,L05,Core Lecture
A,Monday,11:30,13:00,Marketing Management - II,MKTG502,Prof. Sunita Rao,L05,Case Discussion
A,Tuesday,09:30,11:00,Operations Research & Management,OPNS502,Dr. Amit Sen,L05,Core Lecture
A,Tuesday,11:30,13:00,Human Resource Management,HRMG501,Prof. Neha Gupta,L05,Core Lecture
A,Wednesday,09:30,11:00,Corporate Strategy & Business Policy,STRT501,Dr. Vikram Shah,L05,Core Lecture
A,Thursday,11:30,13:00,Business Analytics & Data Science,BANA501,Prof. Rohit Verma,Computer Lab 2,Workshop
A,Friday,09:30,11:00,Macroeconomics & Global Markets,ECON502,Dr. Anand Mohan,L05,Core Lecture
B,Monday,09:30,11:00,Marketing Management - II,MKTG502,Prof. Sunita Rao,L06,Core Lecture
B,Monday,11:30,13:00,Financial Management - II,FINA502,Dr. Rajesh Kumar,L06,Core Lecture
B,Tuesday,09:30,11:00,Corporate Strategy & Business Policy,STRT501,Dr. Vikram Shah,L06,Core Lecture
B,Wednesday,11:30,13:00,Operations Research & Management,OPNS502,Dr. Amit Sen,L06,Core Lecture
B,Thursday,09:30,11:00,Business Analytics & Data Science,BANA501,Prof. Rohit Verma,Computer Lab 1,Workshop
B,Friday,11:30,13:00,Human Resource Management,HRMG501,Prof. Neha Gupta,L06,Core Lecture
C,Monday,09:30,11:00,Human Resource Management,HRMG501,Prof. Neha Gupta,L07,Core Lecture
C,Monday,11:30,13:00,Macroeconomics & Global Markets,ECON502,Dr. Anand Mohan,L07,Core Lecture
C,Tuesday,11:30,13:00,Financial Management - II,FINA502,Dr. Rajesh Kumar,L07,Core Lecture
C,Wednesday,09:30,11:00,Marketing Management - II,MKTG502,Prof. Sunita Rao,L07,Case Discussion
C,Thursday,09:30,11:00,Operations Research & Management,OPNS502,Dr. Amit Sen,L07,Core Lecture
C,Friday,09:30,11:00,Business Analytics & Data Science,BANA501,Prof. Rohit Verma,Computer Lab 2,Workshop
D,Monday,09:30,11:00,Corporate Strategy & Business Policy,STRT501,Dr. Vikram Shah,L08,Core Lecture
D,Monday,14:00,15:30,Business Analytics & Data Science,BANA501,Prof. Rohit Verma,L08,Workshop
D,Tuesday,09:30,11:00,Financial Management - II,FINA502,Dr. Rajesh Kumar,L08,Core Lecture
D,Wednesday,11:30,13:00,Marketing Management - II,MKTG502,Prof. Sunita Rao,L08,Core Lecture
D,Thursday,09:30,11:00,Human Resource Management,HRMG501,Prof. Neha Gupta,L08,Core Lecture
D,Friday,11:30,13:00,Macroeconomics & Global Markets,ECON502,Dr. Anand Mohan,L08,Core Lecture
E,Monday,11:30,13:00,Financial Management - II,FINA502,Dr. Rajesh Kumar,L09,Core Lecture
E,Monday,14:00,15:30,Marketing Management - II,MKTG502,Prof. Sunita Rao,L09,Case Discussion
E,Tuesday,11:30,13:00,Operations Research & Management,OPNS502,Dr. Amit Sen,L09,Core Lecture
E,Wednesday,09:30,11:00,Macroeconomics & Global Markets,ECON502,Dr. Anand Mohan,L09,Core Lecture
E,Thursday,11:30,13:00,Corporate Strategy & Business Policy,STRT501,Dr. Vikram Shah,L09,Core Lecture
E,Friday,09:30,11:00,Human Resource Management,HRMG501,Prof. Neha Gupta,L09,Core Lecture`;

