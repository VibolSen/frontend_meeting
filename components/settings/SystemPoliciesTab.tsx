"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  Users,
  CalendarDays,
  Clock,
  UserCheck,
  CalendarRange,
  CheckCircle2,
  Calendar,
  CalendarOff,
  Trash2,
} from "lucide-react";
import { AppSettings } from "@/lib/settings";
import { api, BlackoutDate, PolicyRule } from "@/lib/api";
import { useToast } from "@/components/Toast";

interface SystemPoliciesTabProps {
  settings?: AppSettings;
  onChange?: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  systemSettings?: Record<string, string>;
  onSystemSettingChange?: (key: string, value: string) => void;
}

const ADVANCE_DAYS_OPTIONS = [
  { value: "14", label: "2 Weeks (14 Days)" },
  { value: "30", label: "1 Month (30 Days)" },
  { value: "60", label: "2 Months (60 Days - Recommended)" },
  { value: "90", label: "1 Quarter (90 Days)" },
  { value: "180", label: "6 Months (180 Days)" },
];

const NO_SHOW_RELEASE_OPTIONS = [
  { value: "0", label: "Disabled (Never auto-release)" },
  { value: "10", label: "10 Minutes (Strict)" },
  { value: "15", label: "15 Minutes (Recommended)" },
  { value: "20", label: "20 Minutes (Relaxed)" },
  { value: "30", label: "30 Minutes (Extended Grace)" },
];

export function SystemPoliciesTab({
  settings,
  onChange,
  systemSettings = {},
  onSystemSettingChange,
}: SystemPoliciesTabProps) {
  const toast = useToast();
  const [blackouts, setBlackouts] = useState<BlackoutDate[]>([]);
  const [blackoutTitle, setBlackoutTitle] = useState("");
  const [blackoutStart, setBlackoutStart] = useState("");
  const [blackoutEnd, setBlackoutEnd] = useState("");
  const [blackoutReason, setBlackoutReason] = useState("");
  const [addingBlackout, setAddingBlackout] = useState(false);

  const [policyRules, setPolicyRules] = useState<PolicyRule[]>([]);
  const [ruleName, setRuleName] = useState("Max Duration Guardrail");
  const [ruleCond, setRuleCond] = useState("MAX_DURATION_MINUTES");
  const [ruleVal, setRuleVal] = useState("240");
  const [ruleAction, setRuleAction] = useState<PolicyRule["action"]>("REQUIRE_APPROVAL");

  useEffect(() => {
    api.blackouts.getAll().then((res) => setBlackouts(res || [])).catch(() => {});
    api.governance.getPolicyRules().then((res) => setPolicyRules(res || [])).catch(() => {});
  }, []);

  const handleAddBlackout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blackoutTitle.trim() || !blackoutStart || !blackoutEnd) return;
    setAddingBlackout(true);
    try {
      const created = await api.blackouts.create({
        title: blackoutTitle.trim(),
        startDateTime: blackoutStart.length === 16 ? `${blackoutStart}:00` : blackoutStart,
        endDateTime: blackoutEnd.length === 16 ? `${blackoutEnd}:00` : blackoutEnd,
        reason: blackoutReason.trim() || undefined,
      });
      setBlackouts((prev) => [...prev, created]);
      setBlackoutTitle("");
      setBlackoutStart("");
      setBlackoutEnd("");
      setBlackoutReason("");
      toast.success("Blackout Date Added", "Bookings during this window will be blocked.");
    } catch {
      toast.error("Failed", "Could not create blackout period.");
    } finally {
      setAddingBlackout(false);
    }
  };

  const handleDeleteBlackout = async (id: number) => {
    try {
      await api.blackouts.delete(id);
      setBlackouts((prev) => prev.filter((b) => b.blackoutId !== id));
    } catch {
      toast.error("Delete Failed");
    }
  };

  // Helper to read setting from systemSettings or legacy settings
  const getValue = (key: string, legacyVal: any, def: string): string => {
    if (systemSettings[key] !== undefined) return systemSettings[key];
    if (legacyVal !== undefined) return String(legacyVal);
    return def;
  };

  const update = (key: string, legacyKey: keyof AppSettings | null, val: string) => {
    if (onSystemSettingChange) {
      onSystemSettingChange(key, val);
    }
    if (onChange && legacyKey) {
      if (typeof settings?.[legacyKey] === "number") {
        onChange(legacyKey, Number(val) as any);
      } else {
        onChange(legacyKey, val as any);
      }
    }
  };

  const capacityThreshold = Number(
    getValue("booking.approval_threshold_capacity", settings?.approvalThresholdCapacity, "20")
  );
  const maxAdvanceDays = getValue(
    "booking.max_advance_days",
    settings?.maxAdvanceBookingDays,
    "60"
  );
  const hoursStart = getValue(
    "booking.operating_hours_start",
    settings?.workingHoursStart,
    "08:00"
  );
  const hoursEnd = getValue(
    "booking.operating_hours_end",
    settings?.workingHoursEnd,
    "18:00"
  );
  const attendeeMode = getValue(
    "booking.attendee_acceptance_mode",
    undefined,
    "AUTO_ACCEPT"
  );
  const allowWeekend =
    getValue("booking.allow_weekend_booking", undefined, "false") === "true";
  const noShowReleaseMinutes = getValue(
    "booking.no_show_auto_release_minutes",
    undefined,
    "15"
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Admin Notice Header */}
      <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-3">
        <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5">
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-bold text-slate-900">
              Enterprise Governance & Scheduling Policies
            </h4>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-600 text-white">
              ADMIN ONLY
            </span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
            These rules enforce global boundaries across room reservations, attendee invitation confirmation flows, and operating hours.
          </p>
        </div>
      </div>

      {/* Attendee Acceptance Mode Policy */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <UserCheck className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold">Attendee Invitation Acceptance Mode</h4>
        </div>
        <p className="text-[11px] text-slate-500">
          Determine whether invited attendees are automatically confirmed to attend, or whether they must manually respond (RSVP).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Auto Accept Option */}
          <div
            onClick={() =>
              update("booking.attendee_acceptance_mode", null, "AUTO_ACCEPT")
            }
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              attendeeMode === "AUTO_ACCEPT"
                ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/10 shadow-xs"
                : "border-slate-200/90 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Auto-Accept (Mandatory Attendance)
              </span>
              <span
                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                  attendeeMode === "AUTO_ACCEPT"
                    ? "border-indigo-600 bg-indigo-600"
                    : "border-slate-300"
                }`}
              >
                {attendeeMode === "AUTO_ACCEPT" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Recommended: Participants are immediately confirmed upon invitation. No awaiting response needed.
            </p>
          </div>

          {/* RSVP Required Option */}
          <div
            onClick={() =>
              update("booking.attendee_acceptance_mode", null, "RSVP_REQUIRED")
            }
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              attendeeMode === "RSVP_REQUIRED"
                ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/10 shadow-xs"
                : "border-slate-200/90 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                RSVP Required (Manual Confirmation)
              </span>
              <span
                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                  attendeeMode === "RSVP_REQUIRED"
                    ? "border-indigo-600 bg-indigo-600"
                    : "border-slate-300"
                }`}
              >
                {attendeeMode === "RSVP_REQUIRED" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Participants receive notifications in "Awaiting Response" status and must manually click Accept or Decline.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Boardroom Approval Threshold */}
        <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-slate-900">
            <Users className="w-4 h-4 text-indigo-600" />
            <label htmlFor="settings-capacity-threshold" className="text-xs font-bold">
              Boardroom Approval Threshold
            </label>
          </div>
          <p className="text-[11px] text-slate-500">
            Rooms with a capacity equal to or greater than this number require mandatory Administrator sign-off.
          </p>

          <div className="flex items-center gap-3 pt-1">
            <input
              id="settings-capacity-threshold"
              type="range"
              min="5"
              max="100"
              step="5"
              value={capacityThreshold}
              onChange={(e) =>
                update(
                  "booking.approval_threshold_capacity",
                  "approvalThresholdCapacity",
                  e.target.value
                )
              }
              className="flex-1 accent-indigo-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="w-16 px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 text-indigo-700 font-bold text-xs text-center">
              {capacityThreshold}+ pax
            </div>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>5 attendees</span>
            <span>100 attendees</span>
          </div>
        </div>

        {/* Max Advance Booking Window */}
        <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-slate-900">
            <CalendarDays className="w-4 h-4 text-indigo-600" />
            <label htmlFor="settings-advance-days" className="text-xs font-bold">
              Max Advance Booking Horizon
            </label>
          </div>
          <p className="text-[11px] text-slate-500">
            Prevent speculative schedule squatting by capping how far in the future slots can be reserved.
          </p>

          <select
            id="settings-advance-days"
            value={maxAdvanceDays}
            onChange={(e) =>
              update(
                "booking.max_advance_days",
                "maxAdvanceBookingDays",
                e.target.value
              )
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all cursor-pointer font-medium"
          >
            {ADVANCE_DAYS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <p className="text-[11px] text-slate-400">
            Employees will see reservation attempts beyond {maxAdvanceDays} days rejected.
          </p>
        </div>
      </div>

      {/* Facility Working Hours & Weekend Policy */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900">
            <Clock className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold">Facility Standard Operating Hours</h4>
          </div>

          {/* Weekend Toggle */}
          <div className="flex items-center gap-2">
            <label htmlFor="weekend-toggle" className="text-xs text-slate-700 font-medium cursor-pointer">
              Allow Weekend Bookings
            </label>
            <button
              id="weekend-toggle"
              type="button"
              role="switch"
              aria-checked={allowWeekend}
              onClick={() =>
                update(
                  "booking.allow_weekend_booking",
                  null,
                  allowWeekend ? "false" : "true"
                )
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                allowWeekend ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  allowWeekend ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-500">
          Bookings outside standard operating hours will be validated and rejected by backend policy enforcement.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
          <div>
            <label htmlFor="settings-hours-start" className="block text-[11px] font-semibold text-slate-700 mb-1">
              Opening Time (Start)
            </label>
            <input
              id="settings-hours-start"
              type="time"
              value={hoursStart}
              onChange={(e) =>
                update(
                  "booking.operating_hours_start",
                  "workingHoursStart",
                  e.target.value
                )
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all font-medium"
            />
          </div>

          <div>
            <label htmlFor="settings-hours-end" className="block text-[11px] font-semibold text-slate-700 mb-1">
              Closing Time (End)
            </label>
            <input
              id="settings-hours-end"
              type="time"
              value={hoursEnd}
              onChange={(e) =>
                update(
                  "booking.operating_hours_end",
                  "workingHoursEnd",
                  e.target.value
                )
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all font-medium"
            />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5 text-xs text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Active Operating Hours: <strong>{hoursStart}</strong> to{" "}
            <strong>{hoursEnd}</strong> ({allowWeekend ? "Including Weekends" : "Weekdays Only"}).
          </span>
        </div>
      </div>

      {/* No-Show Auto-Release Grace Period */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <Clock className="w-4 h-4 text-indigo-600" />
          <label htmlFor="settings-no-show-release" className="text-xs font-bold">
            No-Show Auto-Release Grace Period
          </label>
        </div>
        <p className="text-[11px] text-slate-500">
          Automatically cancels confirmed meetings and returns reserved rooms &amp; equipment if the organizer does not check in within the grace period.
        </p>

        <select
          id="settings-no-show-release"
          value={noShowReleaseMinutes}
          onChange={(e) =>
            update("booking.no_show_auto_release_minutes", null, e.target.value)
          }
          className="w-full max-w-md px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all cursor-pointer font-medium"
        >
          {NO_SHOW_RELEASE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Blackout Dates & Facility Maintenance Windows */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-slate-900">
          <CalendarOff className="w-4 h-4 text-rose-600" />
          <h4 className="text-xs font-bold">Facility Blackout Dates &amp; Holidays</h4>
        </div>
        <p className="text-[11px] text-slate-500">
          Block public holidays, company retreats, or scheduled building maintenance windows across all rooms.
        </p>

        <form onSubmit={handleAddBlackout} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-4">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Holiday / Event Title</label>
            <input
              type="text"
              required
              value={blackoutTitle}
              onChange={(e) => setBlackoutTitle(e.target.value)}
              placeholder="e.g., Annual Company Retreat"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Start</label>
            <input
              type="datetime-local"
              required
              value={blackoutStart}
              onChange={(e) => setBlackoutStart(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">End</label>
            <input
              type="datetime-local"
              required
              value={blackoutEnd}
              onChange={(e) => setBlackoutEnd(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={addingBlackout}
              className="w-full px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {addingBlackout ? "Adding..." : "Block"}
            </button>
          </div>
        </form>

        {blackouts.length > 0 && (
          <div className="space-y-2">
            {blackouts.map((b) => (
              <div key={b.blackoutId} className="p-3 rounded-xl border border-rose-200/80 bg-rose-50/40 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{b.title}</span>
                  <span className="ml-2 text-[11px] font-mono text-slate-600">
                    {b.startDateTime.replace("T", " ").slice(0, 16)} → {b.endDateTime.replace("T", " ").slice(0, 16)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBlackout(b.blackoutId)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Governance Policy Rules Engine */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-slate-900">
          <ShieldAlert className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold">Custom Booking Policy Rules Builder</h4>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!ruleName.trim()) return;
            try {
              const created = await api.governance.createPolicyRule({
                name: ruleName.trim(),
                conditionType: ruleCond,
                ruleValue: ruleVal.trim(),
                action: ruleAction,
              });
              setPolicyRules((prev) => [...prev, created]);
              toast.success("Policy Rule Added");
            } catch {
              toast.error("Failed", "Could not create policy rule.");
            }
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
        >
          <div className="sm:col-span-4">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Rule Name</label>
            <input type="text" value={ruleName} onChange={(e) => setRuleName(e.target.value)} className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs" required />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Condition</label>
            <select value={ruleCond} onChange={(e) => setRuleCond(e.target.value)} className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="MAX_DURATION_MINUTES">MAX_DURATION_MINUTES</option>
              <option value="MIN_ADVANCE_HOURS">MIN_ADVANCE_HOURS</option>
              <option value="REQUIRE_PURPOSE_ABOVE_COST">REQUIRE_PURPOSE_ABOVE_COST</option>
              <option value="BLOCK_WEEKEND">BLOCK_WEEKEND</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Threshold</label>
            <input type="text" value={ruleVal} onChange={(e) => setRuleVal(e.target.value)} className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Enforcement</label>
            <select value={ruleAction} onChange={(e) => setRuleAction(e.target.value as PolicyRule["action"])} className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="REQUIRE_APPROVAL">REQUIRE_APPROVAL</option>
              <option value="WARN">WARN</option>
              <option value="BLOCK">BLOCK</option>
            </select>
          </div>
          <div className="sm:col-span-1">
            <button type="submit" className="w-full px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
              Add
            </button>
          </div>
        </form>

        {policyRules.length > 0 && (
          <div className="space-y-2">
            {policyRules.map((r) => (
              <div key={r.ruleId} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{r.name}</span>
                  <span className="ml-2 text-slate-600 font-mono text-[11px]">
                    {r.conditionType} = {r.ruleValue || "-"} → {r.action}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => r.ruleId && api.governance.togglePolicyRule(r.ruleId).then((u) => setPolicyRules((p) => p.map((x) => (x.ruleId === u.ruleId ? u : x))))}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${r.isEnabled ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}
                  >
                    {r.isEnabled ? "Enabled" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => r.ruleId && api.governance.deletePolicyRule(r.ruleId).then(() => setPolicyRules((p) => p.filter((x) => x.ruleId !== r.ruleId)))}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
