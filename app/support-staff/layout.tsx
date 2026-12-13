"use client";

import React, { useState } from "react";
import Header from "@/components/headers/Header";
import SupportStaffSidebar from "@/components/sidebars/SupportStaffSidebar";
import { NotificationsDrawer } from "@/components/NotificationsDrawer";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { InactivityMonitor } from "@/components/auth/InactivityMonitor";
import { useAuth } from "@/lib/auth";

export default function SupportStaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user } = useAuth();

  return (
    <RoleGuard allowedRoles={["SUPPORT_STAFF", "ADMIN"]}>
      <InactivityMonitor />
      <div className="flex h-screen bg-slate-50 dark:bg-[#0b0f19] overflow-hidden font-sans selection:bg-amber-600 selection:text-white transition-colors duration-200">
        <SupportStaffSidebar
          mobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          <Header
            portalRole="SUPPORT_STAFF"
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onOpenNotifications={() => setNotificationsOpen(true)}
          />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 lg:p-5 bg-slate-50/50 dark:bg-[#0b0f19]">
            <div className="max-w-7xl mx-auto w-full">{children}</div>
          </main>
        </div>

        <NotificationsDrawer
          isOpen={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
          userId={user?.userId || 0}
        />
      </div>
    </RoleGuard>
  );
}
