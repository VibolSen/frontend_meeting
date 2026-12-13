"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Building, IdCard, ShieldAlert, Plus, CheckCircle2, LogOut, RefreshCw } from "lucide-react";
import { api, Room, EventGroup, VisitorPass, formatLocalDate } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

export function EventAndVisitorCenter() {
  const toast = useToast();
  const { t } = useLanguage();
  const [subTab, setSubTab] = useState<"events" | "visitors" | "emergency">("events");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [events, setEvents] = useState<EventGroup[]>([]);
  const [visitors, setVisitors] = useState<VisitorPass[]>([]);
  const [emergency, setEmergency] = useState<{
    generatedAt: string;
    checkedInVisitorsCount: number;
    activeMeetingParticipantsCount: number;
    totalOnSiteHeadcount: number;
    checkedInVisitors: VisitorPass[];
    activeRooms: Array<{ meetingId: number; title: string; roomName: string; siteName: string; headcount: number; organizer: string }>;
  } | null>(null);

  // Multi-Room Event state
  const [evName, setEvName] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evDate, setEvDate] = useState(formatLocalDate(new Date()));
  const [evStart, setEvStart] = useState("09:00");
  const [evEnd, setEvEnd] = useState("12:00");
  const [evRooms, setEvRooms] = useState<number[]>([]);
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Visitor state
  const [vName, setVName] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vCompany, setVCompany] = useState("");
  const [vDate, setVDate] = useState(formatLocalDate(new Date()));

  const loadAll = useCallback(async () => {
    try {
      const [rm, ev, vis, em] = await Promise.all([
        api.rooms.getAll().catch(() => []),
        api.events.getAll().catch(() => []),
        api.visitors.getAll().catch(() => []),
        api.visitors.getEmergencyHeadcount().catch(() => null),
      ]);
      setRooms(rm || []);
      setEvents(ev || []);
      setVisitors(vis || []);
      setEmergency(em);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evName.trim() || evRooms.length === 0) {
      toast.warning(t("b3.events.toast.selectRoomsTitle"), t("b3.events.toast.selectRoomsDesc"));
      return;
    }
    setCreatingEvent(true);
    try {
      await api.events.createMultiRoom({
        name: evName.trim(),
        description: evDesc.trim() || undefined,
        startTime: `${evDate}T${evStart}:00`,
        endTime: `${evDate}T${evEnd}:00`,
        roomIds: evRooms,
      });
      setEvName("");
      setEvDesc("");
      setEvRooms([]);
      toast.success(t("b3.events.toast.bookedTitle"), t("b3.events.toast.bookedDesc"));
      loadAll();
    } catch (err: unknown) {
      toast.error(t("b3.events.toast.bookingFailedTitle"), err instanceof Error ? err.message : t("b3.events.toast.bookingFailedDesc"));
    } finally {
      setCreatingEvent(false);
    }
  };

  const handleRegisterVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim()) return;
    try {
      const pass = await api.visitors.create({
        fullName: vName.trim(),
        email: vEmail.trim() || undefined,
        company: vCompany.trim() || undefined,
        visitDate: vDate,
      });
      setVName("");
      setVEmail("");
      setVCompany("");
      toast.success(t("b3.events.toast.visitorRegisteredTitle"), t("b3.events.toast.visitorRegisteredDesc", { code: pass.badgeCode }));
      loadAll();
    } catch {
      toast.error(t("b3.shared.failed"), t("b3.events.toast.visitorFailedDesc"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab("events")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "events" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>{t("b3.events.tab.multiRoom", { count: events.length })}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("visitors")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "visitors" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            <IdCard className="w-3.5 h-3.5" />
            <span>{t("b3.events.tab.visitors", { count: visitors.length })}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab("emergency");
              loadAll();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "emergency" ? "bg-rose-600 text-white" : "bg-rose-50 border border-rose-200 text-rose-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{t("b3.events.tab.emergency", { count: emergency?.totalOnSiteHeadcount ?? 0 })}</span>
          </button>
        </div>

        <Button size="sm" variant="outline" onClick={loadAll} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          {t("common.refresh")}
        </Button>
      </div>

      {/* MULTI-ROOM EVENT MODE */}
      {subTab === "events" && (
        <div className="space-y-4">
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">{t("b3.events.multiRoom.title")}</h3>
            <form onSubmit={handleCreateEvent} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input type="text" value={evName} onChange={(e) => setEvName(e.target.value)} placeholder={t("b3.events.multiRoom.namePlaceholder")} className="sm:col-span-2 h-9 rounded-xl border border-slate-200 px-3" required />
                <input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} className="h-9 rounded-xl border border-slate-200 px-3" required />
                <div className="flex gap-1.5">
                  <input type="time" value={evStart} onChange={(e) => setEvStart(e.target.value)} className="w-1/2 h-9 rounded-xl border border-slate-200 px-2" />
                  <input type="time" value={evEnd} onChange={(e) => setEvEnd(e.target.value)} className="w-1/2 h-9 rounded-xl border border-slate-200 px-2" />
                </div>
              </div>
              <input type="text" value={evDesc} onChange={(e) => setEvDesc(e.target.value)} placeholder={t("b3.events.multiRoom.descPlaceholder")} className="w-full h-9 rounded-xl border border-slate-200 px-3" />

              <div>
                <p className="text-[11px] font-bold text-slate-600 mb-1.5">{t("b3.events.multiRoom.selectRoomsLabel")}</p>
                <div className="flex flex-wrap gap-2">
                  {rooms.filter((r) => r.status === "ACTIVE").map((r) => {
                    const checked = evRooms.includes(r.roomId);
                    return (
                      <button
                        key={r.roomId}
                        type="button"
                        onClick={() =>
                          setEvRooms((prev) =>
                            checked ? prev.filter((id) => id !== r.roomId) : [...prev, r.roomId]
                          )
                        }
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          checked ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {r.name} ({r.capacity})
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" size="sm" variant="primary" isLoading={creatingEvent} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                {t("b3.events.multiRoom.bookBtn")}
              </Button>
            </form>
          </Card>

          <Card className="divide-y divide-slate-100">
            {events.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">{t("b3.events.multiRoom.empty")}</p>
            ) : (
              events.map((ev) => (
                <div key={ev.eventId} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{ev.name}</span>
                      <Badge variant="confirmed">{t(`status.${ev.status}`, ev.status)}</Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t("b3.events.hostPrefix")}: {ev.organizerName} • {new Date(ev.startTime).toLocaleString()} → {new Date(ev.endTime).toLocaleTimeString()} • {t("b3.events.meetingsPrefix")}: [{ev.meetingIdsCsv}]
                    </p>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      )}

      {/* VISITOR RECEPTION */}
      {subTab === "visitors" && (
        <div className="space-y-4">
          <Card className="p-4">
            <form onSubmit={handleRegisterVisitor} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end text-xs">
              <input type="text" value={vName} onChange={(e) => setVName(e.target.value)} placeholder={t("b3.events.visitors.namePlaceholder")} className="h-9 rounded-xl border border-slate-200 px-3" required />
              <input type="email" value={vEmail} onChange={(e) => setVEmail(e.target.value)} placeholder={t("b3.events.visitors.emailPlaceholder")} className="h-9 rounded-xl border border-slate-200 px-3" />
              <input type="text" value={vCompany} onChange={(e) => setVCompany(e.target.value)} placeholder={t("b3.events.visitors.companyPlaceholder")} className="h-9 rounded-xl border border-slate-200 px-3" />
              <input type="date" value={vDate} onChange={(e) => setVDate(e.target.value)} className="h-9 rounded-xl border border-slate-200 px-3" required />
              <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                {t("b3.events.visitors.preRegisterBtn")}
              </Button>
            </form>
          </Card>

          <Card className="divide-y divide-slate-100">
            {visitors.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">{t("b3.events.visitors.empty")}</p>
            ) : (
              visitors.map((v) => (
                <div key={v.visitorId} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{v.fullName}</span>
                      <code className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[11px] font-bold">{v.badgeCode}</code>
                      <Badge variant={v.status === "CHECKED_IN" ? "confirmed" : v.status === "CHECKED_OUT" ? "neutral" : "pending"}>
                        {t(`b3.events.visitorStatus.${v.status}`, v.status)}
                      </Badge>
                      {v.ndaAccepted && <Badge variant="available">{t("b3.events.visitors.ndaSigned")}</Badge>}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {v.company || t("b3.events.visitors.externalVisitor")} • {t("b3.events.visitors.visitDate")}: {v.visitDate} • {t("b3.events.hostPrefix")}: {v.hostName || t("b3.events.visitors.frontDesk")}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {v.status === "PRE_REGISTERED" && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => api.visitors.checkIn(v.visitorId, true).then(() => { toast.success(t("b3.events.toast.checkedIn")); loadAll(); })}
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      >
                        {t("b3.events.visitors.acceptNdaCheckIn")}
                      </Button>
                    )}
                    {v.status === "CHECKED_IN" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => api.visitors.checkOut(v.visitorId).then(() => { toast.success(t("b3.events.toast.checkedOut")); loadAll(); })}
                        leftIcon={<LogOut className="w-3.5 h-3.5" />}
                      >
                        {t("b3.events.visitors.checkOutBtn")}
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      )}

      {/* EMERGENCY HEADCOUNT */}
      {subTab === "emergency" && emergency && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <Card className="p-4 border-rose-200 bg-rose-50/40">
              <p className="text-[11px] font-bold text-rose-700 uppercase">{t("b3.events.emergency.totalOnSite")}</p>
              <p className="text-2xl font-black text-rose-900 mt-1">{emergency.totalOnSiteHeadcount}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">{t("b3.events.emergency.activeParticipants")}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{emergency.activeMeetingParticipantsCount}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">{t("b3.events.emergency.checkedInVisitors")}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{emergency.checkedInVisitorsCount}</p>
            </Card>
          </div>

          <Card className="p-4 space-y-2 text-xs">
            <h4 className="font-bold text-slate-900">{t("b3.events.emergency.activeRosterTitle")}</h4>
            {emergency.activeRooms.length === 0 ? (
              <p className="text-slate-500">{t("b3.events.emergency.noActiveMeetings")}</p>
            ) : (
              emergency.activeRooms.map((r) => (
                <div key={r.meetingId} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span><strong>{r.roomName}</strong> ({r.siteName}) — {r.title} • {t("b3.events.hostPrefix")}: {r.organizer}</span>
                  <Badge variant="confirmed">{t("b3.events.emergency.peopleCount", { count: r.headcount })}</Badge>
                </div>
              ))
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
