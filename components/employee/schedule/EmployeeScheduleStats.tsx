"use client";

import React from "react";
import { Calendar, Check, Clock, Timer } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface EmployeeScheduleStatsProps {
  totalCount: number;
  acceptedCount: number;
  pendingCount: number;
  totalHours: number;
}

export function EmployeeScheduleStats({
  totalCount,
  acceptedCount,
  pendingCount,
  totalHours,
}: EmployeeScheduleStatsProps) {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {t("empSched.stats.totalSessions")}
          </span>
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Calendar className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black text-slate-900 tracking-tight font-mono">
          {totalCount}
        </div>
        <p className="text-[10px] text-slate-400 mt-0.5">{t("empSched.stats.assignedToYou")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {t("empSched.stats.confirmedRsvps")}
          </span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <Check className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black text-slate-900 tracking-tight font-mono">
          {acceptedCount}
        </div>
        <p className="text-[10px] text-slate-400 mt-0.5">{t("empSched.stats.participationConfirmed")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {t("empSched.stats.awaitingRsvp")}
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black text-slate-900 tracking-tight font-mono">
          {pendingCount}
        </div>
        <p className="text-[10px] text-slate-400 mt-0.5">{t("empSched.stats.responsesPending")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {t("empSched.stats.estimatedDuration")}
          </span>
          <div className="w-8 h-8 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
            <Timer className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black text-slate-900 tracking-tight font-mono">
          {t("analytics.hrsUnit", { count: totalHours.toFixed(1) })}
        </div>
        <p className="text-[10px] text-slate-400 mt-0.5">{t("empSched.stats.totalDuration")}</p>
      </div>
    </div>
  );
}

export default EmployeeScheduleStats;
