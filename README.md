# Meeting Management System (MMS) — Enterprise Frontend Application (v1.5.0)

A modern enterprise web application engineered with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. Built as a complete corporate meeting and facility logistics platform featuring four role-governed workspaces (**Admin**, **Organizer**, **Employee**, and **Support Staff**), a redesigned right-side slide-over booking drawer, bilingual English/Khmer support, enterprise analytics & operations hubs, and standalone digital signage kiosks for room tablets.

---

## 🔗 Companion Backend Repository & Guides

This frontend connects to the companion Spring Boot REST API:

- **Backend Repository**: 👉 **[VibolSen/backend_meeting](https://github.com/VibolSen/backend_meeting)** (Local: `../backend_meeting`)
- **End-User Guide**: 👉 **[`docs/USER_GUIDE.md`](./docs/USER_GUIDE.md)**
- **Backend Admin, Security & Deployment Guide**: 👉 **[`docs/ADMIN_AND_API_GUIDE.md`](https://github.com/VibolSen/backend_meeting/blob/master/docs/ADMIN_AND_API_GUIDE.md)**
- **Stack**: Spring Boot 4.2.0 (Java 25), Hibernate ORM 7.4.x, Spring Security (JWT + Kiosk Token), MySQL 8.0+
- **Default API Base URL**: `http://localhost:8080/api` (configured via `NEXT_PUBLIC_API_URL` in `.env.local`)
- **Quick Start**:
  ```powershell
  git clone https://github.com/VibolSen/backend_meeting.git
  cd backend_meeting
  .\mvnw.cmd spring-boot:run
  ```

---

## 🌟 Key Application Highlights

- **4 Role-Governed Workspaces**: Dedicated layouts and navigation for **Admins** (`/admin/*`), **Organizers** (`/organizer/*`), **Employees** (`/employee/*`), and **Support Staff** (`/support-staff/*`), enforced via `RoleGuard` and `InactivityMonitor`.
- **Right-Side Slide-Over 4-Step Booking Drawer (`BookingModal` + `BookingWizard`)**:
  - Full-height slide-over panel with pinned top header, clickable 4-step segmented progress bar, and pinned bottom action footer.
  - **Step 1 (Details & Time)**: Quick templates strip, 3-column Date/Start/End selector with one-click duration chips (`30m`, `1h`, `90m`), and collapsible feature pills for **Find-a-Time Solver**, **Hybrid Video** (Zoom / Teams / Google Meet), **Recurring Series**, and **Confidential Mode**.
  - **Step 2 (Room Selection)**: Live conflict detection, **Multi-Site** and **WCAG 2.1 AA Accessibility** filters (`Wheelchair`, `Hearing Loop`, `Braille`), **Room Waitlist** enrollment on occupied rooms, and recurring series availability preview.
  - **Step 3 (Logistics & Attendees)**: Equipment stock steppers, **Auto-Select Balanced Staff** workload recommendation, searchable attendee picker, and real-time room capacity enforcement.
  - **Step 4 (Review & Confirm)**: Structured summary with auto-confirm vs. admin-approval badges.
- **Sticky Settings & Preferences Hub**: Fixed header and collapsible left sub-sidebar across General, Meeting Defaults, Notifications & Telegram Templates, Security (2FA, SSO, GDPR Export, Session Revocation), System Policies, and Developer Integrations (API Keys & Webhooks).
- **Rich Meeting Collaboration Modal**: Time-boxed agenda builder, live polls & voting, meeting chat, post-meeting feedback, formal Meeting Minutes (MOM), authenticated file attachment uploads/downloads, unified tasks/action items, approval history, and `.ics` / Google Calendar sync.
- **Operations, Events & Enterprise Analytics**: Vendors, catering orders, equipment check-out/return, housekeeping tasks, multi-room events, visitor passes with QR check-in & emergency headcount, facility room issue tracking, and Cost/Chargeback & Meeting Load dashboards with authenticated CSV export.
- **Bilingual UI & Adaptive Theme**: Instant **English (`en`) / Khmer (`km`)** language switching (`lib/i18n.tsx`) and Light/Dark theme support.
- **Digital Signage Room Kiosks (`/room-display/[roomId]`)**: Full-screen doorway tablet interface with live occupancy states (`AVAILABLE`, `OCCUPIED`, `STARTING_SOON`), countdown timers, quick booking, check-in, early end, and on-kiosk issue reporting.

---

## 🛠️ Technology Stack

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Next.js** | 16.3.6 (App Router + Turbopack) | React framework, routing, and optimized production builds |
| **React** | 19.2.8 | Component runtime |
| **TypeScript** | 5.x | Strict static typing |
| **Tailwind CSS** | v4.0 | Utility-first styling with `@custom-variant dark` |
| **Framer Motion** | 13.x | Slide-over drawer and UI micro-interactions |
| **Lucide React** | Latest | Enterprise iconography |
| **SheetJS (`xlsx`)** | 0.18.5 | Excel (`.xlsx`) and CSV bulk import/export |

---

## 🖥️ Workspaces & Route Map

### Public & Shared Routes
- `/` — Interactive Futuristic Launchpad gateway
- `/login` (and `/signup` redirect) — Corporate JWT Sign In
- `/portal` — Authenticated role landing redirector
- `/settings` & `/profile` — Role-guarded global settings and profile routes
- `/room-display/[roomId]` — Wall-mounted Digital Signage Kiosk display

### Administrator Workspace (`/admin`)
- `/admin/dashboard` — Facility KPIs, occupancy heatmaps, Cost/Chargeback & Meeting Load analytics
- `/admin/master-timeline` — Full-facility Gantt timeline visualizer
- `/admin/meetings-approvals` — Boardroom approval queue, approval history, Events & Visitor Center
- `/admin/room-management` — Multi-site rooms, WCAG accessibility tags, blackout dates & kiosk links
- `/admin/equipment-inventory` — Equipment stock & Operations Hub (Vendors, Catering, Checkouts, Housekeeping)
- `/admin/staff-roster` — Support staff directory, shifts & weekly workload balancing
- `/admin/room-issues` — Facility maintenance & incident management console
- `/admin/department-management` — Departments, hour quotas & monthly budget quotas
- `/admin/user-management` — User provisioning, 4 roles, `FULL_ACCESS`/`VIEW_ONLY`, Excel/CSV import
- `/admin/audit-logs` — Immutable administrative audit trail with authenticated CSV export
- `/admin/settings` & `/admin/profile` — Sticky Settings Hub, Telegram templates, Policies & Developer Integrations

### Organizer Workspace (`/organizer`)
- `/organizer/dashboard`, `/organizer/book-meeting`, `/organizer/my-meetings`, `/organizer/my-invitations`, `/organizer/room-schedule`, `/organizer/notifications`, `/organizer/settings`, `/organizer/profile`

### Employee Workspace (`/employee`)
- `/employee/dashboard`, `/employee/book-meeting`, `/employee/my-schedule`, `/employee/my-invitations`, `/employee/room-schedule`, `/employee/notifications`, `/employee/settings`, `/employee/profile`

### Support Staff Workspace (`/support-staff`)
- `/support-staff/dashboard` — Assigned meetings, setup/teardown/support checklists, shifts & room issues
- `/support-staff/notifications`, `/support-staff/settings`, `/support-staff/profile`

---

## 📁 Project Directory Structure

```text
frontend_meeting/
├── app/
│   ├── page.tsx                        # Launchpad Gateway
│   ├── login/ & signup/                # Corporate Sign In
│   ├── portal/                         # Role Router
│   ├── settings/ & profile/            # Guarded Shared Routes
│   ├── room-display/[roomId]/          # Digital Signage Kiosk Tablet View
│   ├── admin/                          # Administrator Workspace (12 pages)
│   │   ├── dashboard/
│   │   ├── master-timeline/
│   │   ├── meetings-approvals/
│   │   ├── room-management/
│   │   ├── equipment-inventory/
│   │   ├── staff-roster/
│   │   ├── room-issues/
│   │   ├── department-management/
│   │   ├── user-management/
│   │   ├── audit-logs/
│   │   ├── settings/
│   │   └── profile/
│   ├── organizer/                      # Organizer Workspace (8 pages)
│   ├── employee/                       # Employee Workspace (8 pages)
│   └── support-staff/                  # Support Staff Workspace (4 pages)
├── components/
│   ├── BookingModal.tsx                # Right-Side Slide-Over Drawer Wrapper
│   ├── BookingWizard.tsx               # 4-Step Meeting Wizard (Drawer & Page variants)
│   ├── auth/                           # AuthPage, RoleGuard, InactivityMonitor
│   ├── dashboard/                      # Analytics, Heatmaps, Cost/Load & Action Items
│   ├── events/                         # Event & Visitor Management Center
│   ├── meetings/                       # Details, Minutes, Agenda, Polls, Chat, Feedback
│   ├── resources/                      # Rooms, Issues, Operations Hub, Staff Shifts
│   ├── settings/                       # Sticky Settings Tabs & Developer Integrations
│   ├── sidebars/                       # Admin, Organizer, Employee & Support Staff Sidebars
│   └── ui/                             # Reusable UI Primitives
└── lib/
    ├── api.ts                          # Typed REST Client, JWT & Authenticated Downloads
    ├── auth.tsx                        # Auth Context, Session & Role State
    ├── i18n.tsx                        # Bilingual English (en) / Khmer (km) Context
    └── calendarSync.ts                 # iCalendar (.ics) & Google Calendar Helpers
```

---

## ⚡ Getting Started

### Prerequisites
- **Node.js** 18.18+ or 20+
- **Spring Boot Backend** running on `http://localhost:8080` (see **[VibolSen/backend_meeting](https://github.com/VibolSen/backend_meeting)**)

### 1. Install Dependencies
```bash
git clone https://github.com/VibolSen/frontend_meeting.git
cd frontend_meeting
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_KIOSK_TOKEN=mms-kiosk-local-token
# Optional: enable quick role login presets in non-dev environments
# NEXT_PUBLIC_ENABLE_DEMO_LOGIN=true
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Type-Check & Production Build
```bash
npx tsc --noEmit
npm run build
npm run start
```
