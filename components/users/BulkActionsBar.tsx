"use client";

import React, { useState } from "react";
import { Building, Shield, Trash2, X, Check, Users, UserCheck, CalendarCheck, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Department, UserRole, UserStatus, BookingAccessLevel } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

interface BulkActionsBarProps {
  selectedCount: number;
  departments: Department[];
  onClearSelection: () => void;
  onBatchChangeDepartment: (departmentId?: number) => Promise<void>;
  onBatchChangeRole: (role: UserRole) => Promise<void>;
  onBatchChangeStatus?: (status: UserStatus) => Promise<void>;
  onBatchChangeBookingAccess?: (access: BookingAccessLevel) => Promise<void>;
  onBatchDelete: () => void;
  actionLoading: boolean;
}

export function BulkActionsBar({
  selectedCount,
  departments,
  onClearSelection,
  onBatchChangeDepartment,
  onBatchChangeRole,
  onBatchChangeStatus,
  onBatchChangeBookingAccess,
  onBatchDelete,
  actionLoading,
}: BulkActionsBarProps) {
  const { t } = useLanguage();
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState<number | undefined>(undefined);

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>("EMPLOYEE");

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<UserStatus>("ACTIVE");

  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [selectedAccess, setSelectedAccess] = useState<BookingAccessLevel>("FULL_ACCESS");

  if (selectedCount === 0) return null;

  return (
    <>
      {/* Floating Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white rounded-2xl shadow-2xl p-2 px-3 sm:px-4 flex items-center gap-2 sm:gap-3 border border-slate-700/80 animate-in slide-in-from-bottom-5 duration-200">
        <div className="flex items-center gap-2 pr-2 sm:pr-3 border-r border-slate-700">
          <span className="w-6 h-6 rounded-lg bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-center">
            {selectedCount}
          </span>
          <span className="text-xs font-semibold hidden sm:inline">{t("b3.shared.selected")}</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Batch Booking Access (Probation / Full Access) */}
          {onBatchChangeBookingAccess && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setAccessModalOpen(true)}
              leftIcon={<CalendarCheck className="w-3.5 h-3.5 text-amber-400" />}
              className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
              disabled={actionLoading}
            >
              {t("b3.users.bulk.setAccess")}
            </Button>
          )}

          {/* Batch Status */}
          {onBatchChangeStatus && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStatusModalOpen(true)}
              leftIcon={<UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
              className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
              disabled={actionLoading}
            >
              {t("b3.users.bulk.setStatus")}
            </Button>
          )}

          {/* Batch Department */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeptModalOpen(true)}
            leftIcon={<Building className="w-3.5 h-3.5 text-indigo-400" />}
            className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
            disabled={actionLoading}
          >
            {t("b3.users.bulk.reassignDept")}
          </Button>

          {/* Batch Role */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setRoleModalOpen(true)}
            leftIcon={<Shield className="w-3.5 h-3.5 text-indigo-400" />}
            className="text-xs text-slate-200 hover:text-white hover:bg-slate-800 h-8 px-2.5"
            disabled={actionLoading}
          >
            {t("b3.users.bulk.changeRole")}
          </Button>

          {/* Batch Delete */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBatchDelete}
            leftIcon={<Trash2 className="w-3.5 h-3.5 text-rose-400" />}
            className="text-xs text-rose-300 hover:text-rose-100 hover:bg-rose-950/50 h-8 px-2.5"
            disabled={actionLoading}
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

      {/* Batch Status Modal */}
      {onBatchChangeStatus && (
        <Modal
          isOpen={statusModalOpen}
          onClose={() => setStatusModalOpen(false)}
          title={t("b3.users.bulk.statusModalTitle", { count: selectedCount })}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              {t("b3.users.bulk.statusModalDesc", { count: selectedCount })}
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("b3.users.accountStatus")}
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as UserStatus)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium focus:outline-none focus:border-indigo-500"
              >
                <option value="ACTIVE">{t("b3.users.bulk.statusActiveOpt")}</option>
                <option value="SUSPENDED">{t("b3.users.bulk.statusSuspendedOpt")}</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStatusModalOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={actionLoading}
                onClick={async () => {
                  await onBatchChangeStatus(selectedStatus);
                  setStatusModalOpen(false);
                }}
              >
                {t("b3.users.bulk.applyBtn", { count: selectedCount })}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Batch Department Modal */}
      <Modal
        isOpen={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title={t("b3.users.bulk.deptModalTitle", { count: selectedCount })}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            {t("b3.users.bulk.deptModalDesc", { count: selectedCount })}
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("b3.users.bulk.selectDept")}
            </label>
            <select
              value={selectedDeptId ?? ""}
              onChange={(e) =>
                setSelectedDeptId(e.target.value ? Number(e.target.value) : undefined)
              }
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="">{t("b3.users.bulk.unassignDeptOpt")}</option>
              {departments.map((d) => (
                <option key={d.departmentId} value={d.departmentId}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeptModalOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={actionLoading}
              onClick={async () => {
                await onBatchChangeDepartment(selectedDeptId);
                setDeptModalOpen(false);
              }}
            >
              {t("b3.users.bulk.applyBtn", { count: selectedCount })}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Batch Role Modal */}
      <Modal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={t("b3.users.bulk.roleModalTitle", { count: selectedCount })}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            {t("b3.users.bulk.roleModalDesc", { count: selectedCount })}
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("b3.users.bulk.selectRole")}
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="EMPLOYEE">{t("b3.users.bulk.roleEmpOpt")}</option>
              <option value="ORGANIZER">{t("b3.users.bulk.roleOrgOpt")}</option>
              <option value="ADMIN">{t("b3.users.bulk.roleAdminOpt")}</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRoleModalOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={actionLoading}
              onClick={async () => {
                await onBatchChangeRole(selectedRole);
                setRoleModalOpen(false);
              }}
            >
              {t("b3.users.bulk.applyBtn", { count: selectedCount })}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Batch Booking Access Modal (Probation / Full Access) */}
      {onBatchChangeBookingAccess && (
        <Modal
          isOpen={accessModalOpen}
          onClose={() => setAccessModalOpen(false)}
          title={t("b3.users.bulk.accessModalTitle", { count: selectedCount })}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              {t("b3.users.bulk.accessModalDesc", { count: selectedCount })}
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("b3.users.bookingAccessLevel")}
              </label>
              <select
                value={selectedAccess}
                onChange={(e) => setSelectedAccess(e.target.value as BookingAccessLevel)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium focus:outline-none focus:border-indigo-500"
              >
                <option value="FULL_ACCESS">{t("b3.users.bulk.accessFullOpt")}</option>
                <option value="VIEW_ONLY">{t("b3.users.bulk.accessViewOpt")}</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAccessModalOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={actionLoading}
                onClick={async () => {
                  await onBatchChangeBookingAccess(selectedAccess);
                  setAccessModalOpen(false);
                }}
              >
                {t("b3.users.bulk.applyBtn", { count: selectedCount })}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
