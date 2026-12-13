import { Suspense } from "react";
import { NotificationFullPage } from "@/components/organizer/notifications";

export const metadata = {
  title: "Support Staff Notifications | Meeting Management System",
  description: "View support task assignments and meeting alerts.",
};

export default function SupportStaffNotificationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading notifications...</div>}>
      <NotificationFullPage />
    </Suspense>
  );
}
