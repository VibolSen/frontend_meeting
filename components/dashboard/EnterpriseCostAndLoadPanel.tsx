"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  Users,
  FileSpreadsheet,
  Printer,
  Plus,
  Send,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import {
  api,
  CostChargebackReport,
  EmployeeMeetingLoad,
  ScheduledReport,
  downloadAuthenticatedFile,
  formatLocalDateTime,
} from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

export function EnterpriseCostAndLoadPanel({ timeRangeDays }: { timeRangeDays: number }) {
  const toast = useToast();
  const { t } = useLanguage();
  const [tab, setTab] = useState<"cost" | "load" | "reports">("cost");
  const [costReport, setCostReport] = useState<CostChargebackReport | null>(null);
  const [loadList, setLoadList] = useState<EmployeeMeetingLoad[]>([]);
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>([]);

  // New Scheduled Report Form
  const [srName, setSrName] = useState("Weekly Executive Chargeback");
  const [srType, setSrType] = useState("COST_CHARGEBACK");
  const [srFormat, setSrFormat] = useState("CSV_EXCEL");
  const [srFreq, setSrFreq] = useState("WEEKLY");
  const [srEmail, setSrEmail] = useState("finance@meeting.com");

  const loadEnterpriseData = useCallback(async () => {
    const now = new Date();
    const past = new Date();
    past.setDate(past.getDate() - timeRangeDays);
    const startIso = formatLocalDateTime(past);
    const endIso = formatLocalDateTime(now);

    try {
      const [cost, load, reports] = await Promise.all([
        api.analytics.getCostChargeback(startIso, endIso).catch(() => null),
        api.analytics.getMeetingLoad(startIso, endIso).catch(() => []),
        api.analytics.getScheduledReports().catch(() => []),
      ]);
      setCostReport(cost);
      setLoadList(load || []);
      setScheduledReports(reports || []);
    } catch {
      // ignore
    }
  }, [timeRangeDays]);

  useEffect(() => {
    loadEnterpriseData();
  }, [loadEnterpriseData]);

  const handleDownloadCsv = async () => {
    try {
      await downloadAuthenticatedFile(
        `${api.analytics.exportCsvUrl.replace("/api", "")}`,
        `chargeback_report_${timeRangeDays}d.csv`
      );
      toast.success(t("cost.csvDownloaded"));
    } catch {
      toast.error(t("analytics.exportFailTitle"), t("cost.csvFailed"));
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srName.trim()) return;
    try {
      await api.analytics.createScheduledReport({
        name: srName.trim(),
        reportType: srType,
        format: srFormat,
        frequency: srFreq,
        recipientEmail: srEmail.trim(),
      });
      toast.success(t("cost.reportAdded"));
      loadEnterpriseData();
    } catch {
      toast.error(t("cost.failed"), t("cost.reportFailed"));
    }
  };

  const handleRunReport = async (id: number) => {
    try {
      await api.analytics.runScheduledReport(id);
      toast.success(t("cost.reportDispatched"), t("cost.reportDispatchedDesc"));
      loadEnterpriseData();
    } catch {
      toast.error(t("cost.failed"));
    }
  };

  const handleDeleteReport = async (id: number) => {
    try {
      await api.analytics.deleteScheduledReport(id);
      loadEnterpriseData();
    } catch {
      toast.error(t("cost.deleteFailed"));
    }
  };

  return (
    <Card className="p-6 border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTab("cost")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tab === "cost" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>{t("cost.tabCost")}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("load")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tab === "load" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t("cost.tabLoad")}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("reports")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tab === "reports" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{t("cost.tabReports", { count: scheduledReports.length })}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={handleDownloadCsv} leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}>
            {t("cost.exportCsv")}
          </Button>
          <Button size="sm" variant="outline" onClick={() => window.print()} leftIcon={<Printer className="w-3.5 h-3.5" />}>
            {t("cost.printPdf")}
          </Button>
        </div>
      </div>

      {/* COST & CHARGEBACK */}
      {tab === "cost" && costReport && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500 uppercase">{t("cost.roomFacilityCost")}</p>
              <p className="text-xl font-black text-slate-900 mt-1">${costReport.totalRoomCost}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500 uppercase">{t("cost.cateringSpend")}</p>
              <p className="text-xl font-black text-slate-900 mt-1">${costReport.totalCateringCost}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500 uppercase">{t("cost.laborCost")}</p>
              <p className="text-xl font-black text-slate-900 mt-1">${costReport.totalLaborCost}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200">
              <p className="text-[11px] font-bold text-indigo-700 uppercase">{t("cost.grandTotal")}</p>
              <p className="text-xl font-black text-indigo-900 mt-1">${costReport.grandTotalCost}</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th className="px-3 py-2.5">{t("cost.colDepartment")}</th>
                  <th className="px-3 py-2.5">{t("cost.colMeetings")}</th>
                  <th className="px-3 py-2.5">{t("cost.colHoursQuota")}</th>
                  <th className="px-3 py-2.5">{t("cost.colRoomUsd")}</th>
                  <th className="px-3 py-2.5">{t("cost.colCateringUsd")}</th>
                  <th className="px-3 py-2.5">{t("cost.colTimeUsd")}</th>
                  <th className="px-3 py-2.5">{t("cost.colTotalBudget")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {costReport.departments.map((d, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2.5 font-bold text-slate-900">{d.departmentName}</td>
                    <td className="px-3 py-2.5">{d.meetingCount}</td>
                    <td className="px-3 py-2.5">{d.totalHours}h / {d.monthlyHourQuota}h</td>
                    <td className="px-3 py-2.5">${d.roomCost}</td>
                    <td className="px-3 py-2.5">${d.cateringCost}</td>
                    <td className="px-3 py-2.5">${d.laborCost}</td>
                    <td className="px-3 py-2.5 font-bold text-indigo-700">
                      ${d.totalCost} / ${d.monthlyBudgetQuota}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EMPLOYEE MEETING LOAD */}
      {tab === "load" && (
        <div className="space-y-2.5">
          {loadList.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">{t("cost.noLoadMetrics")}</p>
          ) : (
            loadList.map((emp) => (
              <div key={emp.userId} className="p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{emp.name}</span>
                    <span className="text-slate-400">• {emp.departmentName}</span>
                    <Badge variant={emp.loadStatus === "OVERLOADED" ? "conflict" : emp.loadStatus === "HIGH" ? "pending" : "confirmed"}>
                      {t(`cost.loadStatus.${emp.loadStatus}`, emp.loadStatus)}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t("cost.empLoadSummary", { meetings: emp.totalMeetings, hours: emp.totalHours, avg: emp.avgHoursPerWeek })}
                  </p>
                </div>
                {emp.backToBackCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    <AlertTriangle className="w-3 h-3" />
                    {t("cost.backToBack", { count: emp.backToBackCount })}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* SCHEDULED REPORTS */}
      {tab === "reports" && (
        <div className="space-y-4">
          <form onSubmit={handleCreateReport} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-600 mb-1">{t("cost.subName")}</label>
              <input type="text" value={srName} onChange={(e) => setSrName(e.target.value)} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white" required />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">{t("cost.dataset")}</label>
              <select value={srType} onChange={(e) => setSrType(e.target.value)} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white">
                <option value="COST_CHARGEBACK">{t("cost.dsChargeback")}</option>
                <option value="MEETING_LOAD">{t("cost.dsMeetingLoad")}</option>
                <option value="FACILITY_UTILIZATION">{t("cost.dsFacilityUtil")}</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">{t("cost.formatCadence")}</label>
              <select value={srFormat} onChange={(e) => setSrFormat(e.target.value)} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white">
                <option value="CSV_EXCEL">{t("cost.fmtExcel", { freq: srFreq })}</option>
                <option value="PDF_PRINT">{t("cost.fmtPdf", { freq: srFreq })}</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">{t("cost.recipientEmail")}</label>
              <input type="email" value={srEmail} onChange={(e) => setSrEmail(e.target.value)} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-xs bg-white" />
            </div>
            <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
              {t("cost.scheduleBtn")}
            </Button>
          </form>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {scheduledReports.length === 0 ? (
              <p className="p-4 text-xs text-slate-500 text-center">{t("cost.noScheduledReports")}</p>
            ) : (
              scheduledReports.map((sr) => (
                <div key={sr.reportId} className="p-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{sr.name}</span>
                    <span className="ml-2 text-slate-500">{sr.reportType} • {sr.format} • {sr.frequency} → {sr.recipientEmail}</span>
                    {sr.lastSentAt && <span className="ml-2 text-[10px] text-emerald-700 font-semibold">{t("cost.lastSent", { date: new Date(sr.lastSentAt).toLocaleString() })}</span>}
                  </div>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => sr.reportId && handleRunReport(sr.reportId)} leftIcon={<Send className="w-3 h-3" />}>
                      {t("cost.sendNow")}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => sr.reportId && handleDeleteReport(sr.reportId)} leftIcon={<Trash2 className="w-3 h-3" />}>
                      {t("common.remove")}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
