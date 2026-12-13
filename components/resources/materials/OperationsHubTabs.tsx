"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Package,
  ArrowLeftRight,
  Utensils,
  Sparkles,
  Building2,
  AlertTriangle,
  Plus,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  api,
  Material,
  EquipmentCheckout,
  CateringOrder,
  HousekeepingTask,
  Vendor,
  Meeting,
  Room,
  Staff,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

export type OperationsSubTab = "inventory" | "checkouts" | "catering" | "housekeeping" | "vendors";

interface OperationsHubTabsProps {
  activeTab: OperationsSubTab;
  onTabChange: (tab: OperationsSubTab) => void;
  materials: Material[];
  isAdmin: boolean;
  onInventoryChanged: () => void;
}

export function OperationsHubTabs({
  activeTab,
  onTabChange,
  materials,
  isAdmin,
  onInventoryChanged,
}: OperationsHubTabsProps) {
  const toast = useToast();
  const { t } = useLanguage();

  const [lowStock, setLowStock] = useState<Material[]>([]);
  const [checkouts, setCheckouts] = useState<EquipmentCheckout[]>([]);
  const [catering, setCatering] = useState<CateringOrder[]>([]);
  const [housekeeping, setHousekeeping] = useState<HousekeepingTask[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);

  // Check-Out form
  const [coMaterialId, setCoMaterialId] = useState<number>(0);
  const [coMeetingId, setCoMeetingId] = useState<string>("");
  const [coQty, setCoQty] = useState<number>(1);
  const [coNotes, setCoNotes] = useState<string>("");

  // Catering form
  const [catMeetingId, setCatMeetingId] = useState<number>(0);
  const [catVendorId, setCatVendorId] = useState<string>("");
  const [catHeadcount, setCatHeadcount] = useState<number>(10);
  const [catBudget, setCatBudget] = useState<number>(150);
  const [catEstCost, setCatEstCost] = useState<number>(120);
  const [catMenu, setCatMenu] = useState<string>("Coffee, Pastries & Fresh Fruit");
  const [catDietary, setCatDietary] = useState<string>("2 Vegetarian, 1 Halal");

  // Housekeeping form
  const [hkRoomId, setHkRoomId] = useState<number>(0);
  const [hkStaffId, setHkStaffId] = useState<string>("");
  const [hkTitle, setHkTitle] = useState<string>("Post-meeting sanitization & AV reset");
  const [hkPriority, setHkPriority] = useState<"NORMAL" | "URGENT">("NORMAL");
  const [hkNotes, setHkNotes] = useState<string>("");

  // Vendor form
  const [vName, setVName] = useState<string>("");
  const [vCategory, setVCat] = useState<Vendor["category"]>("AV_EQUIPMENT");
  const [vContact, setVContact] = useState<string>("");
  const [vPhone, setVPhone] = useState<string>("");
  const [vEmail, setVEmail] = useState<string>("");
  const [vSla, setVSla] = useState<string>("2-hour on-site response SLA");

  const loadAllOps = useCallback(async () => {
    try {
      const [ls, co, cat, hk, vnd, mtg, rm, stf] = await Promise.all([
        api.materials.getLowStock().catch(() => []),
        api.operations.getCheckouts().catch(() => []),
        api.operations.getCatering().catch(() => []),
        api.operations.getHousekeeping().catch(() => []),
        api.operations.getVendors().catch(() => []),
        api.meetings.getAll().catch(() => []),
        api.rooms.getAll().catch(() => []),
        api.staff.getAll().catch(() => []),
      ]);
      setLowStock(ls || []);
      setCheckouts(co || []);
      setCatering(cat || []);
      setHousekeeping(hk || []);
      setVendors(vnd || []);
      setMeetings((mtg || []).filter((m) => m.status !== "CANCELLED"));
      setRooms(rm || []);
      setStaffList(stf || []);
      if (materials.length > 0 && !coMaterialId) setCoMaterialId(materials[0].materialId);
      if (mtg && mtg.length > 0 && !catMeetingId) setCatMeetingId(mtg[0].meetingId);
      if (rm && rm.length > 0 && !hkRoomId) setHkRoomId(rm[0].roomId);
    } catch {
      // ignore initial error
    }
  }, [materials, coMaterialId, catMeetingId, hkRoomId]);

  useEffect(() => {
    loadAllOps();
  }, [loadAllOps]);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coMaterialId) return;
    try {
      await api.operations.createCheckout({
        materialId: coMaterialId,
        meetingId: coMeetingId ? Number(coMeetingId) : undefined,
        quantity: coQty,
        notes: coNotes || undefined,
      });
      setCoNotes("");
      toast.success(t("b3.ops.toast.checkedOutTitle"), t("b3.ops.toast.checkedOutDesc"));
      onInventoryChanged();
      loadAllOps();
    } catch (err: unknown) {
      toast.error(t("b3.ops.toast.checkoutFailedTitle"), err instanceof Error ? err.message : t("b3.ops.toast.checkoutFailedDesc"));
    }
  };

  const handleReturnItem = async (id: number, condition: string) => {
    try {
      await api.operations.returnCheckout(id, { conditionOnReturn: condition });
      toast.success(t("b3.ops.toast.returnedTitle"), t("b3.ops.toast.returnedDesc", { condition: t(`b3.ops.condition.${condition}`, condition) }));
      onInventoryChanged();
      loadAllOps();
    } catch (err: unknown) {
      toast.error(t("b3.ops.toast.returnFailedTitle"), err instanceof Error ? err.message : t("b3.ops.toast.returnFailedDesc"));
    }
  };

  const handleCateringSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catMeetingId) {
      toast.warning(t("b3.ops.toast.selectMeetingTitle"), t("b3.ops.toast.selectMeetingDesc"));
      return;
    }
    try {
      await api.operations.createCatering({
        meetingId: catMeetingId,
        vendorId: catVendorId ? Number(catVendorId) : undefined,
        headcount: catHeadcount,
        budgetCap: catBudget,
        estimatedCost: catEstCost,
        menuNotes: catMenu,
        dietaryNotes: catDietary,
      });
      toast.success(t("b3.ops.toast.cateringSubmitted"));
      loadAllOps();
    } catch (err: unknown) {
      toast.error(t("b3.ops.toast.cateringFailedTitle"), err instanceof Error ? err.message : t("b3.ops.toast.cateringFailedDesc"));
    }
  };

  const handleCateringStatus = async (orderId: number, status: string) => {
    try {
      await api.operations.updateCateringStatus(orderId, status);
      toast.success(t("b3.ops.toast.orderUpdatedTitle"), t("b3.ops.toast.orderUpdatedDesc", { status: t(`b3.ops.status.${status}`, status) }));
      loadAllOps();
    } catch {
      toast.error(t("b3.shared.failed"), t("b3.ops.toast.orderStatusFailed"));
    }
  };

  const handleHousekeepingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hkRoomId || !hkTitle.trim()) return;
    try {
      await api.operations.createHousekeeping({
        roomId: hkRoomId,
        assignedStaffId: hkStaffId ? Number(hkStaffId) : undefined,
        title: hkTitle.trim(),
        priority: hkPriority,
        checklistNotes: hkNotes || undefined,
      });
      setHkNotes("");
      toast.success(t("b3.ops.toast.hkQueued"));
      loadAllOps();
    } catch {
      toast.error(t("b3.shared.failed"), t("b3.ops.toast.hkCreateFailed"));
    }
  };

  const handleHousekeepingStatus = async (taskId: number, status: string) => {
    try {
      await api.operations.updateHousekeepingStatus(taskId, status);
      toast.success(t("b3.ops.toast.hkUpdatedTitle"), t("b3.ops.toast.hkUpdatedDesc", { status: t(`status.${status}`, status) }));
      loadAllOps();
    } catch {
      toast.error(t("b3.shared.failed"), t("b3.ops.toast.statusFailed"));
    }
  };

  const handleVendorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim()) return;
    try {
      await api.operations.createVendor({
        name: vName.trim(),
        category: vCategory,
        contactName: vContact || undefined,
        phone: vPhone || undefined,
        email: vEmail || undefined,
        slaNotes: vSla || undefined,
      });
      setVName("");
      setVContact("");
      setVPhone("");
      setVEmail("");
      toast.success(t("b3.ops.toast.vendorAdded"));
      loadAllOps();
    } catch {
      toast.error(t("b3.shared.failed"), t("b3.ops.toast.vendorAdminReq"));
    }
  };

  const handleDeleteVendor = async (id: number) => {
    try {
      await api.operations.deleteVendor(id);
      toast.success(t("b3.ops.toast.vendorDeleted"));
      loadAllOps();
    } catch {
      toast.error(t("b3.shared.failed"), t("b3.ops.toast.vendorDeleteFailed"));
    }
  };

  const tabs: Array<{ id: OperationsSubTab; label: string; icon: React.ReactNode; count?: number }> = [
    { id: "inventory", label: t("ops.inventory"), icon: <Package className="w-3.5 h-3.5" />, count: materials.length },
    { id: "checkouts", label: t("ops.checkouts"), icon: <ArrowLeftRight className="w-3.5 h-3.5" />, count: checkouts.filter((c) => c.status !== "RETURNED").length },
    { id: "catering", label: t("ops.catering"), icon: <Utensils className="w-3.5 h-3.5" />, count: catering.length },
    { id: "housekeeping", label: t("ops.housekeeping"), icon: <Sparkles className="w-3.5 h-3.5" />, count: housekeeping.filter((h) => h.status !== "COMPLETED").length },
    { id: "vendors", label: t("ops.vendors"), icon: <Building2 className="w-3.5 h-3.5" />, count: vendors.length },
  ];

  return (
    <div className="space-y-4">
      {/* Low Stock Alert Banner */}
      {lowStock.length > 0 && (
        <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/90 dark:bg-amber-950/30 dark:border-amber-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-amber-900 dark:text-amber-300">
              {t("ops.lowStockAlert")} ({t("b3.ops.itemCount", { count: lowStock.length })})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {lowStock.map((item) => (
                <span
                  key={item.materialId}
                  className="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-900 border border-amber-200 text-amber-800 dark:text-amber-200 font-semibold text-[11px]"
                >
                  {t("b3.ops.lowStockItemBadge", {
                    name: item.name,
                    left: item.quantityAvailable,
                    min: item.lowStockThreshold ?? 5,
                  })}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab Navigation */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-xs border border-slate-200/80 dark:border-slate-700"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* CHECK-OUT / RETURN TAB */}
      {activeTab === "checkouts" && (
        <div className="space-y-4">
          <form onSubmit={handleCheckoutSubmit} className="p-4 rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.checkout.equipmentLabel")}</label>
              <select
                value={coMaterialId}
                onChange={(e) => setCoMaterialId(Number(e.target.value))}
                className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950"
              >
                {materials.map((m) => (
                  <option key={m.materialId} value={m.materialId}>
                    {m.name} ({t("b3.ops.checkout.availShort", { count: m.quantityAvailable })})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.checkout.meetingOptional")}</label>
              <select
                value={coMeetingId}
                onChange={(e) => setCoMeetingId(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950"
              >
                <option value="">{t("b3.ops.checkout.generalLoan")}</option>
                {meetings.slice(0, 30).map((m) => (
                  <option key={m.meetingId} value={m.meetingId}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.qty")}</label>
              <input
                type="number"
                min={1}
                value={coQty}
                onChange={(e) => setCoQty(Number(e.target.value))}
                className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("common.notes")}</label>
              <input
                type="text"
                value={coNotes}
                onChange={(e) => setCoNotes(e.target.value)}
                placeholder={t("b3.ops.checkout.notesPlaceholder")}
                className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950"
              />
            </div>
            <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
              {t("b3.ops.checkout.btn")}
            </Button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {checkouts.length === 0 ? (
                <p className="p-6 text-xs text-slate-500 text-center">{t("b3.ops.checkout.empty")}</p>
              ) : (
                checkouts.map((co) => (
                  <div key={co.checkoutId} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">{co.materialName}</span>
                        <Badge variant={co.status === "RETURNED" ? "confirmed" : co.status === "OVERDUE" ? "conflict" : "pending"}>
                          {t(`b3.ops.status.${co.status}`, co.status)}
                        </Badge>
                        <span className="text-slate-500 font-semibold">{t("b3.ops.qty")}: {co.quantity}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {t("b3.ops.checkout.checkedOutBy", { name: co.checkedOutByName })} {co.meetingTitle ? `• ${co.meetingTitle}` : ""} • {new Date(co.checkedOutAt).toLocaleString()}
                      </p>
                      {co.conditionOnReturn && (
                        <p className="text-[11px] text-emerald-700 font-semibold">
                          {t("b3.ops.checkout.returnCondition", { condition: t(`b3.ops.condition.${co.conditionOnReturn}`, co.conditionOnReturn) })}
                        </p>
                      )}
                    </div>
                    {co.status !== "RETURNED" && (
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => handleReturnItem(co.checkoutId, "GOOD")} leftIcon={<RotateCcw className="w-3 h-3" />}>
                          {t("b3.ops.checkout.returnGood")}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleReturnItem(co.checkoutId, "NEEDS_REPAIR")}>
                          {t("b3.ops.checkout.damaged")}
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* CATERING & DIETARY TAB */}
      {activeTab === "catering" && (
        <div className="space-y-4">
          <form onSubmit={handleCateringSubmit} className="p-4 rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.meeting")}</label>
              <select
                value={catMeetingId}
                onChange={(e) => setCatMeetingId(Number(e.target.value))}
                className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950"
              >
                {meetings.map((m) => (
                  <option key={m.meetingId} value={m.meetingId}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.vendor")}</label>
              <select
                value={catVendorId}
                onChange={(e) => setCatVendorId(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950"
              >
                <option value="">{t("b3.ops.catering.inHouseAny")}</option>
                {vendors.filter((v) => v.category === "CATERING").map((v) => (
                  <option key={v.vendorId} value={v.vendorId}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.headcount")}</label>
              <input type="number" min={1} value={catHeadcount} onChange={(e) => setCatHeadcount(Number(e.target.value))} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.budgetCap")}</label>
              <input type="number" min={0} value={catBudget} onChange={(e) => setCatBudget(Number(e.target.value))} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.estCost")}</label>
              <input type="number" min={0} value={catEstCost} onChange={(e) => setCatEstCost(Number(e.target.value))} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.menuItems")}</label>
              <input type="text" value={catMenu} onChange={(e) => setCatMenu(e.target.value)} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.catering.dietaryReq")}</label>
              <input type="text" value={catDietary} onChange={(e) => setCatDietary(e.target.value)} placeholder={t("b3.ops.catering.dietaryPlaceholder")} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
            </div>
            <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
              {t("b3.ops.catering.orderBtn")}
            </Button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 divide-y divide-slate-100">
            {catering.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">{t("b3.ops.catering.empty")}</p>
            ) : (
              catering.map((ord) => (
                <div key={ord.orderId} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{ord.meetingTitle}</span>
                      <Badge variant={ord.status === "DELIVERED" ? "confirmed" : ord.status === "APPROVED" ? "completed" : "neutral"}>
                        {t(`b3.ops.status.${ord.status}`, ord.status)}
                      </Badge>
                      <span className="text-slate-600 font-semibold">
                        {t("b3.ops.catering.guestsCostSummary", {
                          headcount: ord.headcount,
                          cost: ord.estimatedCost ?? 0,
                          cap: ord.budgetCap ?? "∞",
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t("b3.ops.catering.menuPrefix")}: {ord.menuNotes || "-"} • {t("b3.ops.catering.dietaryPrefix")}: {ord.dietaryNotes || t("common.none")} {ord.vendorName ? `• ${t("b3.ops.catering.vendor")}: ${ord.vendorName}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {ord.status === "REQUESTED" && (
                      <Button size="sm" variant="outline" onClick={() => handleCateringStatus(ord.orderId, "APPROVED")}>{t("common.approve")}</Button>
                    )}
                    {ord.status !== "DELIVERED" && ord.status !== "CANCELLED" && (
                      <Button size="sm" variant="primary" onClick={() => handleCateringStatus(ord.orderId, "DELIVERED")}>{t("b3.ops.catering.markDelivered")}</Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* HOUSEKEEPING QUEUE TAB */}
      {activeTab === "housekeeping" && (
        <div className="space-y-4">
          <form onSubmit={handleHousekeepingSubmit} className="p-4 rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.rooms.roomSingular")}</label>
              <select value={hkRoomId} onChange={(e) => setHkRoomId(Number(e.target.value))} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950">
                {rooms.map((r) => (
                  <option key={r.roomId} value={r.roomId}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.hk.taskLabel")}</label>
              <input type="text" value={hkTitle} onChange={(e) => setHkTitle(e.target.value)} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" required />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.hk.assignStaff")}</label>
              <select value={hkStaffId} onChange={(e) => setHkStaffId(e.target.value)} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950">
                <option value="">{t("b3.ops.hk.unassignedPool")}</option>
                {staffList.map((s) => (
                  <option key={s.staffId} value={s.staffId}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.issues.table.priority")}</label>
              <select value={hkPriority} onChange={(e) => setHkPriority(e.target.value as "NORMAL" | "URGENT")} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950">
                <option value="NORMAL">{t("b3.ops.hk.priorityNormal")}</option>
                <option value="URGENT">{t("b3.ops.hk.priorityUrgent")}</option>
              </select>
            </div>
            <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
              {t("b3.ops.hk.queueBtn")}
            </Button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 divide-y divide-slate-100">
            {housekeeping.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">{t("b3.ops.hk.empty")}</p>
            ) : (
              housekeeping.map((hk) => (
                <div key={hk.taskId} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{hk.title}</span>
                      <Badge variant={hk.priority === "URGENT" ? "conflict" : "neutral"}>
                        {hk.priority === "URGENT" ? t("b3.ops.hk.priorityUrgent") : t("b3.ops.hk.priorityNormal")}
                      </Badge>
                      <Badge variant={hk.status === "COMPLETED" ? "confirmed" : hk.status === "IN_PROGRESS" ? "completed" : "pending"}>
                        {t(`status.${hk.status}`, hk.status)}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t("b3.rooms.roomSingular")}: {hk.roomName} • {t("b3.ops.hk.staffPrefix")}: {hk.assignedStaffName || t("b3.ops.hk.unassigned")}
                    </p>
                  </div>
                  {hk.status !== "COMPLETED" && (
                    <div className="flex items-center gap-1.5">
                      {hk.status === "PENDING" && (
                        <Button size="sm" variant="outline" onClick={() => handleHousekeepingStatus(hk.taskId, "IN_PROGRESS")} leftIcon={<Clock className="w-3 h-3" />}>
                          {t("b3.ops.hk.start")}
                        </Button>
                      )}
                      <Button size="sm" variant="primary" onClick={() => handleHousekeepingStatus(hk.taskId, "COMPLETED")} leftIcon={<CheckCircle2 className="w-3 h-3" />}>
                        {t("b3.ops.hk.complete")}
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* VENDORS TAB */}
      {activeTab === "vendors" && (
        <div className="space-y-4">
          {isAdmin && (
            <form onSubmit={handleVendorSubmit} className="p-4 rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.vendors.nameLabel")}</label>
                <input type="text" value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Phnom Penh Catering Co." className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" required />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.materials.category")}</label>
                <select value={vCategory} onChange={(e) => setVCat(e.target.value as Vendor["category"])} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950">
                  <option value="AV_EQUIPMENT">{t("b3.ops.vendors.cat.AV_EQUIPMENT")}</option>
                  <option value="CATERING">{t("b3.ops.vendors.cat.CATERING")}</option>
                  <option value="CLEANING">{t("b3.ops.vendors.cat.CLEANING")}</option>
                  <option value="MAINTENANCE">{t("b3.ops.vendors.cat.MAINTENANCE")}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.vendors.contactName")}</label>
                <input type="text" value={vContact} onChange={(e) => setVContact(e.target.value)} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.vendors.phone")}</label>
                <input type="text" value={vPhone} onChange={(e) => setVPhone(e.target.value)} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{t("b3.ops.vendors.slaNotes")}</label>
                <input type="text" value={vSla} onChange={(e) => setVSla(e.target.value)} className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs bg-white dark:bg-slate-950" />
              </div>
              <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                {t("b3.ops.vendors.addBtn")}
              </Button>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 divide-y divide-slate-100">
            {vendors.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">{t("b3.ops.vendors.empty")}</p>
            ) : (
              vendors.map((v) => (
                <div key={v.vendorId} className="p-3.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{v.name}</span>
                      <Badge variant="completed">{t(`b3.ops.vendors.cat.${v.category}`, v.category)}</Badge>
                      <Badge variant="confirmed">{t(`status.${v.status || "ACTIVE"}`, v.status || "ACTIVE")}</Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t("b3.ops.vendors.contactPrefix")}: {v.contactName || "-"} • {v.phone || "-"} • SLA: {v.slaNotes || t("b3.ops.vendors.standard")}
                    </p>
                  </div>
                  {isAdmin && v.vendorId && (
                    <Button size="sm" variant="danger" onClick={() => handleDeleteVendor(v.vendorId!)} leftIcon={<Trash2 className="w-3 h-3" />}>
                      {t("common.remove")}
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
