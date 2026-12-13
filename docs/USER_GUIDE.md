# Meeting Management System (MMS) — End-User Guide (v1.5.0)

Welcome to the **Meeting Management System (MMS)**. This guide explains how to use every workspace, booking workflow, collaboration feature, and doorway room kiosk across all four user roles.

> **Companion Technical Docs**: [Frontend README](../README.md) • [Backend Repository](https://github.com/VibolSen/backend_meeting) • [Backend Admin & API Guide](https://github.com/VibolSen/backend_meeting/blob/master/docs/ADMIN_AND_API_GUIDE.md)

---

## Table of Contents
1. [Getting Started & Roles](#1-getting-started--roles)
2. [Scheduling a Meeting (4-Step Slide-Over Drawer)](#2-scheduling-a-meeting-4-step-slide-over-drawer)
3. [Managing Meetings & Collaboration Tools](#3-managing-meetings--collaboration-tools)
4. [Role-by-Role Workspace Guides](#4-role-by-role-workspace-guides)
   - [Administrator (`/admin`)](#41-administrator-admin)
   - [Meeting Organizer (`/organizer`)](#42-meeting-organizer-organizer)
   - [Employee (`/employee`)](#43-employee-employee)
   - [Support Staff (`/support-staff`)](#44-support-staff-support-staff)
5. [Digital Signage Room Kiosks (`/room-display/[roomId]`)](#5-digital-signage-room-kiosks-room-displayroomid)
6. [Settings, Language (EN/KM), Theme & Security](#6-settings-language-enkm-theme--security)
7. [Telegram Bot Commands & Calendar Sync](#7-telegram-bot-commands--calendar-sync)
8. [Troubleshooting & FAQ](#8-troubleshooting--faq)

---

## 1. Getting Started & Roles

### Signing In
1. Open the app at `http://localhost:3000` (or your organization's deployed URL) and click **Sign In** (`/login`).
2. Enter your corporate email and password provisioned by your Administrator.
3. After signing in, you are automatically redirected to your role's workspace.

### User Roles & Permissions
| Role | Workspace | Key Capabilities |
| :--- | :--- | :--- |
| **Administrator (`ADMIN`)** | `/admin/*` | Full governance: approve/reject boardrooms, manage rooms, equipment, vendors, catering, housekeeping, staff shifts, departments, users, policies, audit logs, analytics, events, visitors, and developer integrations. |
| **Organizer (`ORGANIZER`)** | `/organizer/*` | Schedule single or recurring meetings, manage agendas/minutes/polls/attachments/tasks, assign support staff and equipment, and track attendee RSVPs. |
| **Employee (`EMPLOYEE`)** | `/employee/*` | View personal schedule, accept/decline invitations, manage personal action items, report room issues, and book rooms (if granted `FULL_ACCESS`). |
| **Support Staff (`SUPPORT_STAFF`)** | `/support-staff/*` | View assigned meetings and setup/teardown/support tasks, manage availability shifts, and track/resolve room facility issues. |

> **Booking Access Levels**: Admins can set an account to `FULL_ACCESS` (can schedule meetings) or `VIEW_ONLY` (can attend meetings and view schedules, but cannot create new reservations).

---

## 2. Scheduling a Meeting (4-Step Slide-Over Drawer)

Click **Schedule a Meeting** from your dashboard or navigation to open the **Right-Side Slide-Over Drawer** (also available as a standalone page at `/organizer/book-meeting` and `/employee/book-meeting`).

The drawer pins the **title, live booking summary, and 4-step progress bar** at the top and the **Back / Next / Confirm** actions at the bottom while you scroll. You can click any completed step in the top bar to jump back and edit it.

### Step 1 — Details & Time
- **Quick Templates**: Click a template pill (if configured) to pre-fill title, agenda, duration, and default equipment.
- **Title & Agenda**: Enter a clear meeting title and optional agenda/notes.
- **Date & Time**: Pick your date, start time, and end time within facility operating hours. Use the quick duration chips (**`30m`**, **`1h`**, **`90m`**) to set the end time in one click.
- **Optional Enhancements (Pill Bar)**:
  - **Find-a-Time**: Click to automatically find open time slots and recommended rooms for your chosen date. Click any suggested chip to apply the slot and room immediately.
  - **Hybrid Video**: Toggle on to attach a **Zoom**, **Microsoft Teams**, or **Google Meet** link (leave the URL blank to auto-generate one).
  - **Recurring**: Toggle on to create a `DAILY`, `WEEKLY`, `BI_WEEKLY`, or `MONTHLY` series with day-of-week selectors, session count, and an option to skip conflicted dates.
  - **Confidential**: Toggle on to hide the meeting title, agenda, and video link from non-participants on public room calendars.

### Step 2 — Room Selection
- View real-time room status (**Available** vs. **Occupied**) for your chosen time window.
- **Filter Pills**: Filter by **Site / Campus** (multi-site setups) and **WCAG 2.1 AA Accessibility** (`Wheelchair`, `Hearing Loop`, `Braille`).
- **Auto-Confirm vs. Approval Required**: Rooms below the corporate capacity threshold confirm immediately; large rooms/boardrooms show **Approval Req.** and route to the Admin approval queue.
- **Room Waitlist**: If your preferred room is occupied, click **Join Waitlist (Auto-Book if Cancelled)** on that room card to be automatically booked if the slot opens up.
- **Recurring Conflict Check**: For recurring bookings, click **Verify Occurrences** after selecting a room to inspect availability across every date in the series.

### Step 3 — Equipment, Support Staff & Attendees
- **Equipment & Catering**: Use `-` / `+` steppers to request projectors, microphones, refreshments, or supplies. Inventory is checked live and automatically restored if the meeting cancels.
- **Support Staff**: Assign available technicians, receptionists, or facilitators, or click **Auto-Select Balanced Staff** to assign the free staff member with the lowest weekly workload.
- **Invite Attendees**: Search people by name, email, or department and click to add them. A live capacity pill (`selected / capacity seats`) prevents exceeding physical room capacity.

### Step 4 — Review & Confirm
- Review the meeting summary (date/time, room, active badges for Hybrid/Recurring/Confidential, equipment, staff, and participants) and click **Confirm & Book Meeting**.

---

## 3. Managing Meetings & Collaboration Tools

Click any meeting card or timeline entry to open the **Meeting Details Modal**:

- **Lifecycle Actions**: Check in when the meeting starts (preventing automatic no-show room release), **End Early** to free the room immediately, edit details, or cancel (restoring reserved equipment automatically).
- **Approval History**: View all admin approval/rejection decisions, timestamps, and reviewer comments.
- **Agenda Builder**: Create time-boxed agenda items with owners and durations.
- **Live Polls**: Launch multiple-choice polls, cast votes, and close voting to record decisions.
- **Meeting Chat**: Post quick notes and links directly inside the meeting thread.
- **Meeting Minutes (MOM) & Unified Tasks**: Record discussion notes and decisions, then assign follow-up tasks (`ACTION_ITEM`, `SETUP`, `TEARDOWN`, `SUPPORT`) with due dates and track completion.
- **Attachments**: Upload decks or documents and download them securely (authenticated download).
- **Post-Meeting Feedback**: Submit ratings and comments after a session ends.
- **Calendar Sync**: Export a single `.ics` file or open a pre-filled Google Calendar link.

---

## 4. Role-by-Role Workspace Guides

### 4.1 Administrator (`/admin`)
- **Dashboard (`/admin/dashboard`)**: Monitor live facility occupancy, peak booking heatmaps, **Cost & Chargeback** reports, **Meeting Load** analytics, and export CSV reports.
- **Master Timeline (`/admin/master-timeline`)**: Visual Gantt schedule across all rooms with quick click-to-book slots.
- **Meetings & Approvals (`/admin/meetings-approvals`)**: Approve or reject pending boardroom bookings with comments, and switch to the **Events & Visitor Center** to manage multi-room events, visitor passes, QR check-ins, and live emergency headcount.
- **Room Management (`/admin/room-management`)**: Add/edit conference rooms, configure multi-site locations, hourly rates, WCAG accessibility features, blackout dates, and open doorway kiosk links.
- **Equipment Inventory (`/admin/equipment-inventory`)**: Manage stock quantities and use the **Operations Hub** tabs for **Vendors**, **Catering Orders**, **Equipment Check-outs/Returns**, and **Housekeeping Tasks**.
- **Staff Roster (`/admin/staff-roster`)**: Manage support personnel, configure **Staff Shifts**, and inspect weekly workload distribution.
- **Room Issues (`/admin/room-issues`)**: Triage facility maintenance tickets (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`) and restore rooms after maintenance.
- **Department & User Management (`/admin/department-management`, `/admin/user-management`)**: Set department monthly hour/budget quotas, provision accounts, assign roles, control `FULL_ACCESS`/`VIEW_ONLY`, and bulk-import users via Excel/CSV.
- **Audit Logs (`/admin/audit-logs`)**: Filter administrative actions by date/entity and export authenticated CSV audit logs.

### 4.2 Meeting Organizer (`/organizer`)
- **Dashboard (`/organizer/dashboard`)**: View upcoming hosted meetings, pending approvals, and quick booking shortcuts.
- **My Meetings (`/organizer/my-meetings`)**: Manage all hosted sessions, minutes, polls, attachments, and tasks.
- **My Invitations (`/organizer/my-invitations`)**: Respond (`Accept` / `Decline`) to meetings you were invited to.
- **Room Schedule (`/organizer/room-schedule`)**: Inspect room availability across the day and click open slots to book.

### 4.3 Employee (`/employee`)
- **Dashboard (`/employee/dashboard`)**: Check today's schedule, pending invitations, and personal action items checklist (toggle items complete directly from the dashboard).
- **My Schedule (`/employee/my-schedule`)** & **My Invitations (`/employee/my-invitations`)**: Track attendance and respond to invites.
- **Room Schedule (`/employee/room-schedule`)** & **Book Meeting (`/employee/book-meeting`)**: Browse room availability and reserve spaces (when `FULL_ACCESS` is enabled).

### 4.4 Support Staff (`/support-staff`)
- **Support Dashboard (`/support-staff/dashboard`)**: View meetings you are assigned to support, complete `SETUP` / `TEARDOWN` / `SUPPORT` checklists, manage your shift schedule, and report or inspect room issues.
- **Notifications, Settings & Profile**: Manage personal alerts, language/theme preferences, and Telegram reminder settings.

---

## 5. Digital Signage Room Kiosks (`/room-display/[roomId]`)

Mount a tablet outside any conference room and open `/room-display/{roomId}` (for example `/room-display/1`):

- **Live Status Banner**:
  - **Green (`AVAILABLE`)**: Room is free — tap **Quick Book** to reserve immediately.
  - **Amber (`STARTING SOON`)**: Upcoming meeting starts shortly — tap **Check In** to hold the room.
  - **Red (`OCCUPIED`)**: Displays current meeting title (masked if Confidential), host, time remaining, and **End Early**.
- **Report Facility Issue**: Tap **Report Issue** on the tablet to log AV, HVAC, network, or cleanliness issues directly to Facilities. High/Critical reports automatically flag the room `UNDER_MAINTENANCE`.

---

## 6. Settings, Language (EN/KM), Theme & Security

Open **Settings & Preferences** from your sidebar. The Settings header and collapsible left sub-sidebar stay sticky while you scroll through each section:

- **General**: Display preferences, timezone, and **Language (`English` / `ភាសាខ្មែរ Khmer`)** — you can also switch language and **Light / Dark Mode** anytime from the top header bar.
- **Meeting Defaults**: Default duration, check-in grace period, and operating hours (admin-only policies are locked for non-admins).
- **Notifications**: Configure personal Telegram Chat ID, reminder lead time, channel preferences (`IN_APP`, `EMAIL`, `TELEGRAM`), and (for Admins) customize alert templates.
- **Security & Privacy**: Enable **Two-Factor Authentication (2FA)**, view **SSO** status, **Revoke Other Active Sessions**, download a **GDPR Personal Data Export**, and (for Admins) run data retention purges.
- **System Policies (Admin)**: Configure operating hours, advance booking window, weekend rules, approval capacity threshold, and custom policy rules.
- **Developer Integrations (Admin)**: Create scoped **API Keys** and register outbound **Webhooks**.

---

## 7. Telegram Bot Commands & Calendar Sync

### Interactive Telegram Bot
Once your Telegram Chat ID is linked under **Settings → Notifications**, you can message the corporate bot directly:
- `/help` — Show available commands
- `/status` — View your upcoming meetings today
- `/tasks` — List your open action items
- `/book` — Start a quick booking request
- `/rsvp` — Respond to pending invitations
- `/cancel` — Cancel an upcoming meeting

### Calendar Sync (`.ics`)
Subscribe to your live personal feed from **Settings** or via `GET /api/calendar-sync/feed/{userId}.ics` in Google Calendar, Outlook, or Apple Calendar, or export individual `.ics` files from any Meeting Details modal.

---

## 8. Troubleshooting & FAQ

- **"Booking Restricted (View Only)"**: Your account's booking access is set to `VIEW_ONLY`. Ask an Administrator to switch it to `FULL_ACCESS` in **User Management**.
- **"Weekend bookings are restricted" / "Outside operating hours"**: Your organization's booking policy restricts reservations to configured hours/weekdays. Admins can adjust this under **Settings → System Policies**.
- **"Room Capacity Reached"**: The selected attendee count matches the room's physical seat limit. Choose a larger room in Step 2 or reduce attendees.
- **Meeting stuck in `PENDING`**: Rooms at or above the approval capacity threshold require an Administrator to approve them in **Meetings & Approvals**.
- **Session expired automatically**: For security, `InactivityMonitor` signs out idle sessions and redirects to `/login`. Simply sign back in to resume.
