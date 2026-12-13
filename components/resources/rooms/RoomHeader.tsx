"use client";

import React from "react";
import { Building, Plus, RefreshCw, Upload } from "lucide-react";
import { RiFileExcel2Line } from "react-icons/ri";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n";

interface RoomHeaderProps {
  isAdmin: boolean;
  loading: boolean;
  totalRooms: number;
  onRefresh: () => void;
  onAddRoom: () => void;
  onImportRooms: () => void;
  onExportExcel: () => void;
}

export function RoomHeader({
  isAdmin,
  loading,
  totalRooms,
  onRefresh,
  onAddRoom,
  onImportRooms,
  onExportExcel,
}: RoomHeaderProps) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-50/70 via-white to-slate-50 dark:from-slate-900/95 dark:via-[#111827] dark:to-blue-950/30 shadow-xs">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
            <Building className="w-5 h-5" />
          </div>
          <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t("b3.rooms.header.title")}
          </span>
          <Badge variant="neutral" size="sm" className="font-mono">
            {totalRooms} {totalRooms === 1 ? t("b3.rooms.roomSingular") : t("b3.rooms.roomPlural")}
          </Badge>
          {isAdmin ? (
            <Badge variant="confirmed" size="sm">{t("b3.shared.adminAccess")}</Badge>
          ) : (
            <Badge variant="neutral" size="sm">{t("b3.shared.readOnly")}</Badge>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 pl-1">
          {t("b3.rooms.header.subtitle")}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          isLoading={loading}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          title={t("b3.rooms.header.refreshTitle")}
        >
          {t("common.refresh")}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onExportExcel}
          leftIcon={<RiFileExcel2Line className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
          className="text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100/90 border-emerald-200"
          title={t("b3.rooms.header.exportTitle")}
        >
          {t("common.export")}
        </Button>

        {isAdmin && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={onImportRooms}
              leftIcon={<Upload className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              className="text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100/90 border-indigo-200"
              title={t("b3.shared.importTooltip")}
            >
              {t("common.import")}
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={onAddRoom}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              {t("b3.rooms.addRoom")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
