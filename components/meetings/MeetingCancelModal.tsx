"use client";

import React, { useState } from "react";
import { Ban, AlertTriangle, Repeat } from "lucide-react";
import { api, Meeting } from "@/lib/api";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

interface MeetingCancelModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting: Meeting | null;
  cancelReason: string;
  onReasonChange: (reason: string) => void;
  onConfirm: () => void;
  onSeriesCancelled?: () => void;
  loading: boolean;
}

export function MeetingCancelModal({
  isOpen,
  onClose,
  meeting,
  cancelReason,
  onReasonChange,
  onConfirm,
  onSeriesCancelled,
  loading,
}: MeetingCancelModalProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const [cancelScope, setCancelScope] = useState<"single" | "series">("single");
  const [seriesLoading, setSeriesLoading] = useState(false);

  if (!meeting) return null;

  const isRecurring = Boolean(meeting.seriesId);

  const handleConfirm = async () => {
    if (isRecurring && cancelScope === "series" && meeting.seriesId) {
      setSeriesLoading(true);
      try {
        const cancelled = await api.meetings.cancelRecurringSeries(
          meeting.seriesId,
          true,
          cancelReason.trim() || undefined
        );
        toast.success(
          t("meetings.cancelModal.seriesSuccessTitle"),
          t("meetings.cancelModal.seriesSuccessDesc", { count: cancelled.length })
        );
        onClose();
        if (onSeriesCancelled) onSeriesCancelled();
      } catch (err: any) {
        toast.error(
          t("meetings.cancelModal.seriesFailTitle"),
          err?.message || t("meetings.cancelModal.seriesFailDesc")
        );
      } finally {
        setSeriesLoading(false);
      }
      return;
    }

    onConfirm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-rose-600">
          <Ban className="w-4 h-4" />
          <span>{t("meetings.cancelModal.title")}</span>
        </div>
      }
      maxWidth="md"
    >
      <div className="space-y-4 text-xs">
        {/* Warning Alert */}
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">{t("meetings.cancelModal.confirmQuestion")}</p>
            <p className="text-[11px] text-rose-700">
              {t("meetings.cancelModal.warningBody", { room: meeting.room?.name || "" })}
            </p>
          </div>
        </div>

        {/* Meeting Summary */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-slate-800">{meeting.title}</p>
            {isRecurring && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                <Repeat className="w-3 h-3" />
                {meeting.recurrenceType || t("meetings.cancelModal.recurring")}
              </span>
            )}
          </div>
          <p className="text-slate-500 font-mono text-[11px]">
            {meeting.startTime.replace("T", " ").slice(0, 16)} – {meeting.endTime.replace("T", " ").slice(11, 16)}
          </p>
        </div>

        {/* Recurring Series Scope Selector */}
        {isRecurring && (
          <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200/70 space-y-2">
            <p className="text-[11px] font-bold text-indigo-900">{t("meetings.cancelModal.seriesOptions")}</p>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="radio"
                  name="cancelScope"
                  checked={cancelScope === "single"}
                  onChange={() => setCancelScope("single")}
                  className="accent-rose-600"
                />
                <span>{t("meetings.cancelModal.onlyThis")}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="radio"
                  name="cancelScope"
                  checked={cancelScope === "series"}
                  onChange={() => setCancelScope("series")}
                  className="accent-rose-600"
                />
                <span>{t("meetings.cancelModal.thisAndFuture")}</span>
              </label>
            </div>
          </div>
        )}

        {/* Reason Input */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-slate-700">
            {t("orgMeetings.cancel.reasonLabel")} <span className="text-slate-400 font-normal">({t("common.optional")})</span>
          </label>
          <textarea
            value={cancelReason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder={t("meetings.cancelModal.reasonPlaceholder")}
            rows={3}
            className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500 shadow-xs"
          />
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-xs"
          >
            {t("orgMeetings.cancel.keepMeeting")}
          </Button>

          <Button
            variant="danger"
            size="sm"
            type="button"
            onClick={handleConfirm}
            isLoading={loading || seriesLoading}
            leftIcon={<Ban className="w-3.5 h-3.5 shrink-0" />}
          >
            {isRecurring && cancelScope === "series" ? t("meetings.cancelModal.cancelSeriesBtn") : t("orgMeetings.cancel.confirmBtn")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
