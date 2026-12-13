"use client";

import React from "react";
import {
  Search,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Building,
  Shield,
  UserCheck,
  CalendarCheck,
  List,
  LayoutGrid,
} from "lucide-react";
import { RiFileExcel2Line } from "react-icons/ri";
import { Department } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export type UserSortField = "name" | "email" | "role" | "department" | "status" | "id";
export type SortOrder = "asc" | "desc";
export type UserViewMode = "table" | "grid";

interface UserFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  roleFilter: string;
  onRoleFilterChange: (role: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  departmentFilter: string;
  onDepartmentFilterChange: (deptId: string) => void;
  accessFilter?: string;
  onAccessFilterChange?: (access: string) => void;
  departments: Department[];
  sortBy: UserSortField;
  onSortByChange: (field: UserSortField) => void;
  sortOrder: SortOrder;
  onToggleSortOrder: () => void;
  onResetFilters: () => void;
  isFiltered: boolean;
  totalResults: number;
  viewMode: UserViewMode;
  onViewModeChange: (mode: UserViewMode) => void;
  onExportCSV?: () => void;
  onExportExcel?: () => void;
}

export function UserFilterBar({
  searchQuery,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  departmentFilter,
  onDepartmentFilterChange,
  accessFilter = "ALL",
  onAccessFilterChange,
  departments,
  sortBy,
  onSortByChange,
  sortOrder,
  onToggleSortOrder,
  onResetFilters,
  isFiltered,
  totalResults,
  viewMode,
  onViewModeChange,
  onExportCSV,
  onExportExcel,
}: UserFilterBarProps) {
  const { t } = useLanguage();
  const handleExport = onExportExcel || onExportCSV;

  return (
    <div className="space-y-1.5">
      {/* Main Filter & Sort Controls Card */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col gap-2.5">
        {/* Row 1: Search Bar Only */}
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("b3.users.filter.searchPlaceholder")}
            className="w-full pl-10 pr-9 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white text-slate-900 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer transition-colors"
              title={t("b3.shared.clearSearch")}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Row 2: Horizontally Scrollable Functions & Filters Bar (Strictly 2 rows total) */}
        <div className="pt-2.5 border-t border-slate-100 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300 pb-1 scroll-smooth">
          <div className="flex items-center gap-2 min-w-max">
            {/* Filter by: Status */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 h-8 shrink-0">
              <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {t("common.status")}:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
                className="text-xs bg-transparent focus:outline-none font-semibold text-slate-800 cursor-pointer pr-1"
                title={t("b3.users.filter.byStatus")}
              >
                <option value="ALL">{t("b3.shared.allStatuses")}</option>
                <option value="ACTIVE">{t("status.ACTIVE")}</option>
                <option value="SUSPENDED">{t("status.SUSPENDED")}</option>
              </select>
            </div>

            {/* Filter by: Role */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 h-8 shrink-0">
              <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {t("b3.staff.role")}:
              </span>
              <select
                value={roleFilter}
                onChange={(e) => onRoleFilterChange(e.target.value)}
                className="text-xs bg-transparent focus:outline-none font-semibold text-slate-800 cursor-pointer pr-1"
                title={t("b3.users.filter.byRole")}
              >
                <option value="ALL">{t("b3.staff.filter.allRoles")}</option>
                <option value="ADMIN">{t("role.ADMIN")}</option>
                <option value="ORGANIZER">{t("role.ORGANIZER")}</option>
                <option value="EMPLOYEE">{t("role.EMPLOYEE")}</option>
              </select>
            </div>

            {/* Filter by: Department */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 h-8 shrink-0">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {t("b3.users.filter.deptShort")}:
              </span>
              <select
                value={departmentFilter}
                onChange={(e) => onDepartmentFilterChange(e.target.value)}
                className="text-xs bg-transparent focus:outline-none font-semibold text-slate-800 cursor-pointer max-w-[150px] truncate pr-1"
                title={t("b3.users.filter.byDept")}
              >
                <option value="ALL">{t("b3.users.filter.allDepts")}</option>
                {departments.map((dept) => (
                  <option key={dept.departmentId} value={String(dept.departmentId)}>
                    {dept.name}
                  </option>
                ))}
                <option value="UNASSIGNED">{t("b3.ops.hk.unassigned")}</option>
              </select>
            </div>

            {/* Filter by: Booking Privilege / Access */}
            {onAccessFilterChange && (
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 h-8 shrink-0">
                <CalendarCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {t("b3.users.filter.access")}:
                </span>
                <select
                  value={accessFilter}
                  onChange={(e) => onAccessFilterChange(e.target.value)}
                  className="text-xs bg-transparent focus:outline-none font-semibold text-slate-800 cursor-pointer pr-1"
                  title={t("b3.users.filter.byAccess")}
                >
                  <option value="ALL">{t("b3.users.filter.allPrivileges")}</option>
                  <option value="FULL_ACCESS">{t("status.FULL_ACCESS")}</option>
                  <option value="VIEW_ONLY">{t("b3.users.viewOnlyProbation")}</option>
                </select>
              </div>
            )}

            {/* Visual Divider */}
            <div className="h-5 w-px bg-slate-200 mx-0.5 shrink-0" />

            {/* Sort by Field */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 h-8 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {t("b3.shared.sort")}:
              </span>
              <select
                value={sortBy}
                onChange={(e) => onSortByChange(e.target.value as UserSortField)}
                className="text-xs bg-transparent focus:outline-none font-semibold text-slate-800 cursor-pointer pr-1"
                title={t("b3.shared.sortByField")}
              >
                <option value="name">{t("b3.shared.name")}</option>
                <option value="email">{t("b3.users.email")}</option>
                <option value="role">{t("b3.staff.role")}</option>
                <option value="status">{t("common.status")}</option>
                <option value="department">{t("b3.depts.department")}</option>
                <option value="id">{t("b3.users.userId")}</option>
              </select>
            </div>

            {/* Sort Direction Toggle Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleSortOrder}
              leftIcon={
                sortOrder === "asc" ? (
                  <ArrowUp className="w-3.5 h-3.5 text-indigo-600" />
                ) : (
                  <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
                )
              }
              title={t("b3.shared.sortOrderTitle", {
                order: sortOrder === "asc" ? t("b3.shared.ascending") : t("b3.shared.descending"),
              })}
              className="text-[11px] font-semibold text-slate-700 px-2.5 h-8 shrink-0"
            >
              {sortOrder === "asc" ? t("b3.shared.asc") : t("b3.shared.desc")}
            </Button>

            {/* Visual Divider */}
            <div className="h-5 w-px bg-slate-200 mx-0.5 shrink-0" />

            {/* Export to Excel Button */}
            {handleExport && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExport}
                leftIcon={<RiFileExcel2Line className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                title={t("b3.shared.exportFilteredTooltip")}
                className="text-[11px] font-semibold text-slate-700 px-2.5 h-8 hover:text-emerald-700 hover:border-emerald-200 shrink-0"
              >
                {t("common.export")}
              </Button>
            )}

            {/* View Mode Switcher (Table vs Grid) */}
            <div className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200 h-8 shrink-0">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                className={`p-1 rounded-md transition-all cursor-pointer h-7 w-7 flex items-center justify-center ${
                  viewMode === "table"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-400 hover:text-slate-700"
                }`}
                title={t("b3.shared.tableView")}
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`p-1 rounded-md transition-all cursor-pointer h-7 w-7 flex items-center justify-center ${
                  viewMode === "grid"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-400 hover:text-slate-700"
                }`}
                title={t("b3.shared.cardGridView")}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Reset Filters Button */}
            {isFiltered && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetFilters}
                leftIcon={<RotateCcw className="w-3.5 h-3.5 text-rose-600" />}
                className="text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border-rose-200 px-2.5 h-8 shrink-0"
                title={t("b3.shared.resetTooltip")}
              >
                {t("common.reset")}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Status & Active Pills (when filters are active) */}
      <div className="flex items-center justify-between text-xs px-1 text-slate-500">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-medium text-slate-400">
            {t("b3.users.filter.foundCount", { count: totalResults })}
          </span>

          {statusFilter !== "ALL" && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                statusFilter === "SUSPENDED"
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              {t("common.status")}: {t(`status.${statusFilter}`, statusFilter)}
              <button
                type="button"
                onClick={() => onStatusFilterChange("ALL")}
                className="hover:opacity-75 cursor-pointer ml-0.5"
              >
                ×
              </button>
            </span>
          )}

          {roleFilter !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {t("b3.staff.role")}: {t(`role.${roleFilter}`, roleFilter)}
              <button
                type="button"
                onClick={() => onRoleFilterChange("ALL")}
                className="hover:text-indigo-900 cursor-pointer ml-0.5"
              >
                ×
              </button>
            </span>
          )}

          {departmentFilter !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-violet-50 text-violet-700 border border-violet-200">
              {t("b3.users.filter.deptShort")}: {departmentFilter === "UNASSIGNED" ? t("b3.ops.hk.unassigned") : departments.find((d) => String(d.departmentId) === departmentFilter)?.name || departmentFilter}
              <button
                type="button"
                onClick={() => onDepartmentFilterChange("ALL")}
                className="hover:text-violet-900 cursor-pointer ml-0.5"
              >
                ×
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              {t("b3.shared.keyword", { q: searchQuery })}
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="hover:text-amber-900 cursor-pointer ml-0.5"
              >
                ×
              </button>
            </span>
          )}
        </div>

        <div className="text-[11px] text-slate-400 hidden sm:block">
          {t("b3.shared.sortedBy", {
            field:
              sortBy === "name"
                ? t("b3.shared.name")
                : sortBy === "email"
                ? t("b3.users.email")
                : sortBy === "role"
                ? t("b3.staff.role")
                : sortBy === "status"
                ? t("common.status")
                : sortBy === "department"
                ? t("b3.depts.department")
                : t("b3.users.userId"),
            order: sortOrder === "asc" ? t("b3.shared.asc") : t("b3.shared.desc"),
          })}
        </div>
      </div>
    </div>
  );
}
