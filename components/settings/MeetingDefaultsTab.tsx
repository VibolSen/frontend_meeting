"use client";

import React, { useState } from "react";
import {
  CalendarClock,
  Clock,
  ShieldAlert,
  Boxes,
  Plus,
  X,
  Check,
} from "lucide-react";
import { AppSettings } from "@/lib/settings";
import { useLanguage } from "@/lib/i18n";

interface MeetingDefaultsTabProps {
  settings: AppSettings;
  onChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  systemSettings?: Record<string, string>;
  onSystemSettingChange?: (key: string, value: string) => void;
  isAdmin?: boolean;
}

const DURATION_PRESETS = [
  { value: 15, label: "15 min", description: "Quick standup & sync" },
  { value: 30, label: "30 min", description: "Standard meeting (Default)" },
  { value: 45, label: "45 min", description: "In-depth review" },
  { value: 60, label: "60 min", description: "Comprehensive briefing" },
  { value: 90, label: "90 min", description: "Executive workshop" },
];

const BUFFER_PRESETS = [
  { value: 0, label: "No Buffer", description: "Back-to-back room scheduling" },
  { value: 5, label: "5 minutes", description: "Recommended for quick turnaround" },
  { value: 10, label: "10 minutes", description: "Standard room reset & sanitation" },
  { value: 15, label: "15 minutes", description: "Large boardroom AV teardown" },
];

const SUGGESTED_EQUIPMENT = [
  "Projector",
  "Whiteboard & Markers",
  "Conference Speakerphone",
  "4K Video Bar",
  "HDMI & USB-C Adapters",
  "Wireless Presentation Clicker",
];

export function MeetingDefaultsTab({
  settings,
  onChange,
  systemSettings = {},
  onSystemSettingChange,
  isAdmin = false,
}: MeetingDefaultsTabProps) {
  const { t } = useLanguage();
  const [customMaterialInput, setCustomMaterialInput] = useState("");

  const durationPresets = [
    { value: 15, label: t("settings.meetings.dur15"), description: t("settings.meetings.dur15Desc") },
    { value: 30, label: t("settings.meetings.dur30"), description: t("settings.meetings.dur30Desc") },
    { value: 45, label: t("settings.meetings.dur45"), description: t("settings.meetings.dur45Desc") },
    { value: 60, label: t("settings.meetings.dur60"), description: t("settings.meetings.dur60Desc") },
    { value: 90, label: t("settings.meetings.dur90"), description: t("settings.meetings.dur90Desc") },
  ];

  const bufferPresets = [
    { value: 0, label: t("settings.meetings.buf0"), description: t("settings.meetings.buf0Desc") },
    { value: 5, label: t("settings.meetings.buf5"), description: t("settings.meetings.buf5Desc") },
    { value: 10, label: t("settings.meetings.buf10"), description: t("settings.meetings.buf10Desc") },
    { value: 15, label: t("settings.meetings.buf15"), description: t("settings.meetings.buf15Desc") },
  ];

  const currentDuration = systemSettings["scheduling.default_duration_min"]
    ? Number(systemSettings["scheduling.default_duration_min"])
    : settings.defaultDurationMinutes;

  const currentBuffer = systemSettings["scheduling.room_buffer_min"]
    ? Number(systemSettings["scheduling.room_buffer_min"])
    : settings.bufferTimeMinutes;

  const handleDurationChange = (val: number) => {
    onChange("defaultDurationMinutes", val);
    onSystemSettingChange?.("scheduling.default_duration_min", String(val));
  };

  const handleBufferChange = (val: number) => {
    onChange("bufferTimeMinutes", val);
    onSystemSettingChange?.("scheduling.room_buffer_min", String(val));
  };

  const toggleMaterial = (item: string) => {
    const current = settings.defaultMaterials || [];
    if (current.includes(item)) {
      onChange(
        "defaultMaterials",
        current.filter((m) => m !== item)
      );
    } else {
      onChange("defaultMaterials", [...current, item]);
    }
  };

  const addCustomMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customMaterialInput.trim();
    if (!trimmed) return;
    const current = settings.defaultMaterials || [];
    if (!current.includes(trimmed)) {
      onChange("defaultMaterials", [...current, trimmed]);
    }
    setCustomMaterialInput("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div>
        <h3 className="text-sm font-bold text-slate-900 tracking-tight">
          {t("settings.meetings.title")}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {t("settings.meetings.desc")}
        </p>
      </div>

      {/* Default Duration Selector */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <Clock className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold">{t("settings.meetings.defaultDuration")}</h4>
        </div>
        <p className="text-[11px] text-slate-500">
          {t("settings.meetings.defaultDurationDesc")}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {durationPresets.map((preset) => {
            const isSelected = currentDuration === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                disabled={!isAdmin}
                onClick={() => isAdmin && handleDurationChange(preset.value)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  !isAdmin ? "cursor-not-allowed opacity-70" : "cursor-pointer"
                } ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/10 shadow-xs"
                    : "border-slate-200/90 bg-slate-50/40 hover:bg-slate-100/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? "text-indigo-900" : "text-slate-800"
                    }`}
                  >
                    {preset.label}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Safety Buffer Time */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <CalendarClock className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold">{t("settings.meetings.bufferTitle")}</h4>
        </div>
        <p className="text-[11px] text-slate-500">
          {t("settings.meetings.bufferDesc")}
          {!isAdmin && t("settings.meetings.adminControlled")}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {bufferPresets.map((preset) => {
            const isSelected = currentBuffer === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                disabled={!isAdmin}
                onClick={() => isAdmin && handleBufferChange(preset.value)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  !isAdmin ? "cursor-not-allowed opacity-70" : "cursor-pointer"
                } ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/10 shadow-xs"
                    : "border-slate-200/90 bg-slate-50/40 hover:bg-slate-100/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? "text-indigo-900" : "text-slate-800"
                    }`}
                  >
                    {preset.label}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pre-Selected Equipment & Materials */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900">
            <Boxes className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold">{t("settings.meetings.amenitiesTitle")}</h4>
          </div>
          <span className="text-[11px] text-slate-400">
            {t("settings.meetings.selectedCount", { count: (settings.defaultMaterials || []).length })}
          </span>
        </div>

        <p className="text-[11px] text-slate-500">
          {t("settings.meetings.amenitiesDesc")}
        </p>

        {/* Suggested Equipment Tags */}
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_EQUIPMENT.map((item) => {
            const isChecked = (settings.defaultMaterials || []).includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleMaterial(item)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  isChecked
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {isChecked ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>{item}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Item Form */}
        <form onSubmit={addCustomMaterial} className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder={t("settings.meetings.customPlaceholder")}
            value={customMaterialInput}
            onChange={(e) => setCustomMaterialInput(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!customMaterialInput.trim()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t("settings.meetings.addItem")}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
