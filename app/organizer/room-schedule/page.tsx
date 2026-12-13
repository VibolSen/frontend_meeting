"use client";

import React, { Suspense } from "react";
import { useRouter } from "next/navigation";
import { RoomScheduleView } from "@/components/RoomScheduleView";
import { useAuth } from "@/lib/auth";

function ScheduleContent() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      <RoomScheduleView
        currentUser={user}
        onNavigateToMeetings={() => router.push("/organizer/my-meetings")}
      />
    </div>
  );
}

export default function RoomSchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-400">
          Loading schedule view...
        </div>
      }
    >
      <ScheduleContent />
    </Suspense>
  );
}
