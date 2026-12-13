"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { getStoredSettings } from "@/lib/settings";

export function InactivityMonitor() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!user) return;

    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const settings = getStoredSettings();
      const timeoutMinutes = Math.max(5, Number(settings.sessionTimeoutMinutes) || 60);
      timerRef.current = setTimeout(() => {
        logout();
        router.replace("/login?reason=timeout");
      }, timeoutMinutes * 60 * 1000);
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    window.addEventListener("system-settings-updated", resetTimer);
    resetTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
      window.removeEventListener("system-settings-updated", resetTimer);
    };
  }, [user, logout, router]);

  return null;
}
