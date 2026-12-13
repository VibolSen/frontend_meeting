"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Wrench,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  CheckSquare,
  UserCheck,
} from "lucide-react";
import {
  api,
  ActionItem,
  ActionItemStatus,
  SupportStaffAssignmentsResponse,
} from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/Toast";

export default function SupportStaffDashboardPage() {
  const toast = useToast();
  const [data, setData] = useState<SupportStaffAssignmentsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.staff.getMyAssignments();
      setData(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load support assignments.";
      toast.error("Load Error", msg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleTaskStatus = async (task: ActionItem, nextStatus: ActionItemStatus) => {
    try {
      const updated = await api.actionItems.updateStatus(task.itemId, nextStatus);
      setData((prev) =>
        prev
          ? {
              ...prev,
              tasks: prev.tasks.map((t) => (t.itemId === task.itemId ? updated : t)),
            }
          : prev
      );
      toast.success("Task Updated", `Task status changed to ${nextStatus}.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not update task status.";
      toast.error("Update Failed", msg);
    }
  };

  const meetings = data?.meetings || [];
  const tasks = data?.tasks || [];
  const housekeeping = data?.housekeeping || [];
  const shifts = data?.shifts || [];
  const openTasks = tasks.filter((t) => t.status !== "COMPLETED" && t.status !== "SKIPPED");
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED");

  const handleHousekeepingUpdate = async (taskId: number, status: string) => {
    try {
      await api.operations.updateHousekeepingStatus(taskId, status);
      toast.success("Housekeeping Updated", `Task marked ${status}`);
      loadAssignments();
    } catch {
      toast.error("Failed", "Could not update housekeeping task.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-6 h-6 text-amber-600" />
            Support Staff Operations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {data?.staff
              ? `Roster Profile: ${data.staff.name} (${data.staff.role}) • ${data.staff.skill || "General Support"}`
              : "View assigned meeting setups, teardown checklists, and support tasks."}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadAssignments}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />}
        >
          Refresh
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 border-slate-200/90">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Assigned Meetings</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{meetings.length}</p>
        </Card>
        <Card className="p-4 border-slate-200/90">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Open Setup / Support Tasks</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{openTasks.length}</p>
        </Card>
        <Card className="p-4 border-slate-200/90">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Fulfilled Tasks</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{completedTasks.length}</p>
        </Card>
      </div>

      {/* Assigned Meetings */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            Assigned Meeting Schedule
          </h2>
          <Badge variant="neutral">{meetings.length} assignments</Badge>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading assigned meetings...</div>
        ) : meetings.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
            No meetings are currently assigned to your staff profile.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {meetings.map((m) => (
              <div
                key={m.meetingId}
                className="p-4 rounded-xl border border-slate-200 bg-white dark:bg-slate-900/60 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</h3>
                    <p className="text-[11px] text-slate-500">Organizer: {m.organizerName || "N/A"}</p>
                  </div>
                  <Badge variant={m.status === "CONFIRMED" ? "confirmed" : m.status === "PENDING" ? "pending" : "cancelled"}>
                    {m.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                    {m.roomName} {m.roomLocation ? `(${m.roomLocation})` : ""}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    {String(m.startTime).replace("T", " ").slice(0, 16)}
                  </span>
                  {m.assignedRole && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                      <UserCheck className="w-3 h-3" />
                      {m.assignedRole}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Support & Setup Task Checklist */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-emerald-600" />
            Setup, Teardown & Support Tasks
          </h2>
          <Badge variant="neutral">{tasks.length} tasks</Badge>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
            No support or setup tasks assigned to you yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {tasks.map((task) => {
              const isOverdue =
                task.dueDate &&
                task.status !== "COMPLETED" &&
                task.status !== "SKIPPED" &&
                task.dueDate < new Date().toISOString().slice(0, 10);

              return (
                <div
                  key={task.itemId}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                        {task.taskType || "SUPPORT"}
                      </span>
                      {isOverdue && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertCircle className="w-3 h-3" />
                          Overdue
                        </span>
                      )}
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {task.taskDescription}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Meeting: {task.meetingTitle || `#${task.meetingId}`}
                      {task.dueDate ? ` • Due: ${task.dueDate}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(["PENDING", "IN_PROGRESS", "BLOCKED", "COMPLETED", "SKIPPED"] as ActionItemStatus[]).map(
                      (statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => handleTaskStatus(task, statusOption)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                            task.status === statusOption
                              ? statusOption === "COMPLETED"
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : statusOption === "BLOCKED"
                                ? "bg-rose-600 text-white border-rose-600"
                                : "bg-indigo-600 text-white border-indigo-600"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {statusOption === "COMPLETED" ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              DONE
                            </span>
                          ) : (
                            statusOption
                          )}
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Housekeeping Queue */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            Room Housekeeping & Readiness Queue
          </h2>
          <Badge variant="neutral">{housekeeping.length} items</Badge>
        </div>
        {housekeeping.length === 0 ? (
          <p className="text-xs text-slate-500">No housekeeping requests assigned.</p>
        ) : (
          <div className="space-y-2">
            {housekeeping.map((hk) => (
              <div key={hk.taskId} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{hk.title}</span>
                    <Badge variant={hk.priority === "URGENT" ? "conflict" : "neutral"}>{hk.priority}</Badge>
                    <Badge variant={hk.status === "COMPLETED" ? "confirmed" : "pending"}>{hk.status}</Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Room: {hk.roomName}</p>
                </div>
                {hk.status !== "COMPLETED" && (
                  <div className="flex gap-1.5">
                    {hk.status === "PENDING" && (
                      <Button size="sm" variant="outline" onClick={() => handleHousekeepingUpdate(hk.taskId, "IN_PROGRESS")}>
                        Start
                      </Button>
                    )}
                    <Button size="sm" variant="primary" onClick={() => handleHousekeepingUpdate(hk.taskId, "COMPLETED")}>
                      Complete
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Upcoming Shifts / Leave */}
      {shifts.length > 0 && (
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600" />
            My Shifts & Leave Schedule
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {shifts.map((sh) => (
              <div key={sh.shiftId} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold">{sh.shiftDate}</span> ({sh.startTime}-{sh.endTime})
                  {sh.notes && <p className="text-[11px] text-slate-500">{sh.notes}</p>}
                </div>
                <Badge variant={sh.shiftType === "LEAVE" ? "conflict" : "completed"}>{sh.shiftType}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
