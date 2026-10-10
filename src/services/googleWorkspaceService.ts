import { ClubActivity } from '../types';
import { normalizeDateString } from './googleSheetsSync';

export interface GoogleDriveSpreadsheet {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
}

export interface CreateSheetResponse {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}

/**
 * Creates a brand new Google Spreadsheet in the user's Google Drive,
 * formatted with the exact columns and starter events for Clubs & Committees.
 */
export async function createClubEventsSpreadsheet(
  accessToken: string,
  title = 'Academix — Clubs & Committees Events Master'
): Promise<CreateSheetResponse> {
  if (!accessToken) {
    throw new Error('Google authentication required to create spreadsheet.');
  }

  const payload = {
    properties: {
      title
    },
    sheets: [
      {
        properties: {
          title: 'Club Events',
          gridProperties: {
            frozenRowCount: 1,
            columnCount: 10
          }
        },
        data: [
          {
            startRow: 0,
            startColumn: 0,
            rowData: [
              // Header Row (Row 1)
              {
                values: [
                  { userEnteredValue: { stringValue: 'Event Title' } },
                  { userEnteredValue: { stringValue: 'Club Name' } },
                  { userEnteredValue: { stringValue: 'Date' } },
                  { userEnteredValue: { stringValue: 'Time' } },
                  { userEnteredValue: { stringValue: 'Location' } },
                  { userEnteredValue: { stringValue: 'Description' } },
                  { userEnteredValue: { stringValue: 'Registration Link' } },
                  { userEnteredValue: { stringValue: 'Important' } }
                ]
              },
              // Sample Row 1
              {
                values: [
                  { userEnteredValue: { stringValue: 'Guest Lecture: AI & FinTech Leadership' } },
                  { userEnteredValue: { stringValue: 'FinVest' } },
                  { userEnteredValue: { stringValue: '2026-10-15' } },
                  { userEnteredValue: { stringValue: '17:30 - 19:00' } },
                  { userEnteredValue: { stringValue: 'Auditorium' } },
                  { userEnteredValue: { stringValue: 'Interactive guest lecture by industry leaders on algorithmic trading and business management.' } },
                  { userEnteredValue: { stringValue: 'https://forms.gle/sampleLink' } },
                  { userEnteredValue: { stringValue: 'Yes' } }
                ]
              },
              // Sample Row 2
              {
                values: [
                  { userEnteredValue: { stringValue: 'Civic Engagement Orientation' } },
                  { userEnteredValue: { stringValue: 'Nishchay' } },
                  { userEnteredValue: { stringValue: '2026-10-18' } },
                  { userEnteredValue: { stringValue: '16:00 - 17:30' } },
                  { userEnteredValue: { stringValue: 'MPH' } },
                  { userEnteredValue: { stringValue: 'Orientation for civic internship program. Attendance will be recorded.' } },
                  { userEnteredValue: { stringValue: '' } },
                  { userEnteredValue: { stringValue: 'Yes' } }
                ]
              },
              // Sample Row 3
              {
                values: [
                  { userEnteredValue: { stringValue: 'Annual Music & Band Jam' } },
                  { userEnteredValue: { stringValue: 'Cultural Committee' } },
                  { userEnteredValue: { stringValue: '2026-10-22' } },
                  { userEnteredValue: { stringValue: '18:00 - 20:30' } },
                  { userEnteredValue: { stringValue: 'Amphitheatre' } },
                  { userEnteredValue: { stringValue: 'Open mic and battle of the bands across hostel houses. All students welcome.' } },
                  { userEnteredValue: { stringValue: 'https://forms.gle/sampleJam' } },
                  { userEnteredValue: { stringValue: 'No' } }
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Google Sheets API Error (${response.status}): ${errorBody}`);
  }

  const result = await response.json();
  const spreadsheetId = result.spreadsheetId;
  const spreadsheetUrl = result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Make the file readable by anyone with the link so the app and students can sync without auth friction
  try {
    await fetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}/permissions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone'
      })
    });
  } catch (permErr) {
    console.warn('Could not set public view permission on new sheet:', permErr);
  }

  return {
    spreadsheetId,
    spreadsheetUrl,
    title: result.properties?.title || title
  };
}

/**
 * Creates a brand new Google Spreadsheet in the user's Google Drive,
 * formatted with all required columns and starter schedules for Divisions A through E.
 */
export async function createTimetableSpreadsheet(
  accessToken: string,
  title = 'Academix — Class Timetable Master (All Divisions)'
): Promise<CreateSheetResponse> {
  if (!accessToken) {
    throw new Error('Google authentication required to create spreadsheet.');
  }

  const payload = {
    properties: {
      title
    },
    sheets: [
      {
        properties: {
          title: 'Timetable',
          gridProperties: {
            frozenRowCount: 1,
            columnCount: 10
          }
        },
        data: [
          {
            startRow: 0,
            startColumn: 0,
            rowData: [
              // Header Row
              {
                values: [
                  { userEnteredValue: { stringValue: 'Division' } },
                  { userEnteredValue: { stringValue: 'Day' } },
                  { userEnteredValue: { stringValue: 'Start Time' } },
                  { userEnteredValue: { stringValue: 'End Time' } },
                  { userEnteredValue: { stringValue: 'Subject' } },
                  { userEnteredValue: { stringValue: 'Subject Code' } },
                  { userEnteredValue: { stringValue: 'Faculty' } },
                  { userEnteredValue: { stringValue: 'Classroom' } },
                  { userEnteredValue: { stringValue: 'Session Type' } }
                ]
              },
              // Sample Div A Rows
              {
                values: [
                  { userEnteredValue: { stringValue: 'A' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '09:30' } },
                  { userEnteredValue: { stringValue: '11:00' } },
                  { userEnteredValue: { stringValue: 'Financial Management - II' } },
                  { userEnteredValue: { stringValue: 'FINA502' } },
                  { userEnteredValue: { stringValue: 'Dr. Rajesh Kumar' } },
                  { userEnteredValue: { stringValue: 'L05' } },
                  { userEnteredValue: { stringValue: 'Core Lecture' } }
                ]
              },
              {
                values: [
                  { userEnteredValue: { stringValue: 'A' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '11:30' } },
                  { userEnteredValue: { stringValue: '13:00' } },
                  { userEnteredValue: { stringValue: 'Marketing Management - II' } },
                  { userEnteredValue: { stringValue: 'MKTG502' } },
                  { userEnteredValue: { stringValue: 'Prof. Sunita Rao' } },
                  { userEnteredValue: { stringValue: 'L05' } },
                  { userEnteredValue: { stringValue: 'Case Discussion' } }
                ]
              },
              // Sample Div B Rows
              {
                values: [
                  { userEnteredValue: { stringValue: 'B' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '09:30' } },
                  { userEnteredValue: { stringValue: '11:00' } },
                  { userEnteredValue: { stringValue: 'Marketing Management - II' } },
                  { userEnteredValue: { stringValue: 'MKTG502' } },
                  { userEnteredValue: { stringValue: 'Prof. Sunita Rao' } },
                  { userEnteredValue: { stringValue: 'L06' } },
                  { userEnteredValue: { stringValue: 'Core Lecture' } }
                ]
              },
              {
                values: [
                  { userEnteredValue: { stringValue: 'B' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '11:30' } },
                  { userEnteredValue: { stringValue: '13:00' } },
                  { userEnteredValue: { stringValue: 'Financial Management - II' } },
                  { userEnteredValue: { stringValue: 'FINA502' } },
                  { userEnteredValue: { stringValue: 'Dr. Rajesh Kumar' } },
                  { userEnteredValue: { stringValue: 'L06' } },
                  { userEnteredValue: { stringValue: 'Core Lecture' } }
                ]
              },
              // Sample Div C Rows
              {
                values: [
                  { userEnteredValue: { stringValue: 'C' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '09:30' } },
                  { userEnteredValue: { stringValue: '11:00' } },
                  { userEnteredValue: { stringValue: 'Human Resource Management' } },
                  { userEnteredValue: { stringValue: 'HRMG501' } },
                  { userEnteredValue: { stringValue: 'Prof. Neha Gupta' } },
                  { userEnteredValue: { stringValue: 'L07' } },
                  { userEnteredValue: { stringValue: 'Core Lecture' } }
                ]
              },
              // Sample Div D Rows
              {
                values: [
                  { userEnteredValue: { stringValue: 'D' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '09:30' } },
                  { userEnteredValue: { stringValue: '11:00' } },
                  { userEnteredValue: { stringValue: 'Corporate Strategy & Business Policy' } },
                  { userEnteredValue: { stringValue: 'STRT501' } },
                  { userEnteredValue: { stringValue: 'Dr. Vikram Shah' } },
                  { userEnteredValue: { stringValue: 'L08' } },
                  { userEnteredValue: { stringValue: 'Core Lecture' } }
                ]
              },
              // Sample Div E Rows
              {
                values: [
                  { userEnteredValue: { stringValue: 'E' } },
                  { userEnteredValue: { stringValue: 'Monday' } },
                  { userEnteredValue: { stringValue: '11:30' } },
                  { userEnteredValue: { stringValue: '13:00' } },
                  { userEnteredValue: { stringValue: 'Financial Management - II' } },
                  { userEnteredValue: { stringValue: 'FINA502' } },
                  { userEnteredValue: { stringValue: 'Dr. Rajesh Kumar' } },
                  { userEnteredValue: { stringValue: 'L09' } },
                  { userEnteredValue: { stringValue: 'Core Lecture' } }
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Google Sheets API Error (${response.status}): ${errorBody}`);
  }

  const result = await response.json();
  const spreadsheetId = result.spreadsheetId;
  const spreadsheetUrl = result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Make the file readable by anyone with the link
  try {
    await fetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}/permissions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone'
      })
    });
  } catch (permErr) {
    console.warn('Could not set public view permission on new timetable sheet:', permErr);
  }

  return {
    spreadsheetId,
    spreadsheetUrl,
    title: result.properties?.title || title
  };
}

/**
 * Lists the user's existing Google Spreadsheets in Google Drive.
 */
export async function listUserSpreadsheets(accessToken: string): Promise<GoogleDriveSpreadsheet[]> {
  if (!accessToken) return [];

  const query = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,webViewLink,modifiedTime)&orderBy=modifiedTime desc&pageSize=15`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return (data.files || []).map((f: any) => ({
    id: f.id,
    name: f.name,
    webViewLink: f.webViewLink || `https://docs.google.com/spreadsheets/d/${f.id}/edit`,
    modifiedTime: f.modifiedTime
  }));
}

/**
 * Reads event data directly from Google Sheets API using OAuth access token.
 */
export async function readSpreadsheetValuesViaApi(
  accessToken: string,
  spreadsheetId: string,
  range = 'A1:H100'
): Promise<ClubActivity[]> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to read sheet data (HTTP ${response.status})`);
  }

  const data = await response.json();
  const rows: string[][] = data.values || [];
  if (rows.length < 2) return [];

  const activities: ClubActivity[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const title = (row[0] || '').trim();
    if (!title) continue;

    const club = (row[1] || 'Club / Committee').trim();
    const rawDate = (row[2] || '').trim();
    const time = (row[3] || 'TBD').trim();
    const location = (row[4] || 'Campus').trim();
    const desc = (row[5] || 'Club event session.').trim();
    const regLink = (row[6] || '').trim();
    const imp = (row[7] || '').trim().toLowerCase();

    const normalizedDate = normalizeDateString(rawDate);
    const isImportant = imp === 'yes' || imp === 'true' || imp === '1' || imp === 'flagship';

    const act: ClubActivity = {
      id: `act-sheet-${Math.abs(hashString(`${club}-${title}-${normalizedDate}`))}`,
      title,
      clubName: club,
      date: normalizedDate || new Date().toISOString().split('T')[0],
      time,
      location,
      description: desc,
      isImportant
    };

    if (regLink && (regLink.startsWith('http://') || regLink.startsWith('https://'))) {
      act.registrationLink = regLink;
    }

    activities.push(act);
  }

  return activities;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
