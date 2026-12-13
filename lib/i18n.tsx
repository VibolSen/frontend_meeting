"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api, getStoredToken } from "@/lib/api";

export type AppLanguage = "en" | "km";

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    "portal.admin": "Admin Console",
    "portal.organizer": "Organizer Workspace",
    "portal.support": "Support Staff Portal",
    "portal.employee": "Employee Portal",
    "nav.dashboard": "Dashboard Overview",
    "nav.meetings": "Meetings & Approvals",
    "nav.calendar": "Master Timeline",
    "nav.rooms": "Room Management",
    "nav.issues": "Room Issues",
    "nav.equipment": "Equipment & Inventory",
    "nav.staff": "Staff Roster",
    "nav.users": "User Management",
    "nav.departments": "Department Management",
    "nav.settings": "Settings & Governance",
    "nav.myMeetings": "My Organized Meetings",
    "nav.bookMeeting": "Book New Meeting",
    "nav.roomSchedule": "Room Schedule",
    "nav.myInvitations": "My Invitations",
    "nav.invitationsRsvps": "Invitations & RSVPs",
    "nav.mySchedule": "My Schedule & Agenda",
    "nav.notifications": "Notifications",
    "nav.supportDashboard": "Support Operations",
    "nav.profile": "My Profile",
    "common.refresh": "Refresh",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.loading": "Loading...",
    "ops.inventory": "Inventory Catalog",
    "ops.checkouts": "Check-Out / Return Log",
    "ops.catering": "Catering & Dietary",
    "ops.housekeeping": "Housekeeping Queue",
    "ops.vendors": "Vendors & SLAs",
    "ops.lowStockAlert": "Low-Stock Alerts",
    "staff.workload": "Workload Balance",
    "staff.shifts": "Shifts & Leave",
    "staff.recommended": "Auto-Select Balanced Staff",
    "chat.title": "Team & Attendee Chat",
    "digest.title": "Daily Agenda Digest & Escalation Rules",
  },
  km: {
    "portal.admin": "ផ្ទាំងគ្រប់គ្រងប្រព័ន្ធ",
    "portal.organizer": "ផ្ទាំងអ្នករៀបចំកិច្ចប្រជុំ",
    "portal.support": "ផ្ទាំងបុគ្គលិកជំនួយ",
    "portal.employee": "ផ្ទាំងបុគ្គលិក",
    "nav.dashboard": "ទិដ្ឋភាពទូទៅ",
    "nav.meetings": "កិច្ចប្រជុំ និងការអនុម័ត",
    "nav.calendar": "តារាងពេលវេលាសរុប",
    "nav.rooms": "ការគ្រប់គ្រងបន្ទប់ប្រជុំ",
    "nav.issues": "បញ្ហាបន្ទប់ប្រជុំ",
    "nav.equipment": "សម្ភារៈ និងប្រតិបត្តិការ",
    "nav.staff": "បញ្ជីបុគ្គលិកជំនួយ",
    "nav.users": "ការគ្រប់គ្រងអ្នកប្រើប្រាស់",
    "nav.departments": "ការគ្រប់គ្រងផ្នែក",
    "nav.settings": "ការកំណត់ និងអភិបាលកិច្ច",
    "nav.myMeetings": "កិច្ចប្រជុំរបស់ខ្ញុំ",
    "nav.bookMeeting": "កក់កិច្ចប្រជុំថ្មី",
    "nav.roomSchedule": "កាលវិភាគបន្ទប់",
    "nav.myInvitations": "លិខិតអញ្ជើញរបស់ខ្ញុំ",
    "nav.invitationsRsvps": "លិខិតអញ្ជើញ និងការឆ្លើយតប",
    "nav.mySchedule": "កាលវិភាគ និងរបៀបវារៈ",
    "nav.notifications": "ការជូនដំណឹង",
    "nav.supportDashboard": "ប្រតិបត្តិការជំនួយ",
    "nav.profile": "ប្រវត្តិរូបរបស់ខ្ញុំ",
    "common.refresh": "ធ្វើឱ្យស្រស់",
    "common.save": "រក្សាទុក",
    "common.cancel": "បោះបង់",
    "common.delete": "លុប",
    "common.loading": "កំពុងផ្ទុក...",
    "ops.inventory": "បញ្ជីសម្ភារៈក្នុងស្តុក",
    "ops.checkouts": "កំណត់ត្រាខ្ចី និងសងសម្ភារៈ",
    "ops.catering": "អាហារ និងតម្រូវការពិសេស",
    "ops.housekeeping": "ជួរសម្អាត និងរៀបចំបន្ទប់",
    "ops.vendors": "អ្នកផ្គត់ផ្គង់ និង SLA",
    "ops.lowStockAlert": "ការព្រមានស្តុកទាប",
    "staff.workload": "តុល្យភាពការងារបុគ្គលិក",
    "staff.shifts": "វេនធ្វើការ និងច្បាប់សម្រាក",
    "staff.recommended": "ជ្រើសរើសបុគ្គលិកដោយស្វ័យប្រវត្តិ",
    "chat.title": "ការជជែកសម្រាប់កិច្ចប្រជុំ",
    "digest.title": "របាយការណ៍ប្រចាំថ្ងៃ និងការព្រមានស្វ័យប្រវត្តិ",
  },
};

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key, fallback) => fallback || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mms-lang");
      if (saved === "km" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore SSR / privacy restrictions
    }
  }, []);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem("mms-lang", next);
      document.documentElement.lang = next;
    } catch {
      // ignore
    }
    if (getStoredToken()) {
      api.auth.updateLanguage(next).catch(() => {});
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || fallback || key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
