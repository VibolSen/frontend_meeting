"use client";

import React from "react";
import { CheckCircle2, Wrench, Trash2, X } from "lucide-react";
import { RiFileExcel2Line } from "react-icons/ri";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

interface RoomBulkActionsBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkSetActive: () => void;
  onBulkSetMaintenance: () => void;
  onBulkExport: () => void;
  onBulkDelete: () => void;
  actionLoading: boolean;
}

export function RoomBulkActionsBar({
  selectedCount,
  onClearSelection,
  onBulkSetActive,
  onBulkSetMaintenance,
  onBulkExport,
  onBulkDelete,
  actionLoading,
}: RoomBulkActionsBarProps) {
  const { t } = useLanguage();
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white rounded-2xl shadow-2xl p-2 px-3 sm:px-4 flex items-center gap-2 sm:gap-3 border border-slate-700/80 animate-in slide-in-from-bottom-5 duration-200 text-xs">
      <div className="flex items-center gap-2 pr-2 sm:pr-3 border-r border-slate-700">
        <span className="w-6 h-6 rounded-lg bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-center">
          {selectedCount}
        </span>
        <span className="text-xs font-semibold hidden sm:inline text-slate-200">
          {selectedCount === 1 ? t("b3.rooms.bulk.oneSelected") : t("b3.rooms.bulk.manySelected")}
        </span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Set Active */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBulkSetActive}
          disabled={actionLoading}
          leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
          className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
        >
          {t("b3.rooms.setActive")}
        </Button>

        {/* Set Maintenance */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBulkSetMaintenance}
          disabled={actionLoading}
          leftIcon={<Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
          className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
        >
          {t("b3.rooms.stats.maintenance")}
        </Button>

        {/* Export Selected */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBulkExport}
          disabled={actionLoading}
          leftIcon={<RiFileExcel2Line className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
          className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
        >
          {t("common.export")}
        </Button>

        {/* Bulk Delete */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBulkDelete}
          disabled={actionLoading}
          leftIcon={<Trash2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
          className="text-xs text-rose-300 hover:text-rose-100 hover:bg-rose-950/50 h-8 px-2.5"
        >
          {t("common.delete")}
        </Button>

        {/* Clear Selection */}
        <button
          type="button"
          onClick={onClearSelection}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer ml-1"
          title={t("b3.shared.clearSelection")}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
