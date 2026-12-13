"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MaterialFormData } from "./types";
import { MaterialType } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

interface MaterialFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: "create" | "edit";
  formData: MaterialFormData;
  onChange: (data: MaterialFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

export function MaterialFormModal({
  isOpen,
  onClose,
  formMode,
  formData,
  onChange,
  onSubmit,
  loading,
}: MaterialFormModalProps) {
  const { t } = useLanguage();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === "create" ? t("b3.materials.form.addTitle") : t("b3.materials.form.editTitle")}
      description={t("b3.materials.form.description")}
      maxWidth="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label={t("b3.materials.itemName")}
          value={formData.name}
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
          placeholder={t("b3.materials.form.namePlaceholder")}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label={t("b3.materials.form.categoryLabel")}
            value={formData.type}
            onChange={(e) => onChange({ ...formData, type: e.target.value as MaterialType })}
          >
            <option value="EQUIPMENT">{t("b3.materials.cat.EQUIPMENT")}</option>
            <option value="STATIONERY">{t("b3.materials.form.catStationery")}</option>
            <option value="CATERING">{t("b3.materials.form.catCatering")}</option>
          </Select>

          <Input
            label={t("b3.materials.form.qtyLabel")}
            type="number"
            min={0}
            max={5000}
            value={formData.quantityAvailable}
            onChange={(e) =>
              onChange({ ...formData, quantityAvailable: Number(e.target.value) })
            }
            helperText={t("b3.materials.form.qtyHelper")}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label={t("b3.materials.form.thresholdLabel")}
            type="number"
            min={0}
            max={500}
            value={formData.lowStockThreshold ?? 5}
            onChange={(e) =>
              onChange({ ...formData, lowStockThreshold: Number(e.target.value) })
            }
          />
          <Input
            label={t("b3.materials.form.unitCostLabel")}
            type="number"
            min={0}
            step="0.01"
            value={formData.unitCost ?? 0}
            onChange={(e) =>
              onChange({ ...formData, unitCost: Number(e.target.value) })
            }
          />
          <Input
            label={t("b3.materials.form.vendorLabel")}
            value={formData.vendorName || ""}
            onChange={(e) => onChange({ ...formData, vendorName: e.target.value })}
            placeholder={t("b3.materials.form.vendorPlaceholder")}
          />
        </div>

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
            className="text-xs bg-cyan-600 hover:bg-cyan-700"
          >
            {formMode === "create" ? t("b3.materials.form.addBtn") : t("b3.materials.form.saveBtn")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
