import { Suspense } from "react";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata = {
  title: "Support Staff Profile | Meeting Management System",
  description: "View and manage support staff account details.",
};

export default function SupportStaffProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading profile...</div>}>
      <ProfileView preferredRole="SUPPORT_STAFF" />
    </Suspense>
  );
}
