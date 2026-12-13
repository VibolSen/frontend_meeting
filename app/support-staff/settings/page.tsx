import { Suspense } from "react";
import { SettingsView } from "@/components/settings/SettingsView";

export const metadata = {
  title: "Support Staff Settings | Meeting Management System",
  description: "Support staff notification and workspace settings.",
};

export default function SupportStaffSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading settings...</div>}>
      <SettingsView role="EMPLOYEE" />
    </Suspense>
  );
}
