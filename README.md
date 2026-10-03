# AcadeMIX — NMIMS Hyderabad Student Dashboard

> **Tagline:** Everything you need for your academic day.  
> **Target Audience:** School of Business Management (SBM) — MBA First Year (with Second Year portal redirection).

---

## 1. What was Built

AcadeMIX is a daily academic command center inspired by modern Apple design principles (minimalistic, spacious, neutral typography, rounded containers, smooth micro-interactions, dark/light theme detection).

### Key Features Implemented:
1. **Landing Page & Returning User Detection:**
   - First visit presents choice between **First Year** and **Second Year**.
   - Second Year redirects to configurable `SECOND_YEAR_DASHBOARD_URL`.
   - Returning visits remember the student and automatically land on their dashboard without re-selecting.
2. **First Year Onboarding Flow:**
   - Selection of Division (`A`, `B`, `C`, `D`, `E`).
   - Selection of official NMIMS academic group (`Group 1` to `Group 8`).
   - Student identification from group roster to personalize greetings.
   - Anonymous device UUID generation stored locally (`academix_device_id`).
3. **Dynamic Time-Based Dashboard:**
   - **Morning (6:00 AM – 11:59 AM):** Breakfast menu, Today's Division Classes, Today's Pre-reads & Tasks, Deadlines, Clubs & Committees.
   - **Noon (12:00 PM – 2:30 PM):** Lunch menu, Remaining Classes Today (classes already finished are automatically filtered out).
   - **Afternoon Transition (2:30 PM – 3:00 PM):** Evening preparation state with snacks countdown.
   - **Evening (3:00 PM – 6:30 PM):** High Tea & Snacks menu, Tomorrow's Academic Preparation & Pre-reads, Evening Club Events.
   - **Pre-Dinner Transition (6:30 PM – 7:00 PM):** Dinner preview & tomorrow's schedule overview.
   - **Night (7:00 PM onwards):** Dinner menu, Tomorrow's Classes for student's division, Tomorrow's Pre-reads.
   - **Automatic Phase Updates:** Checks time every 30 seconds without requiring a page refresh.
   - **Time Phase Simulator:** Built-in switcher to instantly preview and test Morning, Noon, Evening, and Night states at any time.
4. **Timetable System:**
   - Division-filtered schedules (Division A sees A, Division E sees E).
   - Real-time lecture status indicators: `NOW` (pulsing indicator), `Completed`, or `Upcoming`.
5. **Food Menu System:**
   - Centralized weekly menu for Breakfast, Lunch, High Tea / Snacks, and Dinner.
6. **Task & Deadline Manager:**
   - Add/edit/delete/check-off Pre-reads, Homework, Case Studies, and Assignments.
   - Automatic overall progress calculation (`X of Y completed`) plus breakdown by category (Homework, Pre-reads, Assignments, Other).
7. **Official Examinations & Holiday Calendar:**
   - Shared exam schedule with date, time, venue, and nearest-exam preview.
   - Holiday calendar with live countdown (`X days away`).
8. **Directory & Portals:**
   - Clickable `tel:` and `mailto:` contact directory for Dean, Chairperson, Medical Center, Warden, and IT Helpdesk.
   - Single-click launch buttons for Student Portal (SVKM), SAP Portal, Leave Portal, Library, and Superset.
   - Prominent Google Drive Study Material card.
9. **Settings & Data Management:**
   - Light / Dark / System mode toggle.
   - Division & Group switcher.
   - Export JSON backup / Restore JSON with schema validation.
   - Reset AcadeMIX (removes student-specific settings without wiping shared college data).
10. **Centralized Admin Console:**
    - PIN protected (`1234` or `nmims`).
    - Visual editors for Menus, Timetables, Groups, Exams, Holidays, Contacts, and Drive links.
    - Updates reflect instantly across all student screens.
11. **PWA-Ready:**
    - Web app manifest (`manifest.json`), Apple touch icons, and mobile-friendly responsive layout.

---

## 2. Project Architecture

```
/
├── public/
│   ├── manifest.json            # PWA Web App Manifest
│   ├── icon-192.svg             # 192px app icon
│   ├── icon-512.svg             # 512px app icon
│   └── academix-project.zip     # Downloadable deployment zip package
├── src/
│   ├── config/
│   │   └── appConfig.ts         # Centralized URLs & college constants
│   ├── types/
│   │   └── index.ts             # Strict TypeScript definitions
│   ├── data/
│   │   └── initialData.ts       # Realistic seed data (NMIMS MBA courses, menus, groups)
│   ├── services/
│   │   ├── storage.ts           # Local persistence & JSON backup/restore
│   │   └── dataService.ts       # Centralized shared college data & real-time pub/sub
│   ├── utils/
│   │   └── timeUtils.ts         # Asia/Kolkata date, time-period & timetable business logic
│   ├── components/
│   │   ├── common/              # Header, NavigationTabs, Modals
│   │   ├── cards/               # ClassCard, MealCard, TaskCard, DeadlineCard, etc.
│   │   ├── landing/             # First Year / Second Year landing page
│   │   ├── onboarding/          # Division, Group & Identity selection
│   │   ├── dashboard/           # Dynamic time-based command center
│   │   ├── timetable/           # Interactive weekly timetable
│   │   ├── tasks/               # Student task & progress tracker
│   │   ├── menu/                # 7-day dining hall menu
│   │   ├── group/               # Group roster & team project view
│   │   ├── exams/               # Exam timetable & countdown holidays
│   │   ├── directory/           # Contacts, portals & Drive links
│   │   ├── settings/            # Appearance, division change, backup/restore
│   │   └── admin/               # PIN-gated central administrative manager
│   ├── App.tsx                  # Master application entry & routing flow
│   ├── index.css                # Apple font stack & Tailwind CSS
│   └── main.tsx
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 3. How to Run Locally

### Prerequisites:
- Node.js 18+ or 20+
- npm or pnpm

### Steps:
1. Extract the downloaded `academix-project.zip` into a directory.
2. In your terminal, run:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 4. How to Deploy

### Build for Production:
```bash
npm run build
```
This produces an optimized static build in the `dist/` directory.

### Deployment Options:
- **Vercel / Netlify / Cloudflare Pages:** Push to GitHub and deploy the repository. Build command: `npm run build`, output directory: `dist`.
- **Docker / Cloud Run:** Use a lightweight `nginx:alpine` image serving the `dist/` folder.
- **Node.js Server:** Run `npx serve dist -s -p 3000`.

---

## 5. Replacing Placeholders with Real College Information

Edit `src/config/appConfig.ts` or set the corresponding environment variables in `.env`:

| Parameter | File Location | Purpose |
|---|---|---|
| `SECOND_YEAR_DASHBOARD_URL` | `src/config/appConfig.ts` | Destination when clicking "Enter Second Year" |
| `STUDY_MATERIAL_DRIVE_URL` | `src/config/appConfig.ts` | Google Drive folder for faculty PPTs & case studies |
| `LEAVE_PORTAL_URL` | `src/config/appConfig.ts` | Student out-pass & hostel leave portal |
| `STUDENT_PORTAL_URL` | `src/config/appConfig.ts` | Official SVKM Student Portal |
| `SAP_PORTAL_URL` | `src/config/appConfig.ts` | SVKM SAP ERP fee & transcript portal |
| `COLLEGE_TIMEZONE` | `src/config/appConfig.ts` | Set to `'Asia/Kolkata'` |

---

## 6. Centralized Administrative Management

You can update data in real-time from the built-in Admin Console:
1. Click the **Admin** button in the top right corner of the dashboard (or on the Landing page).
2. Enter the admin passcode: **`1234`** or **`nmims`**.
3. Use the visual tabs to update:
   - **Dining Menus:** Edit Breakfast, Lunch, Snacks, and Dinner for each day of the week.
   - **Timetables:** Add, edit, or delete lectures for Divisions A through E.
   - **Student Groups:** Update rosters, team leaders, and assigned case topics.
   - **Examinations & Holidays:** Schedule trimester exams and add official college breaks.
   - **Important Contacts & Drive Links:** Update phone numbers, emails, and links.
4. Click **Download Deployment ZIP** in Settings or Admin to download the latest project bundle anytime!
