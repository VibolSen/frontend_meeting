"use client";

import React from "react";
import Link from "next/link";
import { Search, Calendar, CalendarPlus, Filter, Lock, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { User } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

export type ScheduleTimeframe = "all" | "today" | "week" | "past";
export type ScheduleRsvpFilter = "all" | "ACCEPTED" | "PENDING" | "DECLINED";

interface EmployeeScheduleHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  timeframe: ScheduleTimeframe;
  onTimeframeChange: (timeframe: ScheduleTimeframe) => void;
  rsvpFilter: ScheduleRsvpFilter;
  onRsvpFilterChange: (filter: ScheduleRsvpFilter) => void;
  totalCount: number;
  onOpenBooking?: () => void;
  currentUser?: User | null;
}

export function EmployeeScheduleHeader({
  searchQuery,
  onSearchChange,
  timeframe,
  onTimeframeChange,
  rsvpFilter,
  onRsvpFilterChange,
  totalCount,
  onOpenBooking,
  currentUser,
}: EmployeeScheduleHeaderProps) {
  const { t } = useLanguage();
  const isViewOnly = currentUser?.bookingAccess === "VIEW_ONLY";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      {/* Top Title & Total Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-slate-900">{t("nav.mySchedule")}</h1>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                {t("empSched.sessionsBadge", { count: totalCount })}
              </span>
              {isViewOnly && (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Eye className="w-3 h-3 text-amber-600" />
                  <span>{t("empDash.viewOnlyProbation")}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {t("empSched.headerSubtitle")}
            </p>
          </div>
        </div>

        {/* Actions & Timeframe Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          {onOpenBooking && (
            <button
              type="button"
              onClick={onOpenBooking}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                isViewOnly
                  ? "text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300"
                  : "text-white bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20"
              }`}
              title={
                isViewOnly
                  ? t("empDash.viewOnlyTitle")
                  : t("empDash.bookNewMeetingTitle")
              }
            >
              {isViewOnly ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t("empDash.viewOnlyProbation")}</span>
                </>
              ) : (
                <>
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>{t("orgDash.qa.bookMeeting")}</span>
                </>
              )}
            </button>
          )}

          <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => onTimeframeChange("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeframe === "all"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("empSched.tf.allUpcoming")}
            </button>
            <button
              onClick={() => onTimeframeChange("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeframe === "today"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("empSched.tf.today")}
            </button>
            <button
              onClick={() => onTimeframeChange("week")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeframe === "week"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("empSched.tf.thisWeek")}
            </button>
            <button
              onClick={() => onTimeframeChange("past")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeframe === "past"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("empSched.tf.past")}
            </button>
          </div>
        </div>
      </div>

      {/* Search and RSVP Status Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("empSched.searchPlaceholder")}
            className="pl-9 text-xs h-9"
          />
        </div>

        {/* RSVP Status Filter Pills */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" />
            {t("empSched.rsvpLabel")}
          </span>

          <button
            onClick={() => onRsvpFilterChange("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              rsvpFilter === "all"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t("common.all")}
          </button>
          <button
            onClick={() => onRsvpFilterChange("ACCEPTED")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              rsvpFilter === "ACCEPTED"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
            }`}
          >
            {t("status.ACCEPTED")}
          </button>
          <button
            onClick={() => onRsvpFilterChange("PENDING")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              rsvpFilter === "PENDING"
                ? "bg-amber-600 text-white"
                : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
            }`}
          >
            {t("empSched.pendingRsvp")}
          </button>
          <button
            onClick={() => onRsvpFilterChange("DECLINED")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              rsvpFilter === "DECLINED"
                ? "bg-rose-600 text-white"
                : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
            }`}
          >
            {t("status.DECLINED")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployeeScheduleHeader;
