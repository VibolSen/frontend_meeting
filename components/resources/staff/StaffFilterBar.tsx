"use client";

import React from "react";
import {
  Search,
  X,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  Table as TableIcon,
} from "lucide-react";
import { RiFileExcel2Line } from "react-icons/ri";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import {
  StaffSortField,
  SortOrder,
  StaffViewMode,
  StaffRoleFilter,
  StaffAvailabilityFilter,
} from "./types";

interface StaffFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  roleFilter: StaffRoleFilter;
  onRoleFilterChange: (role: StaffRoleFilter) => void;
  availabilityFilter: StaffAvailabilityFilter;
  onAvailabilityFilterChange: (status: StaffAvailabilityFilter) => void;
  sortBy: StaffSortField;
  onSortByChange: (field: StaffSortField) => void;
  sortOrder: SortOrder;
  onToggleSortOrder: () => void;
  viewMode: StaffViewMode;
  onViewModeChange: (mode: StaffViewMode) => void;
  onResetFilters: () => void;
  isFiltered: boolean;
  totalResults: number;
  onExportExcel: () => void;
}

export function StaffFilterBar({
  searchQuery,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  availabilityFilter,
  onAvailabilityFilterChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onToggleSortOrder,
  viewMode,
  onViewModeChange,
  onResetFilters,
  isFiltered,
  totalResults,
  onExportExcel,
}: StaffFilterBarProps) {
  const { t } = useLanguage();
  return (
    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
      {/* ROW 1: Search Bar (Full Width) */}
      <div className="relative w-full">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder={t("b3.staff.filter.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-50/80 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white transition-all shadow-inner"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200 cursor-pointer"
            title={t("b3.shared.clearSearch")}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ROW 2: Filters, Sorters, View Mode & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        {/* Left Side: Filter Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Role Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200/80 h-8">
            <span className="font-semibold text-slate-500 text-[11px]">{t("b3.staff.role")}:</span>
            <select
              value={roleFilter}
              onChange={(e) => onRoleFilterChange(e.target.value as StaffRoleFilter)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer text-xs"
            >
              <option value="ALL">{t("b3.staff.filter.allRoles")}</option>
              <option value="TECHNICIAN">{t("b3.staff.roleOpt.TECHNICIAN")}</option>
              <option value="RECEPTIONIST">{t("b3.staff.roleOpt.RECEPTIONIST")}</option>
              <option value="FACILITATOR">{t("b3.staff.roleOpt.FACILITATOR")}</option>
            </select>
          </div>

          {/* Availability Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200/80 h-8">
            <span className="font-semibold text-slate-500 text-[11px]">{t("b3.staff.availability")}:</span>
            <select
              value={availabilityFilter}
              onChange={(e) => onAvailabilityFilterChange(e.target.value as StaffAvailabilityFilter)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer text-xs"
            >
              <option value="ALL">{t("b3.shared.allStatuses")}</option>
              <option value="AVAILABLE">{t("status.AVAILABLE")}</option>
              <option value="ASSIGNED">{t("b3.staff.assigned")}</option>
              <option value="OFF_DUTY">{t("b3.staff.offDuty")}</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200/80 h-8">
            <span className="font-semibold text-slate-500 text-[11px]">{t("b3.shared.sort")}:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as StaffSortField)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer text-xs"
            >
              <option value="name">{t("b3.staff.staffName")}</option>
              <option value="role">{t("b3.staff.role")}</option>
              <option value="availabilityStatus">{t("b3.staff.availability")}</option>
            </select>
          </div>

          {/* Sort Order Toggle */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleSortOrder}
            leftIcon={
              sortOrder === "asc" ? (
                <ArrowUp className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              ) : (
                <ArrowDown className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              )
            }
            title={t("b3.shared.sortOrderTitle", {
              order: sortOrder === "asc" ? t("b3.shared.ascending") : t("b3.shared.descending"),
            })}
            className="text-[11px] font-semibold text-slate-700 px-2.5 h-8"
          >
            {sortOrder === "asc" ? t("b3.shared.asc") : t("b3.shared.desc")}
          </Button>

          {/* Reset Filters */}
          {isFiltered && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              leftIcon={<RotateCcw className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
              className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 h-8"
            >
              {t("common.reset")}
            </Button>
          )}
        </div>

        {/* Right Side: Total Matching, View Mode Toggle, Excel Export */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-slate-500 hidden md:inline font-mono">
            {t("b3.staff.filter.foundCount", { count: totalResults })}
          </span>

          {/* Excel Export Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportExcel}
            leftIcon={<RiFileExcel2Line className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
            className="text-[11px] font-semibold text-slate-700 px-2.5 h-8 hover:text-emerald-700 hover:border-emerald-200"
            title={t("b3.shared.exportFilteredTooltip")}
          >
            {t("common.export")}
          </Button>

          {/* View Mode Toggle: Table / Grid */}
          <div className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200 h-8">
            <button
              type="button"
              onClick={() => onViewModeChange("table")}
              className={`p-1 rounded-md transition-all cursor-pointer h-7 w-7 flex items-center justify-center ${
                viewMode === "table"
                  ? "bg-white text-violet-600 shadow-xs font-semibold"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title={t("b3.shared.tableView")}
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={`p-1 rounded-md transition-all cursor-pointer h-7 w-7 flex items-center justify-center ${
                viewMode === "grid"
                  ? "bg-white text-violet-600 shadow-xs font-semibold"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title={t("b3.shared.cardGridView")}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
