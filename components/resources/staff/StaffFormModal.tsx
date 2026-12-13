"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StaffFormData } from "./types";
import { api, StaffRole, StaffAvailability, User } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: "create" | "edit";
  formData: StaffFormData;
  onChange: (data: StaffFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

export function StaffFormModal({
  isOpen,
  onClose,
  formMode,
  formData,
  onChange,
  onSubmit,
  loading,
}: StaffFormModalProps) {
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (isOpen) {
      api.users.getAll().then((u) => setUsers(u || [])).catch(() => {});
    }
  }, [isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === "create" ? t("b3.staff.form.enrollTitle") : t("b3.staff.form.editTitle")}
      description={t("b3.staff.form.description")}
      maxWidth="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label={t("b3.shared.fullName")}
          value={formData.name}
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
          placeholder={t("b3.staff.form.namePlaceholder")}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label={t("b3.staff.form.roleLabel")}
            value={formData.role}
            onChange={(e) => onChange({ ...formData, role: e.target.value as StaffRole })}
          >
            <option value="TECHNICIAN">{t("b3.staff.form.roleTech")}</option>
            <option value="RECEPTIONIST">{t("b3.staff.form.roleRecep")}</option>
            <option value="FACILITATOR">{t("b3.staff.form.roleFacil")}</option>
          </Select>

          <Select
            label={t("b3.staff.form.availLabel")}
            value={formData.availabilityStatus}
            onChange={(e) =>
              onChange({
                ...formData,
                availabilityStatus: e.target.value as StaffAvailability,
              })
            }
          >
            <option value="AVAILABLE">{t("b3.staff.form.availAvailable")}</option>
            <option value="ASSIGNED">{t("b3.staff.form.availAssigned")}</option>
            <option value="OFF_DUTY">{t("b3.staff.form.availOffDuty")}</option>
          </Select>
        </div>

        <Input
          label={t("b3.staff.skillsAndSpec")}
          value={formData.skill}
          onChange={(e) => onChange({ ...formData, skill: e.target.value })}
          placeholder={t("b3.staff.form.skillPlaceholder")}
          helperText={t("b3.staff.form.skillHelper")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label={t("b3.staff.form.certsLabel")}
            value={formData.certifications || ""}
            onChange={(e) => onChange({ ...formData, certifications: e.target.value })}
            placeholder="e.g., AV_CERTIFIED, ZOOM_PRO, FIRST_AID"
          />
          <Input
            label={t("b3.staff.form.certExpiryLabel")}
            type="date"
            value={formData.certificationExpiry || ""}
            onChange={(e) => onChange({ ...formData, certificationExpiry: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label={t("b3.staff.form.shiftPatternLabel")}
            value={formData.shiftPattern || "08:00-17:00 Mon-Fri"}
            onChange={(e) => onChange({ ...formData, shiftPattern: e.target.value })}
          />
          <Input
            label={t("b3.staff.form.maxHoursLabel")}
            type="number"
            min={8}
            max={80}
            value={formData.maxWeeklyHours ?? 40}
            onChange={(e) => onChange({ ...formData, maxWeeklyHours: Number(e.target.value) })}
          />
        </div>

        <Select
          label={t("b3.staff.form.linkedUserLabel")}
          value={formData.userId ?? ""}
          onChange={(e) =>
            onChange({
              ...formData,
              userId: e.target.value ? Number(e.target.value) : undefined,
            })
          }
        >
          <option value="">{t("b3.staff.form.notLinked")}</option>
          {users.map((u) => (
            <option key={u.userId} value={u.userId}>
              {u.name} ({u.email}) — {t(`role.${u.role}`, u.role)}
            </option>
          ))}
        </Select>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={onClose}
            className="text-xs"
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            isLoading={loading}
            className="text-xs bg-violet-600 hover:bg-violet-700"
          >
            {formMode === "create" ? t("b3.staff.enrollStaff") : t("b3.staff.form.saveBtn")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
