"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Wrench,
  Bell,
  ChevronLeft,
  ChevronRight,
  X,
  User as UserIcon,
  Settings,
} from "lucide-react";
import { api, SystemInfo } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

export interface SupportStaffSidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function SupportStaffSidebar({
  mobileOpen = false,
  onMobileClose,
}: SupportStaffSidebarProps = {}) {
  const [collapsed, setCollapsed] = useState(false);
  const [appName, setAppName] = useState("MeetingHub MMS");
  const [orgName, setOrgName] = useState("Enterprise Hub");
  const [logoUrl, setLogoUrl] = useState("/default logo/meeting-time.svg");
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const pathname = usePathname();
  const { t } = useLanguage();

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      api.system.getInfo().catch(() => null),
      api.systemSettings.getPublic().catch(() => []),
    ]).then(([info, settings]) => {
      if (!isMounted) return;
      if (info) setSystemInfo(info);
      if (Array.isArray(settings)) {
        const app = settings.find((i) => i.settingKey === "branding.app_name");
        const org = settings.find((i) => i.settingKey === "branding.organization_name");
        const logo = settings.find((i) => i.settingKey === "branding.logo_url");
        if (app?.settingValue) setAppName(app.settingValue);
        if (org?.settingValue) setOrgName(org.settingValue);
        if (logo?.settingValue) setLogoUrl(logo.settingValue);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const navItems = [
    {
      label: t("nav.supportDashboard"),
      icon: <Wrench className="w-4.5 h-4.5" />,
      href: "/support-staff/dashboard",
    },
    {
      label: t("nav.notifications"),
      icon: <Bell className="w-4.5 h-4.5" />,
      href: "/support-staff/notifications",
    },
    {
      label: t("nav.profile"),
      icon: <UserIcon className="w-4.5 h-4.5" />,
      href: "/support-staff/profile",
    },
    {
      label: t("nav.settings"),
      icon: <Settings className="w-4.5 h-4.5" />,
      href: "/support-staff/settings",
    },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-[#0f172a] border-r border-slate-200/90 dark:border-slate-800/90 transition-all duration-300 shrink-0 ${
          collapsed ? "w-20" : "w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
          <Link href="/support-staff/dashboard" className="flex items-center gap-2.5 min-w-0">
            <img
              src={logoUrl}
              alt={appName}
              className="w-8 h-8 rounded-xl object-contain bg-amber-50 p-1 border border-amber-200/70 shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{appName}</p>
                <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 truncate">
                  Support Staff • {orgName}
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70 shadow-2xs"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span className={active ? "text-amber-600 dark:text-amber-400" : "text-slate-400"}>
                  {item.icon}
                </span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && systemInfo && (
          <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 text-[10px] text-slate-400 flex items-center justify-between">
            <span>MMS v{systemInfo.version}</span>
            <span className="text-emerald-600 font-semibold">Support Ops</span>
          </div>
        )}
      </aside>
    </>
  );
}

export default SupportStaffSidebar;
