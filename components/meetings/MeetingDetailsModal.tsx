"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Check,
  Ban,
  Package,
  UserCheck,
  Building,
  Mail,
  User as UserIcon,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileText,
  CheckSquare,
  Paperclip,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  Send,
  Edit3,
  CalendarCheck,
  ArrowRight,
  ShieldCheck,
  Repeat,
  AlertCircle,
  ListChecks,
  BarChart2,
  Star,
  Video,
  MessageCircle,
} from "lucide-react";
import {
  Meeting,
  MeetingStatus,
  AttendeeResponseStatus,
  User,
  MeetingMinutes,
  ActionItem,
  MeetingAttachment,
  ActionItemStatus,
  TaskType,
  ApprovalRecord,
  AgendaItem,
  MeetingPoll,
  MeetingFeedbackSummary,
  MeetingChatMessage,
  api,
  downloadAuthenticatedFile,
} from "@/lib/api";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarSyncDropdown } from "@/components/meetings/CalendarSyncDropdown";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

type MeetingTab = "overview" | "agenda" | "minutes" | "actions" | "polls" | "feedback" | "chat" | "attachments";

interface MeetingDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting: Meeting | null;
  isAdmin?: boolean;
  currentUser?: User | null;
  actionLoading?: boolean;
  onApprove?: (meetingId: number, comments?: string) => void;
  onReject?: (meetingId: number, comments?: string) => void;
  onRequestCancel?: (meeting: Meeting) => void;
  onRSVP?: (meetingId: number, status: AttendeeResponseStatus) => void;
  onCheckIn?: (meetingId: number) => void;
}

export function MeetingDetailsModal({
  isOpen,
  onClose,
  meeting,
  isAdmin = false,
  currentUser,
  actionLoading = false,
  onApprove,
  onReject,
  onRequestCancel,
  onRSVP,
  onCheckIn,
}: MeetingDetailsModalProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<MeetingTab>("overview");
  const [checkingIn, setCheckingIn] = useState(false);
  const [localCheckedIn, setLocalCheckedIn] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [approvalComment, setApprovalComment] = useState("");
  const [carryingOver, setCarryingOver] = useState(false);

  // Collaboration Suite State (Agenda, Polls, Feedback)
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([]);
  const [newAgendaTitle, setNewAgendaTitle] = useState("");
  const [newAgendaMinutes, setNewAgendaMinutes] = useState(10);
  const [newAgendaPresenter, setNewAgendaPresenter] = useState("");
  const [savingAgenda, setSavingAgenda] = useState(false);

  const [polls, setPolls] = useState<MeetingPoll[]>([]);
  const [newPollQuestion, setNewPollQuestion] = useState("");
  const [newPollOptionsText, setNewPollOptionsText] = useState("Approve\nNeeds Revision");
  const [savingPoll, setSavingPoll] = useState(false);

  const [feedbackSummary, setFeedbackSummary] = useState<MeetingFeedbackSummary | null>(null);
  const [myRating, setMyRating] = useState(5);
  const [myFeedbackComment, setMyFeedbackComment] = useState("");
  const [savingFeedback, setSavingFeedback] = useState(false);

  const [chatMessages, setChatMessages] = useState<MeetingChatMessage[]>([]);
  const [newChatText, setNewChatText] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  useEffect(() => {
    setLocalCheckedIn(Boolean(meeting?.isCheckedIn));
  }, [meeting?.meetingId, meeting?.isCheckedIn]);

  // Lifecycle Productivity Data
  const [minutes, setMinutes] = useState<MeetingMinutes | null>(null);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [attachments, setAttachments] = useState<MeetingAttachment[]>([]);
  const [loadingExtras, setLoadingExtras] = useState(false);

  // Minutes Form State
  const [isEditingMinutes, setIsEditingMinutes] = useState(false);
  const [agendaText, setAgendaText] = useState("");
  const [summaryText, setSummaryText] = useState("");
  const [keyDecisionsText, setKeyDecisionsText] = useState("");
  const [savingMinutes, setSavingMinutes] = useState(false);

  // Action Items Form State
  const [showAddAction, setShowAddAction] = useState(false);
  const [taskDescription, setTaskDescription] = useState("");
  const [taskType, setTaskType] = useState<TaskType>("ACTION_ITEM");
  const [assigneeId, setAssigneeId] = useState<number | undefined>(undefined);
  const [staffId, setStaffId] = useState<number | undefined>(undefined);
  const [dueDate, setDueDate] = useState("");
  const [savingAction, setSavingAction] = useState(false);

  // Attachments Form State
  const [showAddAttachment, setShowAddAttachment] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileType, setFileType] = useState("DOCUMENT");
  const [savingAttachment, setSavingAttachment] = useState(false);

  const isOrganizer = meeting?.organizer?.userId === currentUser?.userId;
  const canManageProductivity = isAdmin || isOrganizer;

  // Load minutes, actions, and attachments when modal is opened
  useEffect(() => {
    let isMounted = true;
    if (isOpen && meeting?.meetingId) {
      setLoadingExtras(true);
      Promise.all([
        api.meetings.getMinutes(meeting.meetingId).catch(() => null),
        api.meetings.getActionItems(meeting.meetingId).catch(() => []),
        api.meetings.getAttachments(meeting.meetingId).catch(() => []),
        api.meetings.getApprovals(meeting.meetingId).catch(() => []),
        api.meetings.getAgenda(meeting.meetingId).catch(() => []),
        api.meetings.getPolls(meeting.meetingId).catch(() => []),
        api.meetings.getFeedback(meeting.meetingId).catch(() => null),
        api.meetings.getChat(meeting.meetingId).catch(() => []),
      ])
        .then(([minutesData, actionsData, attachmentsData, approvalsData, agendaData, pollsData, feedbackData, chatData]) => {
          if (!isMounted) return;
          setMinutes(minutesData);
          if (minutesData) {
            setAgendaText(minutesData.agenda || "");
            setSummaryText(minutesData.summary || "");
            setKeyDecisionsText(minutesData.keyDecisions || "");
          } else {
            setAgendaText(meeting.purpose || "");
            setSummaryText("");
            setKeyDecisionsText("");
          }
          setActionItems(actionsData || []);
          setAttachments(attachmentsData || []);
          setApprovals(approvalsData || []);
          setAgendaItems(agendaData || []);
          setPolls(pollsData || []);
          setFeedbackSummary(feedbackData);
          setChatMessages(chatData || []);
        })
        .finally(() => {
          if (isMounted) setLoadingExtras(false);
        });
    } else {
      setActiveTab("overview");
      setIsEditingMinutes(false);
      setShowAddAction(false);
      setShowAddAttachment(false);
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen, meeting?.meetingId, meeting?.purpose]);

  if (!meeting) return null;

  const userAttendee = meeting.attendees?.find((a) => a.userId === currentUser?.userId);

  const getStatusBadge = (status: MeetingStatus) => {
    switch (status) {
      case "CONFIRMED":
        return <Badge variant="confirmed">{t("status.CONFIRMED")}</Badge>;
      case "PENDING":
        return <Badge variant="pending">{t("status.PENDING")}</Badge>;
      case "CANCELLED":
        return <Badge variant="cancelled">{t("status.CANCELLED")}</Badge>;
      case "COMPLETED":
        return <Badge variant="completed">{t("status.COMPLETED")}</Badge>;
      default:
        return <Badge variant="neutral">{t(`status.${status}`, status)}</Badge>;
    }
  };

  const getRSVPBadge = (status: AttendeeResponseStatus) => {
    switch (status) {
      case "ACCEPTED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            {t("status.ACCEPTED")}
          </span>
        );
      case "DECLINED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold">
            <XCircle className="w-3 h-3 text-rose-600" />
            {t("status.DECLINED")}
          </span>
        );
      case "PENDING":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
            <HelpCircle className="w-3 h-3 text-amber-600" />
            {t("meetingDetail.awaitingResponse")}
          </span>
        );
    }
  };

  const handleSaveMinutes = async () => {
    setSavingMinutes(true);
    try {
      const res = await api.meetings.saveMinutes(meeting.meetingId, {
        agenda: agendaText,
        summary: summaryText,
        keyDecisions: keyDecisionsText,
        publishedById: currentUser?.userId,
      });
      setMinutes(res);
      setIsEditingMinutes(false);
      toast.success(t("meetingDetail.toast.minutesSaved"), t("meetingDetail.toast.minutesSavedDesc"));
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      toast.error(t("meetingDetail.toast.saveFailed"), errorObj?.message || t("meetingDetail.toast.minutesFailedDesc"));
    } finally {
      setSavingMinutes(false);
    }
  };

  const handleCreateActionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDescription.trim()) return;
    setSavingAction(true);
    try {
      const newItem = await api.meetings.createActionItem(meeting.meetingId, {
        taskDescription,
        taskType,
        assigneeId,
        staffId,
        dueDate: dueDate || undefined,
      });
      setActionItems((prev) => [...prev, newItem]);
      setTaskDescription("");
      setTaskType("ACTION_ITEM");
      setAssigneeId(undefined);
      setStaffId(undefined);
      setDueDate("");
      setShowAddAction(false);
      toast.success(t("meetingDetail.toast.taskAdded"), t("meetingDetail.toast.taskAddedDesc"));
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      toast.error(t("meetingDetail.toast.addTaskFailed"), errorObj?.message || t("meetingDetail.toast.addTaskFailedDesc"));
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleActionStatus = async (item: ActionItem) => {
    const nextStatus: ActionItemStatus =
      item.status === "PENDING"
        ? "IN_PROGRESS"
        : item.status === "IN_PROGRESS"
        ? "COMPLETED"
        : "PENDING";

    try {
      const updated = await api.actionItems.updateStatus(item.itemId, nextStatus);
      setActionItems((prev) =>
        prev.map((i) => (i.itemId === item.itemId ? updated : i))
      );
      toast.success(t("meetingDetail.toast.statusUpdated"), t("meetingDetail.toast.statusUpdatedDesc", { status: t(`status.${nextStatus}`, nextStatus) }));
    } catch {
      toast.error(t("dash.actions.updateFailed"), t("dash.actions.updateFailedDesc"));
    }
  };

  const handleDeleteActionItem = async (itemId: number) => {
    try {
      await api.actionItems.delete(itemId);
      setActionItems((prev) => prev.filter((i) => i.itemId !== itemId));
      toast.success(t("meetingDetail.toast.taskRemoved"), t("meetingDetail.toast.taskRemovedDesc"));
    } catch {
      toast.error(t("cost.deleteFailed"), t("meetingDetail.toast.deleteTaskFailed"));
    }
  };

  const handleCarryOverTasks = async () => {
    setCarryingOver(true);
    try {
      const carried = await api.meetings.carryOverActionItems(meeting.meetingId);
      if (carried && carried.length > 0) {
        setActionItems((prev) => [...prev, ...carried]);
        toast.success(t("meetingDetail.toast.carriedTitle"), t("meetingDetail.toast.carriedDesc", { count: carried.length }));
      } else {
        toast.info(t("meetingDetail.toast.nothingCarryTitle"), t("meetingDetail.toast.nothingCarryDesc"));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("meetingDetail.toast.carryFailDesc");
      toast.error(t("meetingDetail.toast.carryFailTitle"), msg);
    } finally {
      setCarryingOver(false);
    }
  };

  const handleAddAgendaItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgendaTitle.trim()) return;
    setSavingAgenda(true);
    try {
      const created = await api.meetings.addAgendaItem(meeting.meetingId, {
        title: newAgendaTitle.trim(),
        durationMinutes: newAgendaMinutes,
        presenterName: newAgendaPresenter.trim() || undefined,
      });
      setAgendaItems((prev) => [...prev, created]);
      setNewAgendaTitle("");
      setNewAgendaPresenter("");
      toast.success(t("meetingDetail.toast.agendaAdded"));
    } catch {
      toast.error(t("cost.failed"), t("meetingDetail.toast.agendaAddFail"));
    } finally {
      setSavingAgenda(false);
    }
  };

  const handleDeleteAgendaItem = async (agendaItemId: number) => {
    try {
      await api.meetings.deleteAgendaItem(agendaItemId);
      setAgendaItems((prev) => prev.filter((a) => a.agendaItemId !== agendaItemId));
    } catch {
      toast.error(t("cost.failed"), t("meetingDetail.toast.agendaRemoveFail"));
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = newPollOptionsText.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!newPollQuestion.trim() || options.length < 2) {
      toast.warning(t("meetingDetail.toast.pollIncomplete"), t("meetingDetail.toast.pollIncompleteDesc"));
      return;
    }
    setSavingPoll(true);
    try {
      const created = await api.meetings.createPoll(meeting.meetingId, {
        question: newPollQuestion.trim(),
        options,
      });
      setPolls((prev) => [created, ...prev]);
      setNewPollQuestion("");
      toast.success(t("meetingDetail.toast.pollCreated"), t("meetingDetail.toast.pollCreatedDesc"));
    } catch {
      toast.error(t("meetingDetail.toast.pollFailed"), t("meetingDetail.toast.pollFailedDesc"));
    } finally {
      setSavingPoll(false);
    }
  };

  const handleVotePoll = async (pollId: number, optionId: number) => {
    try {
      const updated = await api.meetings.votePoll(pollId, optionId);
      setPolls((prev) => prev.map((p) => (p.pollId === pollId ? updated : p)));
    } catch (err: unknown) {
      toast.error(t("meetingDetail.toast.voteFailed"), err instanceof Error ? err.message : t("meetingDetail.toast.voteFailedDesc"));
    }
  };

  const handleClosePoll = async (pollId: number) => {
    try {
      const updated = await api.meetings.closePoll(pollId);
      setPolls((prev) => prev.map((p) => (p.pollId === pollId ? updated : p)));
      toast.success(t("meetingDetail.toast.pollClosed"));
    } catch {
      toast.error(t("cost.failed"), t("meetingDetail.toast.pollCloseFail"));
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFeedback(true);
    try {
      const summary = await api.meetings.submitFeedback(meeting.meetingId, {
        rating: myRating,
        comments: myFeedbackComment.trim() || undefined,
      });
      setFeedbackSummary(summary);
      toast.success(t("meetingDetail.toast.feedbackSaved"), t("meetingDetail.toast.feedbackSavedDesc"));
    } catch {
      toast.error(t("meetingDetail.toast.feedbackFail"), t("meetingDetail.toast.feedbackFailDesc"));
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingAttachment(true);
    try {
      const uploaded = await api.meetings.uploadAttachment(
        meeting.meetingId,
        file,
        currentUser?.userId
      );
      setAttachments((prev) => [...prev, uploaded]);
      setShowAddAttachment(false);
      toast.success(t("meetingDetail.toast.fileUploaded"), t("meetingDetail.toast.fileUploadedDesc", { name: file.name }));
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      toast.error(t("meetingDetail.toast.uploadFail"), errorObj?.message || t("meetingDetail.toast.uploadFailDesc"));
    } finally {
      setSavingAttachment(false);
      e.target.value = "";
    }
  };

  const handleCreateAttachment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim() || !fileUrl.trim()) return;
    setSavingAttachment(true);
    try {
      const newAtt = await api.meetings.addAttachment(meeting.meetingId, {
        fileName,
        fileUrl,
        fileType,
        uploadedById: currentUser?.userId,
      });
      setAttachments((prev) => [...prev, newAtt]);
      setFileName("");
      setFileUrl("");
      setShowAddAttachment(false);
      toast.success(t("meetingDetail.toast.attAdded"), t("meetingDetail.toast.attAddedDesc"));
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      toast.error(t("meetingDetail.toast.attFail"), errorObj?.message || t("meetingDetail.toast.attFailDesc"));
    } finally {
      setSavingAttachment(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    try {
      await api.attachments.delete(attachmentId);
      setAttachments((prev) => prev.filter((a) => a.attachmentId !== attachmentId));
      toast.success(t("meetingDetail.toast.attRemoved"), t("meetingDetail.toast.attRemovedDesc"));
    } catch {
      toast.error(t("cost.deleteFailed"), t("meetingDetail.toast.attRemoveFail"));
    }
  };

  const handleCheckIn = async () => {
    if (!meeting) return;
    setCheckingIn(true);
    try {
      await api.meetings.checkIn(meeting.meetingId);
      setLocalCheckedIn(true);
      toast.success(t("meetingDetail.toast.checkInOk"), t("meetingDetail.toast.checkInOkDesc"));
      if (onCheckIn) onCheckIn(meeting.meetingId);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : t("meetingDetail.toast.checkInFailDesc");
      toast.error(t("meetingDetail.toast.checkInFail"), errorMsg);
    } finally {
      setCheckingIn(false);
    }
  };

  const handleOpenAttachment = async (att: MeetingAttachment) => {
    if (att.fileUrl.startsWith("/api/")) {
      try {
        await downloadAuthenticatedFile(att.fileUrl, att.fileName || "attachment");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : t("meetingDetail.toast.downloadFailDesc");
        toast.error(t("calSync.downloadFailedTitle"), msg);
      }
    } else {
      window.open(att.fileUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900 truncate max-w-md">
            {meeting.title}
          </span>
          {getStatusBadge(meeting.status)}
          {localCheckedIn ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              {t("meetingDetail.checkedIn")}
            </span>
          ) : meeting.status === "CONFIRMED" ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              <Clock className="w-3 h-3 text-amber-600" />
              {t("meetingDetail.awaitingCheckIn")}
            </span>
          ) : null}
          {meeting.seriesId && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              <CalendarCheck className="w-3 h-3" />
              {t("meetingDetail.seriesTag", { id: meeting.seriesId })}
            </span>
          )}
        </div>
      }
      maxWidth="3xl"
    >
      <div className="space-y-4 text-xs">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1 border-b border-slate-200 pb-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "overview"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.overview")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("agenda")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "agenda"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.agenda", { count: agendaItems.length })}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("minutes")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "minutes"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.minutes")}</span>
            {minutes && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("actions")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "actions"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.tasks", { count: actionItems.length })}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("polls")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "polls"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.polls", { count: polls.length })}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("feedback")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "feedback"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.feedback", { count: feedbackSummary?.totalResponses || 0 })}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("chat")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "chat"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.chat", { count: chatMessages.length })}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("attachments")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "attachments"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>{t("meetingDetail.tab.files", { count: attachments.length })}</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Schedule & Location Card */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-500" />
                    {t("meetingDetail.scheduleWindow")}
                  </span>
                  <p className="text-slate-800 font-semibold font-mono">
                    {meeting.startTime.replace("T", " ").slice(0, 16)} &rarr;{" "}
                    {meeting.endTime.replace("T", " ").slice(11, 16)}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-indigo-500" />
                    {t("meetings.table.roomFacility")}
                  </span>
                  <p className="text-slate-800 font-semibold">
                    {meeting.room?.name || t("meetings.facilityUnassigned")}
                    {meeting.room?.location && (
                      <span className="text-slate-500 font-normal"> ({meeting.room.location})</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-slate-500 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t("empDash.today.organizerLabel")}</span>
                  <strong className="text-slate-700">{meeting.organizer?.name || t("meetings.system")}</strong>
                  {meeting.organizer?.email && (
                    <span className="text-slate-400">({meeting.organizer.email})</span>
                  )}
                </div>

                {meeting.room?.capacity && (
                  <span className="font-medium text-slate-600">
                    {t("meetingDetail.seatingCapacity", { count: meeting.room.capacity })}
                  </span>
                )}
              </div>

              {meeting.isHybrid && meeting.meetingLink && (
                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sky-700 font-semibold">
                    <Video className="w-3.5 h-3.5" />
                    <span>{t("meetingDetail.hybridVideo", { provider: meeting.videoProvider || "VIDEO" })}</span>
                  </div>
                  <a
                    href={meeting.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 text-[11px] font-semibold"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{t("meetingDetail.joinOnline")}</span>
                  </a>
                </div>
              )}
            </div>

            {/* Meeting Agenda / Purpose */}
            {meeting.purpose && (
              <div className="space-y-1.5">
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {t("meetingDetail.agendaPurpose")}
                </h4>
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {meeting.purpose}
                </div>
              </div>
            )}

            {/* Attendees & RSVP Tracker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  {t("meetingDetail.attendeesHeader", { count: meeting.attendees?.length || 0 })}
                </h4>

                {/* Current user RSVP quick-toggle if they are an attendee */}
                {userAttendee && onRSVP && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500">{t("meetingDetail.yourRsvp")}</span>
                    <Button
                      variant={userAttendee.responseStatus === "ACCEPTED" ? "success" : "outline"}
                      size="sm"
                      type="button"
                      onClick={() => onRSVP(meeting.meetingId, "ACCEPTED")}
                      disabled={actionLoading}
                      className="h-7 text-xs px-2.5"
                    >
                      {t("common.accept")}
                    </Button>
                    <Button
                      variant={userAttendee.responseStatus === "DECLINED" ? "danger" : "outline"}
                      size="sm"
                      type="button"
                      onClick={() => onRSVP(meeting.meetingId, "DECLINED")}
                      disabled={actionLoading}
                      className="h-7 text-xs px-2.5"
                    >
                      {t("common.decline")}
                    </Button>
                  </div>
                )}
              </div>

              <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                {!meeting.attendees || meeting.attendees.length === 0 ? (
                  <p className="p-3 text-center text-slate-400 italic">{t("meetingDetail.noAttendees")}</p>
                ) : (
                  meeting.attendees.map((attendee) => (
                    <div
                      key={attendee.userId}
                      className="flex items-center justify-between p-2.5 px-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[10px] flex items-center justify-center">
                          {attendee.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-800">{attendee.name}</span>
                          <span className="text-[10px] text-slate-400 ml-1.5">{attendee.email}</span>
                        </div>
                      </div>
                      <div>{getRSVPBadge(attendee.responseStatus)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Equipment & Support Staff Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Equipment Allocated */}
              <div className="space-y-1.5">
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-cyan-600" />
                  {t("meetingDetail.equipAllocated", { count: meeting.materials?.length || 0 })}
                </h4>
                <div className="max-h-28 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 space-y-1">
                  {!meeting.materials || meeting.materials.length === 0 ? (
                    <p className="text-slate-400 text-center py-2 italic text-[11px]">
                      {t("meetingDetail.noEquipment")}
                    </p>
                  ) : (
                    meeting.materials.map((mat) => (
                      <div
                        key={mat.materialId}
                        className="flex items-center justify-between p-1.5 px-2 rounded-lg bg-cyan-50/50 text-[11px]"
                      >
                        <span className="font-medium text-slate-800">{mat.name}</span>
                        <span className="font-mono font-bold text-cyan-700">
                          {t("meetingDetail.unitsCount", { count: mat.quantityRequested })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Support Staff Assigned */}
              <div className="space-y-1.5">
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-violet-600" />
                  {t("meetingDetail.staffAssigned", { count: meeting.staffAssignments?.length || 0 })}
                </h4>
                <div className="max-h-28 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 space-y-1">
                  {!meeting.staffAssignments || meeting.staffAssignments.length === 0 ? (
                    <p className="text-slate-400 text-center py-2 italic text-[11px]">
                      {t("meetingDetail.noStaff")}
                    </p>
                  ) : (
                    meeting.staffAssignments.map((st) => (
                      <div
                        key={st.staffId}
                        className="flex items-center justify-between p-1.5 px-2 rounded-lg bg-violet-50/50 text-[11px]"
                      >
                        <span className="font-medium text-slate-800">{st.name}</span>
                        <span className="text-[10px] text-violet-600 font-semibold">
                          {st.assignedRole || st.role}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Approval Audit History */}
            {approvals.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {t("meetingDetail.approvalHistory", { count: approvals.length })}
                </h4>
                <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                  {approvals.map((ap) => (
                    <div key={ap.approvalId} className="p-2.5 px-3 flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                              ap.decision === "APPROVED"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : ap.decision === "AUTO_CONFIRMED"
                                ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {t(`meetingDetail.decision.${ap.decision}`, ap.decision)}
                          </span>
                          <span className="font-semibold text-slate-800">
                            {ap.approverName || t("meetings.system")}
                          </span>
                        </div>
                        {ap.comments && <p className="text-[11px] text-slate-500">{ap.comments}</p>}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {ap.decidedAt ? String(ap.decidedAt).replace("T", " ").slice(0, 16) : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MINUTES (MOM) */}
        {activeTab === "minutes" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  {t("meetingDetail.minutes.title")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("meetingDetail.minutes.subtitle")}
                </p>
              </div>

              {canManageProductivity && !isEditingMinutes && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEditingMinutes(true)}
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  className="h-7 text-xs"
                >
                  {minutes ? t("meetingDetail.minutes.editBtn") : t("meetingDetail.minutes.writeBtn")}
                </Button>
              )}
            </div>

            {isEditingMinutes ? (
              <div className="space-y-3 p-4 rounded-xl border border-indigo-200 bg-indigo-50/20">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("meetingDetail.minutes.agendaLabel")}
                  </label>
                  <textarea
                    rows={2}
                    value={agendaText}
                    onChange={(e) => setAgendaText(e.target.value)}
                    placeholder={t("meetingDetail.minutes.agendaPlaceholder")}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("meetingDetail.minutes.summaryLabel")}
                  </label>
                  <textarea
                    rows={3}
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    placeholder={t("meetingDetail.minutes.summaryPlaceholder")}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("meetingDetail.minutes.decisionsLabel")}
                  </label>
                  <textarea
                    rows={3}
                    value={keyDecisionsText}
                    onChange={(e) => setKeyDecisionsText(e.target.value)}
                    placeholder={t("meetingDetail.minutes.decisionsPlaceholder")}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditingMinutes(false)}
                    className="h-7 text-xs"
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleSaveMinutes}
                    isLoading={savingMinutes}
                    leftIcon={<Send className="w-3.5 h-3.5" />}
                    className="h-7 text-xs"
                  >
                    {t("meetingDetail.minutes.publishBtn")}
                  </Button>
                </div>
              </div>
            ) : minutes ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {t("meetingDetail.minutes.summaryLabel")}
                  </h4>
                  <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {minutes.summary || t("meetingDetail.minutes.noSummary")}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {t("meetingDetail.minutes.keyDecisions")}
                  </h4>
                  <p className="text-slate-800 leading-relaxed whitespace-pre-wrap font-medium">
                    {minutes.keyDecisions || t("meetingDetail.minutes.noDecisions")}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {t("meetingDetail.minutes.agendaLabel")}
                  </h4>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {minutes.agenda || t("meetingDetail.minutes.standardAgenda")}
                  </p>
                </div>

                {minutes.publishedAt && (
                  <p className="text-[10px] text-slate-400 text-right">
                    {t("meetingDetail.minutes.publishedBy", {
                      date: new Date(minutes.publishedAt).toLocaleString(),
                      author: minutes.publishedBy?.name || t("role.ORGANIZER"),
                    })}
                  </p>
                )}
              </div>
            ) : (
              <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 space-y-2">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">{t("meetingDetail.minutes.emptyTitle")}</p>
                <p className="text-[11px]">
                  {t("meetingDetail.minutes.emptyDesc")}
                </p>
                {canManageProductivity && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setIsEditingMinutes(true)}
                    className="mt-2 text-xs"
                  >
                    {t("meetingDetail.minutes.writeFullBtn")}
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ACTION ITEMS */}
        {activeTab === "actions" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  {t("meetingDetail.actions.title")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("meetingDetail.actions.subtitle")}
                </p>
              </div>

              {canManageProductivity && !showAddAction && (
                <div className="flex items-center gap-2">
                  {meeting.seriesId && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCarryOverTasks}
                      isLoading={carryingOver}
                      leftIcon={<Repeat className="w-3.5 h-3.5" />}
                      className="h-7 text-xs"
                    >
                      {t("meetingDetail.actions.carryOver")}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAddAction(true)}
                    leftIcon={<Plus className="w-3.5 h-3.5" />}
                    className="h-7 text-xs"
                  >
                    {t("meetingDetail.actions.addTask")}
                  </Button>
                </div>
              )}
            </div>

            {/* Add Action Item Form */}
            {showAddAction && (
              <form
                onSubmit={handleCreateActionItem}
                className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-3"
              >
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("meetingDetail.actions.descLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    placeholder={t("meetingDetail.actions.descPlaceholder")}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      {t("meetingDetail.actions.taskType")}
                    </label>
                    <select
                      value={taskType}
                      onChange={(e) => setTaskType(e.target.value as TaskType)}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                    >
                      <option value="ACTION_ITEM">{t("meetingDetail.actions.typeAction")}</option>
                      <option value="SETUP">{t("meetingDetail.actions.typeSetup")}</option>
                      <option value="TEARDOWN">{t("meetingDetail.actions.typeTeardown")}</option>
                      <option value="SUPPORT">{t("meetingDetail.actions.typeSupport")}</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      {t("meetingDetail.actions.userAssignee")}
                    </label>
                    <select
                      value={assigneeId || ""}
                      onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                    >
                      <option value="">{t("orgMeetings.unassigned")}</option>
                      {meeting.attendees?.map((a) => (
                        <option key={a.userId} value={a.userId}>
                          {a.name} ({a.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      {t("meetingDetail.actions.staffOptional")}
                    </label>
                    <select
                      value={staffId || ""}
                      onChange={(e) => setStaffId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                    >
                      <option value="">{t("common.none")}</option>
                      {meeting.staffAssignments?.map((s) => (
                        <option key={s.staffId} value={s.staffId}>
                          {s.name} ({s.assignedRole || s.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      {t("meetingDetail.actions.dueDate")}
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAddAction(false)}
                    className="h-7 text-xs"
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={savingAction}
                    className="h-7 text-xs"
                  >
                    {t("meetingDetail.actions.saveBtn")}
                  </Button>
                </div>
              </form>
            )}

            {/* Action Items List */}
            <div className="space-y-2">
              {actionItems.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 space-y-1">
                  <CheckSquare className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-600">{t("meetingDetail.actions.emptyTitle")}</p>
                  <p className="text-[11px]">{t("meetingDetail.actions.emptyDesc")}</p>
                </div>
              ) : (
                actionItems.map((item) => (
                  <div
                    key={item.itemId}
                    className="p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActionStatus(item)}
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                          item.status === "COMPLETED"
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : item.status === "IN_PROGRESS"
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "border-slate-300 hover:border-slate-400"
                        }`}
                        title={t("dash.actions.cycleTitle")}
                      >
                        {item.status === "COMPLETED" && <Check className="w-3 h-3" />}
                        {item.status === "IN_PROGRESS" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                            {item.taskType || "ACTION_ITEM"}
                          </span>
                          {item.dueDate &&
                            item.status !== "COMPLETED" &&
                            item.status !== "SKIPPED" &&
                            item.dueDate < new Date().toISOString().slice(0, 10) && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                                <AlertCircle className="w-2.5 h-2.5" />
                                {t("status.OVERDUE")}
                              </span>
                            )}
                          <p
                            className={`font-semibold text-slate-800 ${
                              item.status === "COMPLETED" ? "line-through text-slate-400" : ""
                            }`}
                          >
                            {item.taskDescription}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 flex-wrap">
                          {item.assignee && (
                            <span className="flex items-center gap-1 font-medium text-slate-600">
                              <UserIcon className="w-3 h-3 text-slate-400" />
                              {item.assignee.name}
                            </span>
                          )}
                          {item.staffName && (
                            <span className="flex items-center gap-1 font-medium text-violet-700">
                              <UserCheck className="w-3 h-3 text-violet-500" />
                              {item.staffName}
                            </span>
                          )}
                          {item.dueDate && (
                            <span className="flex items-center gap-1 font-mono text-slate-500">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              {t("dash.actions.duePrefix", { date: item.dueDate })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        onClick={() => handleToggleActionStatus(item)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer select-none ${
                          item.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : item.status === "IN_PROGRESS"
                            ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {t(`status.${item.status}`, item.status)}
                      </span>

                      {canManageProductivity && (
                        <button
                          type="button"
                          onClick={() => handleDeleteActionItem(item.itemId)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                          title={t("meetingDetail.actions.deleteTitle")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: ATTACHMENTS */}
        {activeTab === "attachments" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-indigo-600" />
                  {t("meetingDetail.files.title")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("meetingDetail.files.subtitle")}
                </p>
              </div>

              {canManageProductivity && !showAddAttachment && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowAddAttachment(true)}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="h-7 text-xs"
                >
                  {t("meetingDetail.files.addDocBtn")}
                </Button>
              )}
            </div>

            {/* Add Attachment Form */}
            {showAddAttachment && (
              <form
                onSubmit={handleCreateAttachment}
                className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-3"
              >
                {/* Direct File Upload */}
                <div className="p-3 rounded-xl border border-dashed border-indigo-300 bg-white/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold text-slate-800">{t("meetingDetail.files.uploadDirect")}</p>
                    <p className="text-[10px] text-slate-500">
                      {t("meetingDetail.files.uploadTypes")}
                    </p>
                  </div>
                  <label className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold cursor-pointer text-center shrink-0">
                    {savingAttachment ? t("meetingDetail.files.uploading") : t("meetingDetail.files.chooseFile")}
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.png,.jpg,.jpeg,.webp"
                      onChange={handleUploadFile}
                      disabled={savingAttachment}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {t("meetingDetail.files.orAttachUrl")}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      {t("meetingDetail.files.docTitle")}
                    </label>
                    <input
                      type="text"
                      required
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      placeholder={t("meetingDetail.files.docTitlePlaceholder")}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      {t("meetingDetail.files.docCategory")}
                    </label>
                    <select
                      value={fileType}
                      onChange={(e) => setFileType(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                    >
                      <option value="SLIDES">{t("meetingDetail.files.catSlides")}</option>
                      <option value="DOCUMENT">{t("meetingDetail.files.catDoc")}</option>
                      <option value="SPREADSHEET">{t("meetingDetail.files.catSheet")}</option>
                      <option value="LINK">{t("meetingDetail.files.catLink")}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("meetingDetail.files.docUrl")}
                  </label>
                  <input
                    type="text"
                    required
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder={t("meetingDetail.files.docUrlPlaceholder")}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAddAttachment(false)}
                    className="h-7 text-xs"
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={savingAttachment}
                    className="h-7 text-xs"
                  >
                    {t("meetingDetail.files.attachBtn")}
                  </Button>
                </div>
              </form>
            )}

            {/* Attachments List */}
            <div className="space-y-2">
              {attachments.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 space-y-1">
                  <Paperclip className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-600">{t("meetingDetail.files.emptyTitle")}</p>
                  <p className="text-[11px]">{t("meetingDetail.files.emptyDesc")}</p>
                </div>
              ) : (
                attachments.map((att) => (
                  <div
                    key={att.attachmentId}
                    className="p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{att.fileName}</p>
                        <p className="text-[10px] text-slate-400">
                          {att.fileType || "DOCUMENT"} • {t("meetingDetail.files.uploadedBy", { name: att.uploadedBy?.name || t("role.ORGANIZER") })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenAttachment(att)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {att.fileUrl.startsWith("/api/") ? (
                          <Download className="w-3 h-3" />
                        ) : (
                          <ExternalLink className="w-3 h-3" />
                        )}
                        <span>{att.fileUrl.startsWith("/api/") ? t("common.download") : t("meetingDetail.files.openBtn")}</span>
                      </button>

                      {canManageProductivity && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAttachment(att.attachmentId)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                          title={t("meetingDetail.files.deleteTitle")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: TIME-BOXED AGENDA BUILDER */}
        {activeTab === "agenda" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <ListChecks className="w-4 h-4 text-indigo-600" />
                  {t("meetingDetail.agenda.title")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("meetingDetail.agenda.totalAllocated", { minutes: agendaItems.reduce((acc, a) => acc + (a.durationMinutes || 0), 0) })}
                </p>
              </div>
            </div>

            {canManageProductivity && (
              <form onSubmit={handleAddAgendaItem} className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/30 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  required
                  value={newAgendaTitle}
                  onChange={(e) => setNewAgendaTitle(e.target.value)}
                  placeholder={t("meetingDetail.agenda.topicPlaceholder")}
                  className="sm:col-span-6 text-xs rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
                />
                <input
                  type="text"
                  value={newAgendaPresenter}
                  onChange={(e) => setNewAgendaPresenter(e.target.value)}
                  placeholder={t("meetingDetail.agenda.presenterPlaceholder")}
                  className="sm:col-span-3 text-xs rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
                />
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={newAgendaMinutes}
                  onChange={(e) => setNewAgendaMinutes(Number(e.target.value) || 10)}
                  className="sm:col-span-1 text-xs rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
                  title={t("meetingDetail.agenda.minutesTitle")}
                />
                <Button type="submit" size="sm" variant="primary" isLoading={savingAgenda} className="sm:col-span-2 h-8 text-xs">
                  {t("common.add")}
                </Button>
              </form>
            )}

            <div className="space-y-2">
              {agendaItems.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-slate-400">
                  {t("meetingDetail.agenda.empty")}
                </div>
              ) : (
                agendaItems.map((ag, idx) => (
                  <div key={ag.agendaItemId} className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{ag.title}</p>
                        {ag.presenterName && <p className="text-[10px] text-slate-500">{t("meetingDetail.agenda.presenterLabel", { name: ag.presenterName })}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                        {t("meetingDetail.agenda.minUnit", { count: ag.durationMinutes })}
                      </span>
                      {canManageProductivity && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAgendaItem(ag.agendaItemId)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: QUICK POLLS */}
        {activeTab === "polls" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-indigo-600" />
                {t("meetingDetail.polls.title")}
              </h3>
              <p className="text-[11px] text-slate-500">{t("meetingDetail.polls.subtitle")}</p>
            </div>

            {canManageProductivity && (
              <form onSubmit={handleCreatePoll} className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2.5">
                <input
                  type="text"
                  required
                  value={newPollQuestion}
                  onChange={(e) => setNewPollQuestion(e.target.value)}
                  placeholder={t("meetingDetail.polls.questionPlaceholder")}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
                />
                <textarea
                  rows={2}
                  value={newPollOptionsText}
                  onChange={(e) => setNewPollOptionsText(e.target.value)}
                  placeholder={t("meetingDetail.polls.optionsPlaceholder")}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" variant="primary" isLoading={savingPoll} className="h-7 text-xs">
                    {t("meetingDetail.polls.launchBtn")}
                  </Button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {polls.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-slate-400">
                  {t("meetingDetail.polls.empty")}
                </div>
              ) : (
                polls.map((poll) => (
                  <div key={poll.pollId} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900">{poll.question}</p>
                        <p className="text-[10px] text-slate-400">
                          {t("meetingDetail.polls.votesMeta", {
                            count: poll.totalVotes,
                            status: poll.isClosed ? t("status.CLOSED") : t("status.OPEN"),
                          })}
                        </p>
                      </div>
                      {canManageProductivity && !poll.isClosed && (
                        <Button size="sm" variant="outline" onClick={() => handleClosePoll(poll.pollId)} className="h-6 text-[10px] px-2">
                          {t("meetingDetail.polls.closeBtn")}
                        </Button>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {poll.options.map((opt) => {
                        const pct = poll.totalVotes > 0 ? Math.round((opt.votesCount / poll.totalVotes) * 100) : 0;
                        const isMine = poll.userVotedOptionId === opt.optionId;
                        return (
                          <button
                            key={opt.optionId}
                            type="button"
                            disabled={poll.isClosed}
                            onClick={() => handleVotePoll(poll.pollId, opt.optionId)}
                            className={`w-full p-2 rounded-lg border text-left relative overflow-hidden transition-all ${
                              isMine ? "border-indigo-500 bg-indigo-50/40" : "border-slate-200 hover:bg-slate-50"
                            } ${poll.isClosed ? "cursor-default" : "cursor-pointer"}`}
                          >
                            <div className="absolute inset-y-0 left-0 bg-indigo-100/60" style={{ width: `${pct}%` }} />
                            <div className="relative flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800">{opt.optionText}</span>
                              <span className="font-mono text-[11px] font-bold text-indigo-700">{opt.votesCount} ({pct}%)</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: POST-MEETING FEEDBACK */}
        {activeTab === "feedback" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500" />
                  {t("meetingDetail.feedback.title")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("meetingDetail.feedback.avgRating", {
                    rating: feedbackSummary?.averageRating ?? 0,
                    count: feedbackSummary?.totalResponses ?? 0,
                  })}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitFeedback} className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/30 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">{t("meetingDetail.feedback.yourRating")}</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setMyRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star className={`w-4 h-4 ${star <= myRating ? "fill-amber-400 text-amber-500" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={myFeedbackComment}
                onChange={(e) => setMyFeedbackComment(e.target.value)}
                placeholder={t("meetingDetail.feedback.commentPlaceholder")}
                className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
              />
              <div className="flex justify-end">
                <Button type="submit" size="sm" variant="primary" isLoading={savingFeedback} className="h-7 text-xs">
                  {t("meetingDetail.feedback.submitBtn")}
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              {!feedbackSummary || feedbackSummary.items.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-slate-400">
                  {t("meetingDetail.feedback.empty")}
                </div>
              ) : (
                feedbackSummary.items.map((fb) => (
                  <div key={fb.feedbackId} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">{fb.userName}</span>
                      <span className="text-amber-600 font-bold text-xs">{"★".repeat(fb.rating)} ({fb.rating}/5)</span>
                    </div>
                    {fb.comments && <p className="text-slate-600 text-[11px]">{fb.comments}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: PER-MEETING CHAT */}
        {activeTab === "chat" && (
          <div className="space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-indigo-600" />
                  {t("meetingDetail.chat.title")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("meetingDetail.chat.subtitle")}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  api.meetings.getChat(meeting.meetingId).then((d) => setChatMessages(d || [])).catch(() => {});
                }}
              >
                {t("common.refresh")}
              </Button>
            </div>

            <div className="h-64 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
              {chatMessages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                  {t("meetingDetail.chat.empty")}
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isMine = msg.senderUserId === currentUser?.userId;
                  return (
                    <div key={msg.messageId} className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                      <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs shadow-2xs ${
                        isMine
                          ? "bg-indigo-600 text-white"
                          : "bg-white border border-slate-200 text-slate-800"
                      }`}>
                        <div className={`flex items-center gap-1.5 mb-0.5 text-[10px] ${isMine ? "text-indigo-100" : "text-slate-500"}`}>
                          <span className="font-bold">{msg.senderName}</span>
                          <span>• {t(`role.${msg.senderRole}`, msg.senderRole)}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newChatText.trim()) return;
                setSendingChat(true);
                try {
                  const saved = await api.meetings.postChat(meeting.meetingId, newChatText.trim());
                  setChatMessages((prev) => [...prev, saved]);
                  setNewChatText("");
                } catch {
                  toast.error(t("cost.failed"), t("meetingDetail.chat.sendFail"));
                } finally {
                  setSendingChat(false);
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newChatText}
                onChange={(e) => setNewChatText(e.target.value)}
                placeholder={t("meetingDetail.chat.inputPlaceholder")}
                className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs bg-white text-slate-900"
              />
              <Button type="submit" size="sm" variant="primary" isLoading={sendingChat} leftIcon={<Send className="w-3.5 h-3.5" />}>
                {t("meetingDetail.chat.sendBtn")}
              </Button>
            </form>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            {/* Quick Approve / Reject with Comment */}
            {isAdmin && meeting.status === "PENDING" && (onApprove || onReject) && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <input
                  type="text"
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  placeholder={t("meetingDetail.approvalNotePlaceholder")}
                  className="h-8 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 w-44"
                />
                {onApprove && (
                  <Button
                    variant="success"
                    size="sm"
                    type="button"
                    onClick={() => onApprove(meeting.meetingId, approvalComment || undefined)}
                    disabled={actionLoading}
                    leftIcon={<Check className="w-3.5 h-3.5 shrink-0" />}
                  >
                    {t("common.approve")}
                  </Button>
                )}
                {onReject && (
                  <Button
                    variant="outline"
                    size="sm"
                    type="button"
                    onClick={() => onReject(meeting.meetingId, approvalComment || undefined)}
                    disabled={actionLoading}
                    leftIcon={<XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
                    className="text-xs text-rose-700 border-rose-200 hover:bg-rose-50"
                  >
                    {t("common.reject")}
                  </Button>
                )}
              </div>
            )}

            {/* Check-In Button */}
            {meeting.status === "CONFIRMED" && !meeting.isCheckedIn && (
              <Button
                variant="success"
                size="sm"
                type="button"
                onClick={handleCheckIn}
                disabled={checkingIn}
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {checkingIn ? t("meetingDetail.checkingIn") : t("meetingDetail.checkIn")}
              </Button>
            )}

            {/* Quick Cancel Button */}
            {(isAdmin || isOrganizer) &&
              (meeting.status === "PENDING" || meeting.status === "CONFIRMED") &&
              onRequestCancel && (
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => onRequestCancel(meeting)}
                  disabled={actionLoading}
                  leftIcon={<Ban className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
                  className="text-xs text-rose-700 border-rose-200 hover:bg-rose-50"
                >
                  {t("orgMeetings.cancelMeeting")}
                </Button>
              )}
          </div>

          <div className="flex items-center gap-2">
            <CalendarSyncDropdown
              meeting={meeting}
              locationName={meeting.room?.name}
              size="sm"
            />
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={onClose}
            >
              {t("common.close")}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default MeetingDetailsModal;
