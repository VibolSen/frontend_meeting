"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoomFormData } from "./types";
import { RoomStatus } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: "create" | "edit";
  formData: RoomFormData;
  onChange: (data: RoomFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

export function RoomFormModal({
  isOpen,
  onClose,
  formMode,
  formData,
  onChange,
  onSubmit,
  loading,
}: RoomFormModalProps) {
  const { t } = useLanguage();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === "create" ? t("b3.rooms.form.addTitle") : t("b3.rooms.form.editTitle")}
      description={t("b3.rooms.form.description")}
      maxWidth="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label={t("b3.rooms.roomName")}
          value={formData.name}
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
          placeholder={t("b3.rooms.form.namePlaceholder")}
          required
        />

        <Input
          label={t("b3.rooms.form.locationLabel")}
          value={formData.location}
          onChange={(e) => onChange({ ...formData, location: e.target.value })}
          placeholder={t("b3.rooms.form.locationPlaceholder")}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label={t("b3.rooms.seatingCapacity")}
            type="number"
            min={1}
            max={300}
            value={formData.capacity}
            onChange={(e) => onChange({ ...formData, capacity: Number(e.target.value) })}
            helperText={t("b3.rooms.form.capacityHelper")}
            required
          />

          <Select
            label={t("b3.rooms.operationalStatus")}
            value={formData.status}
            onChange={(e) => onChange({ ...formData, status: e.target.value as RoomStatus })}
          >
            <option value="ACTIVE">{t("b3.rooms.form.statusActive")}</option>
            <option value="UNDER_MAINTENANCE">{t("status.UNDER_MAINTENANCE")}</option>
            <option value="INACTIVE">{t("b3.rooms.form.statusInactive")}</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label={t("b3.rooms.form.campusLabel")}
            value={formData.siteName || "HQ Campus"}
            onChange={(e) => onChange({ ...formData, siteName: e.target.value })}
            placeholder={t("b3.rooms.form.campusPlaceholder")}
          />

          <Select
            label={t("b3.rooms.form.timezoneLabel")}
            value={formData.timezone || "Asia/Phnom_Penh"}
            onChange={(e) => onChange({ ...formData, timezone: e.target.value })}
          >
            <option value="Asia/Phnom_Penh">Asia/Phnom_Penh (UTC+07:00)</option>
            <option value="Asia/Singapore">Asia/Singapore (UTC+08:00)</option>
            <option value="Asia/Tokyo">Asia/Tokyo (UTC+09:00)</option>
            <option value="UTC">UTC (+00:00)</option>
            <option value="America/New_York">America/New_York</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Input
            label={t("b3.rooms.form.hourlyCostLabel")}
            type="number"
            min={0}
            step="1"
            value={formData.hourlyRate ?? 25}
            onChange={(e) => onChange({ ...formData, hourlyRate: Number(e.target.value) })}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">{t("b3.rooms.form.accessibilityLabel")}</label>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.wheelchairAccessible ?? true}
                  onChange={(e) => onChange({ ...formData, wheelchairAccessible: e.target.checked })}
                />
                <span>{t("b3.rooms.form.wheelchair")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.hearingLoop)}
                  onChange={(e) => onChange({ ...formData, hearingLoop: e.target.checked })}
                />
                <span>{t("b3.rooms.form.hearingLoop")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.brailleSignage)}
                  onChange={(e) => onChange({ ...formData, brailleSignage: e.target.checked })}
                />
                <span>{t("b3.rooms.form.brailleSignage")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.stepFreeAccess ?? true}
                  onChange={(e) => onChange({ ...formData, stepFreeAccess: e.target.checked })}
                />
                <span>{t("b3.rooms.form.stepFree")}</span>
              </label>
            </div>
          </div>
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
            className="text-xs bg-blue-600 hover:bg-blue-700"
          >
            {formMode === "create" ? t("b3.rooms.form.createBtn") : t("common.saveChanges")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
