"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  Plus,
  Building,
  X,
} from "lucide-react";
import {
  api,
  Room,
  RoomIssue,
  RoomIssueCategory,
  IssuePriority,
  RoomIssueStatus,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

const CATEGORIES: { value: RoomIssueCategory; key: string }[] = [
  { value: "PROJECTOR_DISPLAY", key: "b3.issues.cat.PROJECTOR_DISPLAY" },
  { value: "VIDEO_CONFERENCE", key: "b3.issues.cat.VIDEO_CONFERENCE" },
  { value: "AUDIO_MIC", key: "b3.issues.cat.AUDIO_MIC" },
  { value: "AIR_CONDITIONING", key: "b3.issues.cat.AIR_CONDITIONING" },
  { value: "LIGHTING", key: "b3.issues.cat.LIGHTING" },
  { value: "CLEANLINESS", key: "b3.issues.cat.CLEANLINESS" },
  { value: "OTHER", key: "b3.issues.cat.OTHER" },
];

const PRIORITIES: IssuePriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const STATUSES: RoomIssueStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

const priorityBadge: Record<IssuePriority, string> = {
  LOW: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60",
  HIGH: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60",
  CRITICAL: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60",
};

const statusBadge: Record<RoomIssueStatus, string> = {
  OPEN: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60",
  IN_PROGRESS: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
};

export function RoomIssuesView() {
  const { user } = useAuth();
  const toast = useToast();
  const { t } = useLanguage();

  const [issues, setIssues] = useState<RoomIssue[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [roomFilter, setRoomFilter] = useState<string>("ALL");

  // Update status modal
  const [editingIssue, setEditingIssue] = useState<RoomIssue | null>(null);
  const [nextStatus, setNextStatus] = useState<RoomIssueStatus>("IN_PROGRESS");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [submittingUpdate, setSubmittingUpdate] = useState(false);

  // Report new issue modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomId, setNewRoomId] = useState<number>(0);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<RoomIssueCategory>("PROJECTOR_DISPLAY");
  const [newPriority, setNewPriority] = useState<IssuePriority>("MEDIUM");
  const [newDescription, setNewDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [issueList, roomList] = await Promise.all([
        api.issues.getAll(),
        api.rooms.getAll(),
      ]);
      setIssues(issueList);
      setRooms(roomList);
      if (roomList.length > 0) {
        setNewRoomId((prev) => (prev === 0 ? roomList[0].roomId : prev));
      }
    } catch (err: any) {
      toast.error(t("b3.issues.toast.loadFailedTitle"), err?.message || t("b3.issues.toast.loadFailedDesc"));
    } finally {
      setLoading(false);
    }
  }, [toast, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const open = issues.filter((i) => i.status === "OPEN").length;
    const inProgress = issues.filter((i) => i.status === "IN_PROGRESS").length;
    const resolved = issues.filter((i) => i.status === "RESOLVED" || i.status === "CLOSED").length;
    const critical = issues.filter((i) => i.priority === "CRITICAL" && i.status !== "RESOLVED" && i.status !== "CLOSED").length;
    return { open, inProgress, resolved, critical };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((issue) => {
      if (statusFilter !== "ALL" && issue.status !== statusFilter) return false;
      if (priorityFilter !== "ALL" && issue.priority !== priorityFilter) return false;
      if (roomFilter !== "ALL" && String(issue.roomId) !== roomFilter) return false;
      if (q) {
        const hay = `${issue.title} ${issue.description || ""} ${issue.roomName || ""} ${issue.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, search, statusFilter, priorityFilter, roomFilter]);

  const openStatusModal = (issue: RoomIssue) => {
    setEditingIssue(issue);
    setNextStatus(issue.status === "OPEN" ? "IN_PROGRESS" : "RESOLVED");
    setResolutionNotes(issue.resolutionNotes || "");
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIssue) return;
    setSubmittingUpdate(true);
    try {
      await api.issues.updateStatus(editingIssue.issueId, {
        status: nextStatus,
        resolutionNotes: resolutionNotes.trim() || undefined,
      });
      toast.success(
        t("b3.issues.toast.updatedTitle"),
        t("b3.issues.toast.updatedDesc", { id: editingIssue.issueId, status: t(`status.${nextStatus}`) })
      );
      setEditingIssue(null);
      await loadData();
    } catch (err: any) {
      toast.error(t("b3.issues.toast.updateFailedTitle"), err?.message || t("b3.issues.toast.updateFailedDesc"));
    } finally {
      setSubmittingUpdate(false);
    }
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomId || !newTitle.trim()) return;
    setCreating(true);
    try {
      await api.issues.report(
        newRoomId,
        {
          title: newTitle.trim(),
          category: newCategory,
          priority: newPriority,
          description: newDescription.trim() || undefined,
          reporterName: user?.name,
        },
        user?.userId
      );
      toast.success(t("b3.issues.toast.loggedTitle"), t("b3.issues.toast.loggedDesc"));
      setShowCreateModal(false);
      setNewTitle("");
      setNewDescription("");
      await loadData();
    } catch (err: any) {
      toast.error(t("b3.issues.toast.createFailedTitle"), err?.message || t("b3.issues.toast.createFailedDesc"));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {t("b3.issues.header.title")}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("b3.issues.header.subtitle")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {t("common.refresh")}
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t("b3.issues.logIssue")}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("b3.issues.stats.openIncidents")}</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">{stats.open}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("status.IN_PROGRESS")}</span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">{stats.inProgress}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("b3.issues.stats.resolvedClosed")}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">{stats.resolved}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("b3.issues.stats.activeCritical")}</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2">{stats.critical}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("b3.issues.filter.searchPlaceholder")}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={roomFilter}
          onChange={(e) => setRoomFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
        >
          <option value="ALL">{t("b3.issues.filter.allRooms")}</option>
          {rooms.map((r) => (
            <option key={r.roomId} value={String(r.roomId)}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
        >
          <option value="ALL">{t("b3.shared.allStatuses")}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`status.${s}`)}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
        >
          <option value="ALL">{t("b3.issues.filter.allPriorities")}</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {t(`b3.issues.priority.${p}`)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">{t("b3.issues.table.incident")}</th>
                <th className="py-3 px-4 font-semibold">{t("b3.rooms.roomSingular")}</th>
                <th className="py-3 px-4 font-semibold">{t("b3.issues.table.category")}</th>
                <th className="py-3 px-4 font-semibold">{t("b3.issues.table.priority")}</th>
                <th className="py-3 px-4 font-semibold">{t("common.status")}</th>
                <th className="py-3 px-4 font-semibold">{t("b3.issues.table.reported")}</th>
                <th className="py-3 px-4 font-semibold text-right">{t("b3.issues.table.action")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {t("b3.issues.loading")}
                  </td>
                </tr>
              ) : filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {t("b3.issues.empty")}
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => (
                  <tr
                    key={issue.issueId}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
                        {issue.title}
                      </p>
                      {issue.description && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {issue.description}
                        </p>
                      )}
                      {issue.resolutionNotes && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 truncate mt-0.5">
                          {t("b3.issues.resolutionPrefix")} {issue.resolutionNotes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        {issue.roomName || t("b3.issues.roomFallback", { id: issue.roomId })}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {t(`b3.issues.cat.${issue.category}`, issue.category.replace(/_/g, " "))}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityBadge[issue.priority]}`}>
                        {t(`b3.issues.priority.${issue.priority}`)}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge[issue.status]}`}>
                        {t(`status.${issue.status}`)}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                      {issue.createdAt ? issue.createdAt.replace("T", " ").slice(0, 16) : "—"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => openStatusModal(issue)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-semibold text-[11px] cursor-pointer"
                      >
                        {t("b3.issues.updateStatus")}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status Modal */}
      {editingIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateStatus}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t("b3.issues.modal.updateTitle", { id: editingIssue.issueId })}
              </h2>
              <button
                type="button"
                onClick={() => setEditingIssue(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600 dark:text-slate-300 font-medium">{editingIssue.title}</p>
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">{t("common.status")}</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as RoomIssueStatus)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(`status.${s}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                {t("b3.issues.modal.resolutionNotes")}
              </label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder={t("b3.issues.modal.resolutionPlaceholder")}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingIssue(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                disabled={submittingUpdate}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50 cursor-pointer"
              >
                {submittingUpdate ? t("common.saving") : t("b3.issues.modal.saveUpdate")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateIssue}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t("b3.issues.modal.createTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">{t("b3.rooms.roomSingular")}</label>
              <select
                value={newRoomId}
                onChange={(e) => setNewRoomId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                {rooms.map((r) => (
                  <option key={r.roomId} value={r.roomId}>
                    {r.name} ({r.location})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">{t("b3.issues.modal.issueTitle")}</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t("b3.issues.modal.issueTitlePlaceholder")}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">{t("b3.issues.table.category")}</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as RoomIssueCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {t(c.key)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">{t("b3.issues.table.priority")}</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as IssuePriority)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {t(`b3.issues.priority.${p}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">{t("b3.shared.description")}</label>
              <textarea
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder={t("b3.issues.modal.descriptionPlaceholder")}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50 cursor-pointer"
              >
                {creating ? t("b3.shared.submitting") : t("b3.issues.modal.createTicket")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
