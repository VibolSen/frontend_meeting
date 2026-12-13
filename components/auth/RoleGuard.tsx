"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import { UserRole } from "@/lib/api";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  ORGANIZER: "/organizer/dashboard",
  SUPPORT_STAFF: "/support-staff/dashboard",
  EMPLOYEE: "/employee/dashboard",
};

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, initialized } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(ROLE_HOME[user.role] || "/login");
    }
  }, [initialized, user, allowedRoles, router]);

  if (!initialized || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0b0f19]">
        <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <span className="text-xs font-semibold">{t("auth.verifyingAccess")}</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
