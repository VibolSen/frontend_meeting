"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CalendarClock, Award, Plus, Trash2, BarChart3 } from "lucide-react";
import { api, Staff, StaffShift } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

interface StaffShiftsAndWorkloadPanelProps {
  staffList: Staff[];
  isAdmin: boolean;
}

export function StaffShiftsAndWorkloadPanel({ staffList, isAdmin }: StaffShiftsAndWorkloadPanelProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const [shifts, setShifts] = useState<StaffShift[]>([]);
  const [workload, setWorkload] = useState<Staff[]>([]);
  const [subTab, setSubTab] = useState<"workload" | "shifts">("workload");

  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);
  const [shiftDate, setShiftDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState<string>("08:00");
  const [endTime, setEndTime] = useState<string>("17:00");
  const [shiftType, setShiftType] = useState<StaffShift["shiftType"]>("SHIFT");
  const [notes, setNotes] = useState<string>("");

  const loadData = useCallback(async () => {
    try {
      const [wl, sh] = await Promise.all([
        api.staff.getWorkload().catch(() => staffList),
        api.staff.getShifts().catch(() => []),
      ]);
      setWorkload(wl || []);
      setShifts(sh || []);
      if (staffList.length > 0 && !selectedStaffId) {
        setSelectedStaffId(staffList[0].staffId);
      }
    } catch {
      // ignore
    }
  }, [staffList, selectedStaffId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId) return;
    try {
      await api.staff.createShift({
        staffId: selectedStaffId,
        shiftDate,
        startTime,
        endTime,
        shiftType,
        notes: notes || undefined,
      });
      setNotes("");
      toast.success("Schedule Updated", `${shiftType} saved for ${shiftDate}.`);
      loadData();
    } catch {
      toast.error("Failed", "Could not save shift or leave entry.");
    }
  };

  const handleDeleteShift = async (shiftId: number) => {
    try {
      await api.staff.deleteShift(shiftId);
      toast.success("Entry Removed");
      loadData();
    } catch {
      toast.error("Failed", "Could not remove shift.");
    }
  };

  return (
    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("workload")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "workload"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{t("staff.workload")} & Certifications</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("shifts")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "shifts"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>{t("staff.shifts")} ({shifts.length})</span>
          </button>
        </div>
        <span className="text-[11px] text-slate-500">Weekly auto-balancing protects staff capacity</span>
      </div>

      {subTab === "workload" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {workload.map((s) => {
            const hrs = s.weeklyAssignedHours ?? 0;
            const max = s.maxWeeklyHours ?? 40;
            const pct = Math.min(100, Math.round((hrs / Math.max(1, max)) * 100));
            return (
              <div key={s.staffId} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">{s.name}</span>
                  <Badge variant={pct > 85 ? "conflict" : pct > 60 ? "pending" : "confirmed"}>
                    {hrs}h / {max}h
                  </Badge>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${pct > 85 ? "bg-rose-500" : pct > 60 ? "bg-amber-500" : "bg-emerald-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{s.weeklyAssignedMeetings ?? 0} meetings this week</span>
                  <span>{s.shiftPattern || "08:00-17:00"}</span>
                </div>
                {s.certifications && (
                  <p className="text-[11px] text-indigo-700 dark:text-indigo-300 flex items-center gap-1 font-medium">
                    <Award className="w-3 h-3 shrink-0" />
                    <span className="truncate">{s.certifications}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {subTab === "shifts" && (
        <div className="space-y-3">
          {isAdmin && (
            <form onSubmit={handleCreateShift} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Staff</label>
                <select value={selectedStaffId} onChange={(e) => setSelectedStaffId(Number(e.target.value))} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white dark:bg-slate-900">
                  {staffList.map((s) => (
                    <option key={s.staffId} value={s.staffId}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Date</label>
                <input type="date" value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white dark:bg-slate-900" required />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Type</label>
                <select value={shiftType} onChange={(e) => setShiftType(e.target.value as StaffShift["shiftType"])} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white dark:bg-slate-900">
                  <option value="SHIFT">SHIFT (On Duty)</option>
                  <option value="LEAVE">LEAVE (Time Off)</option>
                  <option value="TRAINING">TRAINING</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Hours</label>
                <div className="flex gap-1">
                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-1/2 h-8 rounded-lg border border-slate-200 px-1 text-[11px] bg-white dark:bg-slate-900" />
                  <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-1/2 h-8 rounded-lg border border-slate-200 px-1 text-[11px] bg-white dark:bg-slate-900" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Notes</label>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Coverage note..." className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white dark:bg-slate-900" />
              </div>
              <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                Add Entry
              </Button>
            </form>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {shifts.length === 0 ? (
              <p className="p-4 text-xs text-slate-500 text-center">No shift or leave overrides scheduled.</p>
            ) : (
              shifts.map((sh) => (
                <div key={sh.shiftId} className="p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{sh.staffName}</span>
                    <Badge variant={sh.shiftType === "LEAVE" ? "conflict" : sh.shiftType === "TRAINING" ? "completed" : "confirmed"}>
                      {sh.shiftType}
                    </Badge>
                    <span className="text-slate-600">{sh.shiftDate} ({sh.startTime}-{sh.endTime})</span>
                    {sh.notes && <span className="text-slate-400">• {sh.notes}</span>}
                  </div>
                  {isAdmin && sh.shiftId && (
                    <Button size="sm" variant="danger" onClick={() => handleDeleteShift(sh.shiftId!)} leftIcon={<Trash2 className="w-3 h-3" />}>
                      Remove
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
