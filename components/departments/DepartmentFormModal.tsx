"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Pencil, Building } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export interface DepartmentFormData {
  name: string;
  description?: string;
  monthlyHourQuota?: number;
  monthlyBudgetQuota?: number;
}

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  deptForm: DepartmentFormData;
  setDeptForm: React.Dispatch<React.SetStateAction<DepartmentFormData>>;
  actionLoading: boolean;
  mode?: "create" | "edit";
}

export function DepartmentFormModal({
  isOpen,
  onClose,
  onSubmit,
  deptForm,
  setDeptForm,
  actionLoading,
  mode = "create",
}: DepartmentFormModalProps) {
  const { t } = useLanguage();
  const isEdit = mode === "edit";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? t("b3.depts.editDept") : t("b3.depts.form.createTitle")}
    >
      <form onSubmit={onSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {t("b3.depts.form.nameLabel")} <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            required
            placeholder={t("b3.depts.form.namePlaceholder")}
            value={deptForm.name}
            onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {t("b3.depts.form.descOptional")}
          </label>
          <textarea
            rows={3}
            placeholder={t("b3.depts.form.descPlaceholder")}
            value={deptForm.description || ""}
            onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("b3.depts.form.hourQuotaLabel")}
            </label>
            <Input
              type="number"
              min={0}
              value={deptForm.monthlyHourQuota ?? 200}
              onChange={(e) => setDeptForm({ ...deptForm, monthlyHourQuota: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("b3.depts.form.budgetQuotaLabel")}
            </label>
            <Input
              type="number"
              min={0}
              value={deptForm.monthlyBudgetQuota ?? 5000}
              onChange={(e) => setDeptForm({ ...deptForm, monthlyBudgetQuota: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={actionLoading}
            leftIcon={isEdit ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          >
            {isEdit ? t("common.saveChanges") : t("b3.depts.form.createBtn")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
