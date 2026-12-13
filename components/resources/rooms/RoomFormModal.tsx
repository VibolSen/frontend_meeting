"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoomFormData } from "./types";
import { RoomStatus } from "@/lib/api";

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
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === "create" ? "Add New Room Facility" : "Edit Room Specifications"}
      description="Configure conference room specifications, seating capacity, and operational status."
      maxWidth="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Room Name"
          value={formData.name}
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
          placeholder="e.g., Executive Boardroom, Alpha Innovation Hub"
          required
        />

        <Input
          label="Location / Floor / Wing"
          value={formData.location}
          onChange={(e) => onChange({ ...formData, location: e.target.value })}
          placeholder="e.g., Floor 4, West Wing"
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Seating Capacity"
            type="number"
            min={1}
            max={300}
            value={formData.capacity}
            onChange={(e) => onChange({ ...formData, capacity: Number(e.target.value) })}
            helperText="Capacity >= 20 flagged as Executive Boardroom"
            required
          />

          <Select
            label="Operational Status"
            value={formData.status}
            onChange={(e) => onChange({ ...formData, status: e.target.value as RoomStatus })}
          >
            <option value="ACTIVE">Active (Available for booking)</option>
            <option value="UNDER_MAINTENANCE">Under Maintenance</option>
            <option value="INACTIVE">Inactive (Disabled)</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Campus / Site"
            value={formData.siteName || "HQ Campus"}
            onChange={(e) => onChange({ ...formData, siteName: e.target.value })}
            placeholder="e.g., HQ Campus, Phnom Penh Annex"
          />

          <Select
            label="Site Timezone"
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
            label="Facility Hourly Cost ($/hr)"
            type="number"
            min={0}
            step="1"
            value={formData.hourlyRate ?? 25}
            onChange={(e) => onChange({ ...formData, hourlyRate: Number(e.target.value) })}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">WCAG 2.1 AA Accessibility</label>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.wheelchairAccessible ?? true}
                  onChange={(e) => onChange({ ...formData, wheelchairAccessible: e.target.checked })}
                />
                <span>Wheelchair</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.hearingLoop)}
                  onChange={(e) => onChange({ ...formData, hearingLoop: e.target.checked })}
                />
                <span>Hearing Loop</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.brailleSignage)}
                  onChange={(e) => onChange({ ...formData, brailleSignage: e.target.checked })}
                />
                <span>Braille Signage</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.stepFreeAccess ?? true}
                  onChange={(e) => onChange({ ...formData, stepFreeAccess: e.target.checked })}
                />
                <span>Step-Free Access</span>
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
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            isLoading={loading}
            className="text-xs bg-blue-600 hover:bg-blue-700"
          >
            {formMode === "create" ? "Create Room" : "Save Changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
