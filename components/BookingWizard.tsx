"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Wrench,
  Check,
  ChevronRight,
  ChevronLeft,
  X,
  Repeat,
  Sparkles,
  Video,
  Globe,
  Lock,
  Search,
} from "lucide-react";
import {
  api,
  formatLocalDate,
  Room,
  RoomAvailability,
  Material,
  Staff,
  User,
  MeetingCreateRequest,
  RecurringMeetingCreateRequest,
  RecurringPreviewResponse,
  RecurrenceType,
  MeetingTemplate,
  SuggestedSlot,
} from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

interface BookingWizardProps {
  currentUser: User | null;
  onSuccess: () => void;
  onCancel: () => void;
  initialRoomId?: number;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  variant?: "page" | "drawer";
}

export function BookingWizard({
  currentUser,
  onSuccess,
  onCancel,
  initialRoomId,
  initialDate,
  initialStartTime,
  initialEndTime,
  variant = "page",
}: BookingWizardProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [showFindTimePanel, setShowFindTimePanel] = useState(false);
  const [attendeeSearch, setAttendeeSearch] = useState("");
  const bodyScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  // Form State
  const [title, setTitle] = useState("");
  const [purpose, setPurpose] = useState("");
  const [organizerId, setOrganizerId] = useState<number>(currentUser?.userId || 2);
  const [date, setDate] = useState(
    initialDate || formatLocalDate(new Date())
  );
  const [startTime, setStartTime] = useState(initialStartTime || "10:00");
  const [endTime, setEndTime] = useState(initialEndTime || "11:00");
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(initialRoomId || null);

  // Logistics state
  const [selectedMaterials, setSelectedMaterials] = useState<Record<number, number>>({});
  const [selectedStaff, setSelectedStaff] = useState<Record<number, string>>({});
  const [selectedAttendees, setSelectedAttendees] = useState<number[]>([]);

  // Remote data state
  const [rooms, setRooms] = useState<Room[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [availableStaff, setAvailableStaff] = useState<Staff[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [templates, setTemplates] = useState<MeetingTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [suggestedSlots, setSuggestedSlots] = useState<SuggestedSlot[]>([]);
  const [findingSlots, setFindingSlots] = useState(false);
  const [siteFilter, setSiteFilter] = useState<string>("ALL");
  const [requireWheelchair, setRequireWheelchair] = useState(false);
  const [requireHearingLoop, setRequireHearingLoop] = useState(false);
  const [requireBraille, setRequireBraille] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isHybrid, setIsHybrid] = useState(false);
  const [videoProvider, setVideoProvider] = useState<"ZOOM" | "TEAMS" | "GOOGLE_MEET">("ZOOM");
  const [meetingLink, setMeetingLink] = useState("");
  const [roomAvailabilities, setRoomAvailabilities] = useState<Record<number, RoomAvailability>>({});
  const [checkingRooms, setCheckingRooms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Dynamic Corporate Policy State from Backend System Settings
  const [policies, setPolicies] = useState<{
    operatingHoursStart: string;
    operatingHoursEnd: string;
    maxAdvanceDays: number;
    allowWeekend: boolean;
    defaultDurationMin: number;
    approvalThresholdCapacity: number;
  }>({
    operatingHoursStart: "08:00",
    operatingHoursEnd: "18:00",
    maxAdvanceDays: 60,
    allowWeekend: false,
    defaultDurationMin: 30,
    approvalThresholdCapacity: 20,
  });

  // Recurring Meeting Engine State
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>("WEEKLY");
  const [repeatInterval, setRepeatInterval] = useState(1);
  const [selectedDaysOfWeek, setSelectedDaysOfWeek] = useState<string[]>([]);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
  const [occurrencesCount, setOccurrencesCount] = useState<number>(4);
  const [skipConflictedDates, setSkipConflictedDates] = useState(true);
  const [recurrencePreview, setRecurrencePreview] = useState<RecurringPreviewResponse | null>(null);
  const [checkingRecurrence, setCheckingRecurrence] = useState(false);

  // Initial Data Load
  useEffect(() => {
    Promise.all([
      api.rooms.getAll().catch(() => []),
      api.materials.getAll().catch(() => []),
      api.users.getAll().catch(() => []),
      api.systemSettings.getPublic().catch(() => []),
      api.templates.getAll().catch(() => []),
    ]).then(([roomsData, materialsData, usersData, settingsData, templatesData]) => {
      setRooms(roomsData);
      setMaterials(materialsData);
      setUsers(usersData);
      setTemplates(templatesData || []);
      if (initialRoomId) setSelectedRoomId(initialRoomId);
      if (currentUser?.userId) setOrganizerId(currentUser.userId);

      if (Array.isArray(settingsData) && settingsData.length > 0) {
        const map: Record<string, string> = {};
        settingsData.forEach((s) => {
          map[s.settingKey] = s.settingValue;
        });
        const opStart = map["booking.operating_hours_start"] || "08:00";
        const opEnd = map["booking.operating_hours_end"] || "18:00";
        const maxDays = parseInt(map["booking.max_advance_days"] || "60", 10);
        const allowWk = map["booking.allow_weekend_booking"] === "true";
        const defDur = parseInt(map["scheduling.default_duration_min"] || "30", 10);
        const thresholdCap = parseInt(map["booking.approval_threshold_capacity"] || "20", 10);

        setPolicies({
          operatingHoursStart: opStart,
          operatingHoursEnd: opEnd,
          maxAdvanceDays: maxDays,
          allowWeekend: allowWk,
          defaultDurationMin: defDur,
          approvalThresholdCapacity: thresholdCap,
        });

        // If no initial custom start time passed, seed with operating hours start
        if (!initialStartTime) {
          setStartTime(opStart);
          if (!initialEndTime) {
            const [h, m] = opStart.split(":").map(Number);
            const total = h * 60 + m + defDur;
            const endH = Math.floor(total / 60);
            const endM = total % 60;
            setEndTime(`${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`);
          }
        }
      }
    });
  }, [initialRoomId, currentUser, initialStartTime, initialEndTime]);

  // Synchronize state when slot booking initial props change
  useEffect(() => {
    if (initialDate) setDate(initialDate);
    if (initialStartTime) setStartTime(initialStartTime);
    if (initialEndTime) setEndTime(initialEndTime);
    if (initialRoomId) setSelectedRoomId(initialRoomId);
  }, [initialDate, initialStartTime, initialEndTime, initialRoomId]);

  const applyTemplate = (tpl: MeetingTemplate) => {
    setSelectedTemplateId(tpl.templateId);
    setTitle(tpl.name);
    if (tpl.defaultPurpose) {
      setPurpose(
        tpl.defaultAgendaItems
          ? `${tpl.defaultPurpose}\n\nAgenda:\n${tpl.defaultAgendaItems}`
          : tpl.defaultPurpose
      );
    }
    if (startTime && tpl.defaultDurationMinutes) {
      const [h, m] = startTime.split(":").map(Number);
      const total = h * 60 + m + tpl.defaultDurationMinutes;
      const endH = Math.min(23, Math.floor(total / 60));
      const endM = total % 60;
      setEndTime(`${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`);
    }
    if (tpl.defaultMaterialNames) {
      const names = tpl.defaultMaterialNames.split(",").map((s) => s.trim().toLowerCase());
      const preselected: Record<number, number> = {};
      materials.forEach((mat) => {
        if (names.some((n) => mat.name.toLowerCase().includes(n)) && mat.quantityAvailable > 0) {
          preselected[mat.materialId] = 1;
        }
      });
      setSelectedMaterials(preselected);
    }
    toast.success(t("booking.toastTemplateApplied"), t("booking.toastTemplateLoaded", { name: tpl.name }));
  };

  const handleFindBestSlots = async () => {
    if (!date) return;
    setFindingSlots(true);
    try {
      const slots = await api.scheduling.findATime({
        date,
        durationMinutes: policies.defaultDurationMin || 30,
        minCapacity: Math.max(1, selectedAttendees.length),
        attendeeIds: selectedAttendees,
      });
      setSuggestedSlots(slots || []);
      if (!slots || slots.length === 0) {
        toast.info(t("booking.toastNoSlots"), t("booking.toastNoSlotsDesc"));
      }
    } catch {
      toast.error(t("booking.toastFinderError"), t("booking.toastFinderErrorDesc"));
    } finally {
      setFindingSlots(false);
    }
  };

  const applySuggestedSlot = (slot: SuggestedSlot) => {
    setDate(slot.startTime.slice(0, 10));
    setStartTime(slot.startTime.slice(11, 16));
    setEndTime(slot.endTime.slice(11, 16));
    setSelectedRoomId(slot.recommendedRoomId);
    toast.success(
      t("booking.toastSlotApplied"),
      t("booking.toastSlotAppliedDesc", {
        room: slot.recommendedRoomName,
        start: slot.startTime.slice(11, 16),
        end: slot.endTime.slice(11, 16),
      })
    );
  };

  const handleJoinWaitlist = async (room: Room) => {
    const { startIso, endIso } = getIsoTimestamps();
    try {
      await api.waitlist.join({
        roomId: room.roomId,
        title: title.trim() || `Waitlist: ${room.name}`,
        purpose: purpose.trim() || undefined,
        startTime: startIso,
        endTime: endIso,
      });
      toast.success(t("booking.toastWaitlistJoined"), t("booking.toastWaitlistJoinedDesc", { room: room.name }));
    } catch {
      toast.error(t("booking.toastWaitlistFailed"), t("booking.toastWaitlistFailedDesc"));
    }
  };

  // ISO Dates Helper
  const getIsoTimestamps = () => {
    const startIso = `${date}T${startTime}:00`;
    const endIso = `${date}T${endTime}:00`;
    return { startIso, endIso };
  };

  // Re-check room availabilities & available staff whenever date/time changes
  useEffect(() => {
    if (!date || !startTime || !endTime) return;
    const { startIso, endIso } = getIsoTimestamps();

    if (new Date(startIso) >= new Date(endIso)) return;

    setCheckingRooms(true);
    Promise.all([
      ...rooms.map(async (r) => {
        try {
          const avail = await api.rooms.checkAvailability(r.roomId, startIso, endIso);
          return { roomId: r.roomId, avail };
        } catch {
          return {
            roomId: r.roomId,
            avail: {
              roomId: r.roomId,
              name: r.name,
              location: r.location,
              capacity: r.capacity,
              status: r.status,
              available: false,
              conflictReason: "Unable to verify availability with backend API",
            } as RoomAvailability,
          };
        }
      }),
      api.staff.getAvailable(startIso, endIso).catch(() => []),
    ]).then((results) => {
      const staffList = results.pop() as Staff[];
      setAvailableStaff(staffList || []);

      const availMap: Record<number, RoomAvailability> = {};
      (results as { roomId: number; avail: RoomAvailability }[]).forEach((res) => {
        availMap[res.roomId] = res.avail;
      });
      setRoomAvailabilities(availMap);
      setCheckingRooms(false);
    });
  }, [date, startTime, endTime, rooms.length]);

  // Policy validation helpers (local timezone)
  const todayStr = useMemo(() => formatLocalDate(new Date()), []);
  const maxDateStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + (policies.maxAdvanceDays || 60));
    return formatLocalDate(d);
  }, [policies.maxAdvanceDays]);

  const isSelectedDateWeekend = useMemo(() => {
    if (!date) return false;
    const parts = date.split("-").map(Number);
    if (parts.length < 3) return false;
    const day = new Date(parts[0], parts[1] - 1, parts[2]).getDay();
    return day === 0 || day === 6;
  }, [date]);

  // Step 1 Validation
  const validateStep1 = () => {
    if (currentUser?.bookingAccess === "VIEW_ONLY") {
      toast.error(t("booking.toastRestricted"), t("booking.toastRestrictedDesc"));
      return false;
    }
    if (!title.trim()) {
      toast.error(t("booking.toastTitleReq"), t("booking.toastTitleReqDesc"));
      return false;
    }
    if (!date) {
      toast.error(t("booking.toastDateReq"), t("booking.toastDateReqDesc"));
      return false;
    }
    if (date < todayStr) {
      toast.error(t("booking.toastDatePast"), t("booking.toastDatePastDesc"));
      return false;
    }
    if (date > maxDateStr) {
      toast.error(
        t("booking.toastWindowExceeded"),
        t("booking.toastWindowExceededDesc", { days: policies.maxAdvanceDays })
      );
      return false;
    }
    if (isSelectedDateWeekend && !policies.allowWeekend) {
      toast.error(
        t("booking.toastWeekendRestricted"),
        t("booking.toastWeekendRestrictedDesc")
      );
      return false;
    }
    const { startIso, endIso } = getIsoTimestamps();
    if (new Date(startIso) < new Date()) {
      toast.error(t("booking.toastStartPast"), t("booking.toastStartPastDesc"));
      return false;
    }
    if (new Date(startIso) >= new Date(endIso)) {
      toast.error(t("booking.toastInvalidTimes"), t("booking.toastInvalidTimesDesc"));
      return false;
    }
    if (startTime < policies.operatingHoursStart) {
      toast.error(
        t("booking.toastOutsideHours"),
        t("booking.toastOpensAt", { time: policies.operatingHoursStart })
      );
      return false;
    }
    if (endTime > policies.operatingHoursEnd) {
      toast.error(
        t("booking.toastOutsideHours"),
        t("booking.toastClosesAt", { time: policies.operatingHoursEnd })
      );
      return false;
    }
    return true;
  };

  // Step 2 Validation (Room)
  const validateStep2 = () => {
    if (!selectedRoomId) {
      toast.error(t("booking.toastSelectRoom"), t("booking.toastSelectRoomDesc"));
      return false;
    }
    const avail = roomAvailabilities[selectedRoomId];
    if (avail && !avail.available) {
      toast.error(t("booking.toastRoomConflict"), avail.conflictReason || t("booking.toastRoomConflictDesc"));
      return false;
    }
    return true;
  };

  const handlePreviewRecurrence = async (roomIdToUse = selectedRoomId) => {
    if (!roomIdToUse) {
      toast.warning(t("booking.toastRoomRequired"), t("booking.toastRoomRequiredDesc"));
      return;
    }
    const { startIso, endIso } = getIsoTimestamps();
    setCheckingRecurrence(true);
    try {
      const preview = await api.meetings.previewRecurring({
        title: title || "Scheduled Series",
        organizerId,
        roomId: roomIdToUse,
        startTime: startIso,
        endTime: endIso,
        recurrenceType,
        repeatInterval,
        daysOfWeek: selectedDaysOfWeek.join(","),
        endDate: recurrenceEndDate || undefined,
        occurrencesCount: occurrencesCount || undefined,
        skipConflictedDates,
      });
      setRecurrencePreview(preview);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      toast.error(t("booking.toastPreviewFailed"), errorObj?.message || t("booking.toastPreviewFailedDesc"));
    } finally {
      setCheckingRecurrence(false);
    }
  };

  // Final Submission
  const handleSubmit = async () => {
    if (!selectedRoomId) return;
    const { startIso, endIso } = getIsoTimestamps();

    const payload: MeetingCreateRequest = {
      title,
      purpose,
      organizerId,
      roomId: selectedRoomId,
      startTime: startIso,
      endTime: endIso,
      isHybrid,
      videoProvider: isHybrid ? videoProvider : undefined,
      meetingLink: isHybrid && meetingLink.trim() ? meetingLink.trim() : undefined,
      isPrivate,
      attendeeIds: selectedAttendees,
      materials: Object.entries(selectedMaterials)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ materialId: Number(id), quantityRequested: qty })),
      staffAssignments: Object.entries(selectedStaff).map(([id, role]) => ({
        staffId: Number(id),
        assignedRole: role,
      })),
    };

    setSubmitting(true);
    try {
      if (isRecurring) {
        const recurringPayload: RecurringMeetingCreateRequest = {
          ...payload,
          recurrenceType,
          repeatInterval,
          daysOfWeek: selectedDaysOfWeek.join(","),
          endDate: recurrenceEndDate || undefined,
          occurrencesCount,
          skipConflictedDates,
        };
        const series = await api.meetings.createRecurring(recurringPayload);
        toast.success(
          t("booking.toastSeriesConfirmed"),
          t("booking.toastSeriesConfirmedDesc", { count: series.length })
        );
      } else {
        const result = await api.meetings.create(payload);
        if (result.status === "PENDING") {
          toast.warning(
            t("booking.toastPendingApproval"),
            t("booking.toastPendingApprovalDesc")
          );
        } else {
          toast.success(t("booking.toastMeetingConfirmed"), t("booking.toastMeetingConfirmedDesc"));
        }
      }
      onSuccess();
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      toast.error(t("booking.toastBookingFailed"), errorObj?.message || t("booking.toastBookingFailedDesc"));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedRoom = rooms.find((r) => r.roomId === selectedRoomId);

  const durationMinutes = useMemo(() => {
    if (!startTime || !endTime) return 0;
    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);
    return eh * 60 + em - (sh * 60 + sm);
  }, [startTime, endTime]);

  const applyDuration = (minutes: number) => {
    if (!startTime) return;
    const [h, m] = startTime.split(":").map(Number);
    const [maxH, maxM] = policies.operatingHoursEnd.split(":").map(Number);
    const maxTotal = maxH * 60 + maxM;
    const target = Math.min(maxTotal, h * 60 + m + minutes);
    const endH = Math.floor(target / 60);
    const endM = target % 60;
    setEndTime(`${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`);
  };

  const filteredRooms = useMemo(() => {
    return rooms
      .filter((r) => siteFilter === "ALL" || (r.siteName || "HQ Campus") === siteFilter)
      .filter((r) => !requireWheelchair || r.wheelchairAccessible !== false)
      .filter((r) => !requireHearingLoop || Boolean(r.hearingLoop))
      .filter((r) => !requireBraille || Boolean(r.brailleSignage));
  }, [rooms, siteFilter, requireWheelchair, requireHearingLoop, requireBraille]);

  const filteredUsers = useMemo(() => {
    const q = attendeeSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.departmentName && u.departmentName.toLowerCase().includes(q))
    );
  }, [users, attendeeSearch]);

  const uniqueSites = useMemo(
    () => Array.from(new Set(rooms.map((r) => r.siteName || "HQ Campus"))),
    [rooms]
  );

  const selectedOrganizer = users.find((u) => u.userId === organizerId) || currentUser;

  const wizardSteps: { num: 1 | 2 | 3 | 4; label: string; shortLabel: string }[] = [
    { num: 1, label: t("booking.step1Label"), shortLabel: t("booking.step1Short") },
    { num: 2, label: t("booking.step2Label"), shortLabel: t("booking.step2Short") },
    { num: 3, label: t("booking.step3Label"), shortLabel: t("booking.step3Short") },
    { num: 4, label: t("booking.step4Label"), shortLabel: t("booking.step4Short") },
  ];

  const handlePrimaryAction = () => {
    if (currentStep === 1) {
      if (validateStep1()) setCurrentStep(2);
    } else if (currentStep === 2) {
      if (validateStep2()) setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    } else {
      handleSubmit();
    }
  };

  const handleSecondaryAction = () => {
    if (currentStep === 1) {
      onCancel();
    } else {
      setCurrentStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : 1));
    }
  };

  const isDrawer = variant === "drawer";

  return (
    <div
      className={
        isDrawer
          ? "h-full flex flex-col bg-white dark:bg-[#0f172a]"
          : "max-w-4xl mx-auto rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col animate-in fade-in duration-200"
      }
    >
      {/* PINNED TOP HEADER + STEP BAR */}
      <div className="shrink-0 px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-[#0f172a]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                {t("booking.scheduleTitle")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {date} &bull; {startTime}–{endTime}
                {selectedRoom ? ` • ${selectedRoom.name}` : ""}
                {isRecurring ? ` • ${t("booking.seriesSummary", { count: occurrencesCount })}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={t("common.close")}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Clean Segmented 4-Step Bar */}
        <div className="grid grid-cols-4 gap-1.5 mt-4">
          {wizardSteps.map((step) => {
            const isActive = currentStep === step.num;
            const isCompleted = currentStep > step.num;
            const canJumpBack = isCompleted;
            return (
              <button
                key={step.num}
                type="button"
                disabled={!canJumpBack}
                onClick={() => {
                  if (canJumpBack) setCurrentStep(step.num);
                }}
                className={`flex items-center justify-center sm:justify-start gap-2 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                    : isCompleted
                    ? "bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
                    : "bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-default"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {isCompleted ? <Check className="w-3 h-3" /> : step.num}
                </span>
                <span className="truncate hidden sm:inline">{step.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SCROLLABLE BODY */}
      <div
        ref={bodyScrollRef}
        className={`flex-1 overflow-y-auto px-6 py-5 space-y-5 ${
          isDrawer ? "" : "min-h-[420px]"
        }`}
      >
        {/* STEP 1: Details & Time */}
        {currentStep === 1 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            {/* Compact Templates Strip */}
            {templates.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-indigo-500" />
                  {t("booking.quickTemplates")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {templates.map((tpl) => {
                    const active = selectedTemplateId === tpl.templateId;
                    return (
                      <button
                        key={tpl.templateId}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className={`px-2.5 py-1 rounded-full border text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1 ${
                          active
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                            : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700"
                        }`}
                      >
                        <span>{tpl.name}</span>
                        <span className={active ? "text-indigo-200" : "text-slate-400"}>
                          {tpl.defaultDurationMinutes}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Core Meeting Info */}
            <div className="space-y-4">
              <Input
                label={t("booking.meetingTitle")}
                placeholder={t("booking.titlePlaceholder")}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <Textarea
                label={t("booking.agendaNotes")}
                placeholder={t("booking.agendaPlaceholder")}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                rows={2}
              />
            </div>

            {/* Compact Date & Time Window Card */}
            <div className="rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label={t("booking.date")}
                  type="date"
                  min={todayStr}
                  max={maxDateStr}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />

                <Input
                  label={t("booking.startTime")}
                  type="time"
                  value={startTime}
                  min={policies.operatingHoursStart}
                  max={policies.operatingHoursEnd}
                  onChange={(e) => {
                    const newStart = e.target.value;
                    setStartTime(newStart);
                    if (newStart && (!endTime || endTime <= newStart)) {
                      const [h, m] = newStart.split(":").map(Number);
                      const total = h * 60 + m + (policies.defaultDurationMin || 30);
                      const endH = Math.floor(total / 60);
                      const endM = total % 60;
                      const calculatedEnd = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
                      if (calculatedEnd <= policies.operatingHoursEnd) {
                        setEndTime(calculatedEnd);
                      }
                    }
                  }}
                  required
                />

                <Input
                  label={t("booking.endTime")}
                  type="time"
                  value={endTime}
                  min={policies.operatingHoursStart}
                  max={policies.operatingHoursEnd}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t("booking.hoursSummary", {
                    start: policies.operatingHoursStart,
                    end: policies.operatingHoursEnd,
                    days: policies.maxAdvanceDays,
                  })}
                  {!policies.allowWeekend ? ` • ${t("booking.weekdaysOnly")}` : ""}
                </span>

                <div className="flex items-center gap-1">
                  {[
                    { label: t("booking.dur30m"), mins: 30 },
                    { label: t("booking.dur1h"), mins: 60 },
                    { label: t("booking.dur90m"), mins: 90 },
                  ].map((preset) => (
                    <button
                      key={preset.mins}
                      type="button"
                      onClick={() => applyDuration(preset.mins)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        durationMinutes === preset.mins
                          ? "bg-indigo-600 text-white"
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {isSelectedDateWeekend && !policies.allowWeekend && (
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{t("booking.weekendRestrictedBanner")}</span>
                </div>
              )}
            </div>

            {/* Organizer (Select for Admin, sleek inline caption for non-Admin) */}
            {currentUser?.role === "ADMIN" ? (
              <Select
                label={t("booking.meetingOrganizer")}
                value={organizerId}
                onChange={(e) => setOrganizerId(Number(e.target.value))}
                required
              >
                {users.map((u) => (
                  <option key={u.userId} value={u.userId}>
                    {u.name} ({t(`role.${u.role}`, u.role)})
                  </option>
                ))}
              </Select>
            ) : (
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>
                  {t("booking.bookingAs")}{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {currentUser ? currentUser.name : t("booking.currentUser")}
                  </strong>
                  {currentUser?.role ? ` (${t(`role.${currentUser.role}`, currentUser.role)})` : ""}
                </span>
              </div>
            )}

            {/* Optional Features Pill Bar (keeps Step 1 short & uncluttered) */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                {t("booking.optionalEnhancements")}
              </span>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextOpen = !showFindTimePanel;
                    setShowFindTimePanel(nextOpen);
                    if (nextOpen && suggestedSlots.length === 0) {
                      handleFindBestSlots();
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    showFindTimePanel
                      ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  {t("booking.findATime")}
                </button>

                <button
                  type="button"
                  onClick={() => setIsHybrid((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isHybrid
                      ? "bg-sky-50 dark:bg-sky-950/50 border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-sky-500" />
                  {t("booking.hybridVideo")}
                  {isHybrid && <Check className="w-3 h-3" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsRecurring((prev) => {
                      const next = !prev;
                      if (!next) setRecurrencePreview(null);
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isRecurring
                      ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5 text-indigo-500" />
                  {t("booking.recurring")}
                  {isRecurring && <Check className="w-3 h-3" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsPrivate((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isPrivate
                      ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  {t("booking.confidential")}
                  {isPrivate && <Check className="w-3 h-3" />}
                </button>
              </div>

              {/* Confidential inline indicator */}
              {isPrivate && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-300 animate-in fade-in duration-150">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("booking.confidentialNotice")}</span>
                </div>
              )}

              {/* Expandable Find-a-Time Panel */}
              {showFindTimePanel && (
                <div className="p-3.5 rounded-xl border border-emerald-200/90 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2.5 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      {t("booking.smartSlotTitle", { date })}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleFindBestSlots}
                      isLoading={findingSlots}
                      className="h-7 text-[11px] bg-white dark:bg-slate-900 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300"
                    >
                      {t("booking.refreshSlots")}
                    </Button>
                  </div>
                  {suggestedSlots.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedSlots.slice(0, 6).map((slot, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => applySuggestedSlot(slot)}
                          className="px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-left text-[11px] cursor-pointer transition-colors"
                        >
                          <span className="font-bold text-emerald-700 dark:text-emerald-300">
                            {slot.startTime.slice(11, 16)}–{slot.endTime.slice(11, 16)}
                          </span>
                          <span className="text-slate-600 dark:text-slate-400 ml-1.5">
                            &bull; {slot.recommendedRoomName}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    !findingSlots && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t("booking.refreshSlotsHint", { date })}
                      </p>
                    )
                  )}
                </div>
              )}

              {/* Expandable Hybrid Video Panel */}
              {isHybrid && (
                <div className="p-3.5 rounded-xl border border-sky-200/90 dark:border-sky-800/70 bg-sky-50/40 dark:bg-sky-950/20 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-200">
                  <Select
                    label={t("booking.videoProvider")}
                    value={videoProvider}
                    onChange={(e) =>
                      setVideoProvider(e.target.value as "ZOOM" | "TEAMS" | "GOOGLE_MEET")
                    }
                  >
                    <option value="ZOOM">{t("booking.providerZoom")}</option>
                    <option value="TEAMS">{t("booking.providerTeams")}</option>
                    <option value="GOOGLE_MEET">{t("booking.providerMeet")}</option>
                  </Select>
                  <div className="sm:col-span-2">
                    <Input
                      label={t("booking.joinUrlOptional")}
                      type="url"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder={t("booking.joinUrlPlaceholder")}
                    />
                  </div>
                </div>
              )}

              {/* Expandable Recurring Series Panel */}
              {isRecurring && (
                <div className="p-3.5 rounded-xl border border-indigo-200/90 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                        {t("booking.frequency")}
                      </label>
                      <select
                        value={recurrenceType}
                        onChange={(e) => setRecurrenceType(e.target.value as RecurrenceType)}
                        className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-800 dark:text-slate-200 font-medium focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="DAILY">{t("booking.freqDaily")}</option>
                        <option value="WEEKLY">{t("booking.freqWeekly")}</option>
                        <option value="BI_WEEKLY">{t("booking.freqBiWeekly")}</option>
                        <option value="MONTHLY">{t("booking.freqMonthly")}</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                        {t("booking.repeatEvery")}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={repeatInterval}
                          onChange={(e) => setRepeatInterval(Math.max(1, Number(e.target.value)))}
                          className="w-16 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-800 dark:text-slate-200 font-medium focus:ring-2 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {recurrenceType === "DAILY"
                            ? t("booking.unitDays")
                            : recurrenceType === "MONTHLY"
                            ? t("booking.unitMonths")
                            : t("booking.unitWeeks")}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                        {t("booking.totalSessions")}
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={30}
                        value={occurrencesCount}
                        onChange={(e) => setOccurrencesCount(Math.max(2, Number(e.target.value)))}
                        className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-800 dark:text-slate-200 font-medium focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {recurrenceType === "WEEKLY" && (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
                        {t("booking.daysOfWeek")}
                      </label>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[
                          "MONDAY",
                          "TUESDAY",
                          "WEDNESDAY",
                          "THURSDAY",
                          "FRIDAY",
                          "SATURDAY",
                          "SUNDAY",
                        ].map((d) => {
                          const isWeekendDay = d === "SATURDAY" || d === "SUNDAY";
                          if (isWeekendDay && !policies.allowWeekend) return null;
                          const isSelected = selectedDaysOfWeek.includes(d);
                          return (
                            <button
                              key={d}
                              type="button"
                              onClick={() => {
                                setSelectedDaysOfWeek((prev) =>
                                  prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                                );
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                                isSelected
                                  ? "bg-indigo-600 text-white border-indigo-600"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {t(`booking.day${d}`, d.slice(0, 3))}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={skipConflictedDates}
                      onChange={(e) => setSkipConflictedDates(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{t("booking.skipConflicted")}</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Room Selection with Live Conflict Check */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("booking.realtimeAvailability")}{" "}
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {date} ({startTime}–{endTime})
                </span>
              </p>
              {checkingRooms && (
                <span className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 animate-spin" />
                  {t("booking.checkingAvailability")}
                </span>
              )}
            </div>

            {/* Compact Filter Pills (Sites + Accessibility) */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {uniqueSites.length > 1 && (
                <>
                  <Globe className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
                  {["ALL", ...uniqueSites].map((site) => (
                    <button
                      key={site}
                      type="button"
                      onClick={() => setSiteFilter(site)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                        siteFilter === site
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {site === "ALL" ? t("booking.allSites") : site}
                    </button>
                  ))}
                  <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
                </>
              )}

              {[
                { key: "wheelchair", label: t("booking.wheelchair"), active: requireWheelchair, toggle: () => setRequireWheelchair((v) => !v) },
                { key: "hearingLoop", label: t("booking.hearingLoop"), active: requireHearingLoop, toggle: () => setRequireHearingLoop((v) => !v) },
                { key: "braille", label: t("booking.braille"), active: requireBraille, toggle: () => setRequireBraille((v) => !v) },
              ].map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={filter.toggle}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                    filter.active
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {filteredRooms.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("booking.noRoomsMatch")}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("booking.noRoomsMatchDesc")}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSiteFilter("ALL");
                    setRequireWheelchair(false);
                    setRequireHearingLoop(false);
                    setRequireBraille(false);
                  }}
                >
                  {t("common.resetFilters")}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredRooms.map((room) => {
                  const avail = roomAvailabilities[room.roomId];
                  const isAvailable = avail ? avail.available : true;
                  const isSelected = selectedRoomId === room.roomId;
                  const isBoardroom = room.capacity >= policies.approvalThresholdCapacity;

                  return (
                    <div
                      key={room.roomId}
                      onClick={() => {
                        if (isAvailable) setSelectedRoomId(room.roomId);
                      }}
                      className={`relative p-4 rounded-xl border transition-all select-none ${
                        !isAvailable
                          ? "opacity-75 bg-slate-50 dark:bg-slate-900/50 border-rose-200 dark:border-rose-900/60 cursor-not-allowed"
                          : isSelected
                          ? "bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/20 cursor-pointer"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                            {room.name}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{room.location}</span>
                          </p>
                        </div>

                        <Badge variant={isAvailable ? "available" : "conflict"}>
                          {isAvailable ? t("status.AVAILABLE") : t("status.OCCUPIED")}
                        </Badge>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1 font-medium">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {t("booking.seats", { count: room.capacity })}
                        </span>

                        {isBoardroom ? (
                          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-200/80 dark:border-amber-800/70">
                            {t("booking.approvalReq")}
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200/80 dark:border-emerald-800/70">
                            {t("booking.autoConfirm")}
                          </span>
                        )}
                      </div>

                      {/* Conflict Notice + Waitlist Option */}
                      {!isAvailable && avail?.conflictReason && (
                        <div className="mt-2.5 p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 text-[11px] text-rose-800 dark:text-rose-300 space-y-1.5 font-medium">
                          <div className="flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                            <span>{avail.conflictReason}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJoinWaitlist(room);
                            }}
                            className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 text-[10px] font-bold cursor-pointer"
                          >
                            {t("booking.joinWaitlist")}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recurring Schedule Preview Inspection */}
            {isRecurring && selectedRoomId && (
              <div className="p-4 rounded-xl border border-indigo-200/90 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5 text-indigo-600" />
                      {t("booking.recurringCheckTitle")}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("booking.recurringCheckDesc", {
                        count: occurrencesCount,
                        room: rooms.find((r) => r.roomId === selectedRoomId)?.name || "",
                      })}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handlePreviewRecurrence(selectedRoomId)}
                    isLoading={checkingRecurrence}
                    className="bg-white dark:bg-slate-900 text-xs h-7.5 px-3 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                  >
                    {t("booking.verifyOccurrences")}
                  </Button>
                </div>

                {recurrencePreview && (
                  <div className="space-y-2 pt-2 border-t border-indigo-100 dark:border-indigo-900/60">
                    <div className="flex items-center gap-2.5 text-xs flex-wrap">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {t("booking.totalDates", { count: recurrencePreview.totalGenerated })}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-100/70 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full text-[11px]">
                        {t("booking.clearCount", { count: recurrencePreview.clearCount })}
                      </span>
                      {recurrencePreview.conflictCount > 0 && (
                        <span className="text-rose-700 dark:text-rose-300 font-semibold bg-rose-100/70 dark:bg-rose-950/60 px-2 py-0.5 rounded-full text-[11px]">
                          {t("booking.conflictsCount", { count: recurrencePreview.conflictCount })}
                        </span>
                      )}
                    </div>

                    <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      {recurrencePreview.slots.map((slot, idx) => (
                        <div
                          key={idx}
                          className={`p-2 px-3 flex items-center justify-between gap-2 ${
                            slot.isAvailable ? "" : "bg-rose-50/40 dark:bg-rose-950/20"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-slate-400">#{idx + 1}</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {new Date(slot.startTime).toLocaleDateString(undefined, {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                            <span className="text-slate-400 font-mono text-[11px]">
                              {slot.startTime.slice(11, 16)}–{slot.endTime.slice(11, 16)}
                            </span>
                          </div>
                          {slot.isAvailable ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                              <Check className="w-3 h-3" />
                              {t("status.AVAILABLE")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                              <AlertTriangle className="w-3 h-3" />
                              {slot.conflictReason || t("booking.conflict")}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Equipment, Staff & Attendees */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Section A: Materials */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-indigo-500" />
                  {t("booking.equipmentCatering")}
                </h4>
                <span className="text-[11px] text-slate-400">{t("common.optional")}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {materials.map((mat) => {
                  const currentQty = selectedMaterials[mat.materialId] || 0;
                  return (
                    <div
                      key={mat.materialId}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                        currentQty > 0
                          ? "bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800"
                          : "bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {mat.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t("booking.inStock", { count: mat.quantityAvailable })}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (currentQty > 0) {
                              setSelectedMaterials({
                                ...selectedMaterials,
                                [mat.materialId]: currentQty - 1,
                              });
                            }
                          }}
                          className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-slate-900 dark:text-white">
                          {currentQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (currentQty < mat.quantityAvailable) {
                              setSelectedMaterials({
                                ...selectedMaterials,
                                [mat.materialId]: currentQty + 1,
                              });
                            } else {
                              toast.warning(
                                t("booking.toastStockLimit"),
                                t("booking.toastStockLimitDesc", { count: mat.quantityAvailable })
                              );
                            }
                          }}
                          className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section B: Support Staff */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-violet-500" />
                  {t("booking.supportStaff")}
                </h4>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  onClick={async () => {
                    if (!date || !startTime || !endTime) return;
                    const start = `${date}T${startTime}:00`;
                    const end = `${date}T${endTime}:00`;
                    try {
                      const ranked = await api.staff.getRecommended(start, end);
                      if (ranked && ranked.length > 0) {
                        const pick = ranked[0];
                        setSelectedStaff({ ...selectedStaff, [pick.staffId]: pick.role });
                        toast.success(
                          t("booking.toastStaffSelected"),
                          t("booking.toastStaffSelectedDesc", {
                            name: pick.name,
                            hours: pick.weeklyAssignedHours ?? 0,
                          })
                        );
                      } else {
                        toast.warning(t("booking.toastNoStaff"), t("booking.toastNoStaffDesc"));
                      }
                    } catch {
                      toast.error(t("booking.toastBookingFailed"), t("booking.toastRecommendationFailed"));
                    }
                  }}
                >
                  {t("staff.recommended")}
                </Button>
              </div>

              {availableStaff.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                  {t("booking.noSupportAvailable")}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableStaff.map((staff) => {
                    const isAssigned = staff.staffId in selectedStaff;
                    return (
                      <div
                        key={staff.staffId}
                        className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                          isAssigned
                            ? "bg-violet-50/70 dark:bg-violet-950/30 border-violet-300 dark:border-violet-800"
                            : "bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {staff.name}
                            </p>
                            <Badge variant="neutral" withDot={false}>
                              {staff.role}
                            </Badge>
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                              {t("booking.hoursPerWeek", { hours: staff.weeklyAssignedHours ?? 0 })}
                            </span>
                          </div>
                          {(staff.skill || staff.certifications) && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                              {[staff.skill, staff.certifications].filter(Boolean).join(" • ")}
                            </p>
                          )}
                        </div>

                        <Button
                          size="sm"
                          variant={isAssigned ? "danger" : "outline"}
                          className="h-7 text-[11px] px-2.5 shrink-0"
                          onClick={() => {
                            if (isAssigned) {
                              const updated = { ...selectedStaff };
                              delete updated[staff.staffId];
                              setSelectedStaff(updated);
                            } else {
                              setSelectedStaff({
                                ...selectedStaff,
                                [staff.staffId]: staff.role,
                              });
                            }
                          }}
                        >
                          {isAssigned ? t("common.remove") : t("common.assign")}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section C: Invite Attendees */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  {t("booking.inviteAttendees")}
                </h4>
                {selectedRoom && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      selectedAttendees.length >= selectedRoom.capacity
                        ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {t("booking.seatsRatio", {
                      used: selectedAttendees.length,
                      total: selectedRoom.capacity,
                    })}
                  </span>
                )}
              </div>

              {users.length > 6 && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={attendeeSearch}
                    onChange={(e) => setAttendeeSearch(e.target.value)}
                    placeholder={t("booking.filterPeoplePlaceholder")}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {filteredUsers.map((u) => {
                  const isSelected = selectedAttendees.includes(u.userId);
                  return (
                    <button
                      key={u.userId}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedAttendees(selectedAttendees.filter((id) => id !== u.userId));
                        } else {
                          if (selectedRoom && selectedAttendees.length >= selectedRoom.capacity) {
                            toast.error(
                              t("booking.toastCapacityReached"),
                              t("booking.toastCapacityReachedDesc", {
                                room: selectedRoom.name,
                                capacity: selectedRoom.capacity,
                              })
                            );
                            return;
                          }
                          setSelectedAttendees([...selectedAttendees, u.userId]);
                        }
                      }}
                      className={`px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-semibold"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <span className="truncate">{u.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Review & Final Confirmation */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-3.5">
                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {title}
                  </h4>
                  {purpose && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line">
                      {purpose}
                    </p>
                  )}
                  {(isHybrid || isRecurring || isPrivate) && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {isHybrid && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                          <Video className="w-3 h-3" />
                          {videoProvider.replace("_", " ")}
                        </span>
                      )}
                      {isRecurring && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          <Repeat className="w-3 h-3" />
                          {recurrenceType} &bull; {t("booking.sessionsCount", { count: occurrencesCount })}
                        </span>
                      )}
                      {isPrivate && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                          <Lock className="w-3 h-3" />
                          {t("booking.confidential")}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="shrink-0">
                  {selectedRoom && selectedRoom.capacity >= policies.approvalThresholdCapacity ? (
                    <Badge variant="pending">{t("booking.requiresAdminApproval")}</Badge>
                  ) : (
                    <Badge variant="confirmed">{t("booking.autoConfirmed")}</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-0.5">{t("booking.dateTime")}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {date} ({startTime} – {endTime})
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-0.5">{t("booking.meetingRoom")}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {selectedRoom?.name} ({selectedRoom?.location}, {t("booking.seats", { count: selectedRoom?.capacity ?? 0 })})
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-0.5">{t("booking.organizer")}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {selectedOrganizer
                      ? `${selectedOrganizer.name} (${t(`role.${selectedOrganizer.role}`, selectedOrganizer.role)})`
                      : t("booking.currentUser")}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-0.5">{t("booking.equipmentReserved")}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {Object.entries(selectedMaterials).filter(([, q]) => q > 0).length > 0
                      ? Object.entries(selectedMaterials)
                          .filter(([, q]) => q > 0)
                          .map(([id, q]) => {
                            const m = materials.find((mat) => mat.materialId === Number(id));
                            return `${m?.name} (${q})`;
                          })
                          .join(", ")
                      : t("common.none")}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-0.5">{t("booking.supportStaff")}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {Object.keys(selectedStaff).length > 0
                      ? Object.keys(selectedStaff)
                          .map((id) => {
                            const s = availableStaff.find((st) => st.staffId === Number(id));
                            return `${s?.name} (${s?.role})`;
                          })
                          .join(", ")
                      : t("common.none")}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                    {t("booking.invitedParticipants", { count: selectedAttendees.length })}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {selectedAttendees.length > 0
                      ? selectedAttendees
                          .map((id) => users.find((u) => u.userId === id)?.name)
                          .filter(Boolean)
                          .join(", ")
                      : t("common.none")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{t("booking.reviewHint")}</span>
            </div>
          </div>
        )}
      </div>

      {/* PINNED BOTTOM ACTION FOOTER */}
      <div className="shrink-0 px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 px-3.5 font-semibold"
            onClick={handleSecondaryAction}
            leftIcon={currentStep > 1 ? <ChevronLeft className="w-4 h-4" /> : undefined}
          >
            {currentStep === 1 ? t("common.cancel") : t("common.back")}
          </Button>
          <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline font-medium">
            {t("booking.stepOf", { current: currentStep, total: 4 })}
          </span>
        </div>

        {currentStep < 4 ? (
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="h-9 px-4 font-semibold shadow-indigo-600/20"
            onClick={handlePrimaryAction}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            {currentStep === 1
              ? t("booking.nextSelectRoom")
              : currentStep === 2
              ? t("booking.nextLogistics")
              : t("booking.nextReview")}
          </Button>
        ) : (
          <Button
            type="button"
            variant="success"
            size="sm"
            className="h-9 px-4 font-semibold shadow-emerald-600/20"
            onClick={handleSubmit}
            isLoading={submitting}
            leftIcon={<Check className="w-4 h-4" />}
          >
            {t("booking.confirmAndBook")}
          </Button>
        )}
      </div>
    </div>
  );
}
