"use client";

import React from "react";
import { Search, Filter, Download, RotateCcw, Calendar } from "lucide-react";
import { AuditActionType, AuditEntityType } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

interface AuditLogFilterBarProps {
  keyword: string;
  onKeywordChange: (val: string) => void;
  actionType: string;
  onActionTypeChange: (val: string) => void;
  entityType: string;
  onEntityTypeChange: (val: string) => void;
  dateRange: string;
  onDateRangeChange: (val: string) => void;
  onReset: () => void;
  onExport: () => void;
  isExporting: boolean;
}

const ACTION_OPTIONS: { value: string; key: string }[] = [
  { value: "", key: "b3.audit.action.ALL" },
  { value: "CREATE", key: "b3.audit.action.CREATE" },
  { value: "UPDATE", key: "b3.audit.action.UPDATE" },
  { value: "APPROVE", key: "b3.audit.action.APPROVE" },
  { value: "CANCEL", key: "b3.audit.action.CANCEL" },
  { value: "DELETE", key: "b3.audit.action.DELETE" },
  { value: "ROLE_CHANGE", key: "b3.audit.action.ROLE_CHANGE" },
  { value: "STATUS_CHANGE", key: "b3.audit.action.STATUS_CHANGE" },
  { value: "LOGIN", key: "b3.audit.action.LOGIN" },
];

const ENTITY_OPTIONS: { value: string; key: string }[] = [
  { value: "", key: "b3.audit.entity.ALL" },
  { value: "MEETING", key: "b3.audit.entity.MEETING" },
  { value: "ROOM", key: "b3.audit.entity.ROOM" },
  { value: "MATERIAL", key: "b3.audit.entity.MATERIAL" },
  { value: "STAFF", key: "b3.audit.entity.STAFF" },
  { value: "USER", key: "b3.audit.entity.USER" },
  { value: "DEPARTMENT", key: "b3.audit.entity.DEPARTMENT" },
  { value: "SYSTEM", key: "b3.audit.entity.SYSTEM" },
];

const DATE_RANGE_OPTIONS: { value: string; key: string }[] = [
  { value: "all", key: "b3.audit.date.all" },
  { value: "today", key: "b3.audit.date.today" },
  { value: "7days", key: "b3.audit.date.7days" },
  { value: "30days", key: "b3.audit.date.30days" },
];

export function AuditLogFilterBar({
  keyword,
  onKeywordChange,
  actionType,
  onActionTypeChange,
  entityType,
  onEntityTypeChange,
  dateRange,
  onDateRangeChange,
  onReset,
  onExport,
  isExporting,
}: AuditLogFilterBarProps) {
  const { t } = useLanguage();
  const hasActiveFilters = Boolean(keyword || actionType || entityType || dateRange !== "all");

  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder={t("b3.audit.filter.searchPlaceholder")}
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
          />
        </div>

        {/* Action Buttons: Export & Reset */}
        <div className="flex items-center gap-2 shrink-0">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors flex items-center gap-1.5 cursor-pointer"
              title={t("b3.shared.resetTooltip")}
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>{t("common.reset")}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? t("b3.audit.filter.exporting") : t("b3.audit.filter.exportCsv")}</span>
          </button>
        </div>
      </div>

      {/* Filter Dropdowns Strip */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium mr-1">
          <Filter className="w-3.5 h-3.5" />
          <span>{t("b3.audit.filter.filtersLabel")}:</span>
        </div>

        {/* Action Type Dropdown */}
        <select
          value={actionType}
          onChange={(e) => onActionTypeChange(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
        >
          {ACTION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.key)}
            </option>
          ))}
        </select>

        {/* Entity Type Dropdown */}
        <select
          value={entityType}
          onChange={(e) => onEntityTypeChange(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
        >
          {ENTITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.key)}
            </option>
          ))}
        </select>

        {/* Date Range Selector */}
        <select
          value={dateRange}
          onChange={(e) => onDateRangeChange(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
        >
          {DATE_RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.key)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
