"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  FileSpreadsheet,
  Link as LinkIcon,
  Download,
  AlertCircle,
  CheckCircle2,
  X,
  Upload,
} from "lucide-react";
import { RiFileExcel2Line } from "react-icons/ri";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/Toast";
import { api, RoomStatus } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

interface RoomImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ParsedRoomRow {
  name: string;
  location: string;
  capacity: number;
  status: RoomStatus;
  isValid: boolean;
  error?: string;
}

export function RoomImportModal({
  isOpen,
  onClose,
  onSuccess,
}: RoomImportModalProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const [importTab, setImportTab] = useState<"file" | "sheet">("file");
  const [googleSheetUrl, setGoogleSheetUrl] = useState("");
  const [parsedRows, setParsedRows] = useState<ParsedRoomRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [fileName, setFileName] = useState("");

  const handleReset = () => {
    setParsedRows([]);
    setFileName("");
    setGoogleSheetUrl("");
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        "Room Name": "Executive Boardroom",
        "Location": "Floor 4, West Wing",
        "Capacity": 25,
        "Status": "ACTIVE",
      },
      {
        "Room Name": "Alpha Innovation Lab",
        "Location": "Building B, Room 102",
        "Capacity": 12,
        "Status": "ACTIVE",
      },
      {
        "Room Name": "Beta Focus Room",
        "Location": "Floor 2, East Corridor",
        "Capacity": 6,
        "Status": "UNDER_MAINTENANCE",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rooms");
    XLSX.writeFile(workbook, "Rooms_Import_Template.xlsx");
    toast.info(t("b3.shared.import.templateDownloaded"), t("b3.rooms.import.templateDesc"));
  };

  // Process raw rows into typed rows
  const processRawData = (data: any[]) => {
    const rows: ParsedRoomRow[] = data.map((item, index) => {
      const name = String(item["Room Name"] || item["Name"] || item["room_name"] || item["name"] || "").trim();
      const location = String(item["Location"] || item["location"] || item["Floor"] || item["floor"] || "").trim();
      const capRaw = Number(item["Capacity"] || item["capacity"] || item["Seats"] || item["seats"] || 10);
      const capacity = isNaN(capRaw) || capRaw < 1 ? 10 : capRaw;

      let rawStatus = String(item["Status"] || item["status"] || "ACTIVE").toUpperCase().trim();
      let status: RoomStatus = "ACTIVE";
      if (rawStatus.includes("MAINT") || rawStatus === "UNDER_MAINTENANCE") {
        status = "UNDER_MAINTENANCE";
      } else if (rawStatus === "INACTIVE" || rawStatus.includes("DISABLE")) {
        status = "INACTIVE";
      }

      const isValid = Boolean(name && location && capacity > 0);
      let error = "";
      if (!name) error = t("b3.rooms.import.missingName");
      else if (!location) error = t("b3.rooms.import.missingLocation");

      return {
        name,
        location,
        capacity,
        status,
        isValid,
        error,
      };
    });

    setParsedRows(rows.filter((r) => r.name || r.location));
  };

  // Handle Excel File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsName = wb.SheetNames[0];
        const ws = wb.Sheets[wsName];
        const data = XLSX.utils.sheet_to_json(ws);

        if (!data || data.length === 0) {
          toast.warning(t("b3.shared.import.emptyFile"), t("b3.shared.import.emptyFileDesc"));
          return;
        }

        processRawData(data);
        toast.success(t("b3.shared.import.fileParsed"), t("b3.shared.import.foundRecords", { count: data.length }));
      } catch (err) {
        toast.error(t("b3.shared.import.parseError"), t("b3.shared.import.parseErrorDesc"));
      }
    };

    reader.readAsBinaryString(file);
  };

  // Handle Google Sheet CSV Link
  const handleFetchGoogleSheet = async () => {
    if (!googleSheetUrl.trim()) {
      toast.warning(t("b3.shared.import.missingUrl"), t("b3.shared.import.missingUrlDesc"));
      return;
    }

    try {
      let fetchUrl = googleSheetUrl.trim();
      if (fetchUrl.includes("/edit")) {
        fetchUrl = fetchUrl.replace(/\/edit.*$/, "/export?format=csv");
      } else if (!fetchUrl.includes("format=csv")) {
        fetchUrl += (fetchUrl.includes("?") ? "&" : "?") + "format=csv";
      }

      toast.info(t("b3.shared.import.fetchingSheet"), t("b3.shared.import.downloadingCsv"));
      const response = await fetch(fetchUrl);
      if (!response.ok) {
        throw new Error(t("b3.shared.import.sheetAccessError"));
      }

      const csvText = await response.text();
      const wb = XLSX.read(csvText, { type: "string" });
      const wsName = wb.SheetNames[0];
      const data = XLSX.utils.sheet_to_json(wb.Sheets[wsName]);

      if (!data || data.length === 0) {
        toast.warning(t("b3.shared.import.emptySheet"), t("b3.shared.import.emptySheetDesc"));
        return;
      }

      setFileName(t("b3.shared.import.googleSheetsDoc"));
      processRawData(data);
      toast.success(t("b3.shared.import.sheetLoaded"), t("b3.shared.import.parsedRows", { count: data.length }));
    } catch (err: any) {
      toast.error(t("b3.shared.import.importFailed"), err.message || t("b3.shared.import.sheetReadError"));
    }
  };

  // Perform Batch Create
  const handleConfirmImport = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      toast.warning(t("b3.shared.import.noValidRows"), t("b3.shared.import.allRowsErrors"));
      return;
    }

    setImporting(true);
    let successCount = 0;
    let failCount = 0;

    for (const row of validRows) {
      try {
        await api.rooms.create({
          name: row.name,
          location: row.location,
          capacity: row.capacity,
          status: row.status,
        });
        successCount++;
      } catch {
        failCount++;
      }
    }

    setImporting(false);

    if (successCount > 0) {
      toast.success(
        t("b3.shared.import.importCompleted"),
        failCount > 0
          ? t("b3.rooms.import.successWithFail", { success: successCount, fail: failCount })
          : t("b3.rooms.import.successOnly", { success: successCount })
      );
      handleClose();
      onSuccess();
    } else {
      toast.error(t("b3.shared.import.importFailed"), t("b3.rooms.import.createFailed"));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t("b3.rooms.import.title")}
      description={t("b3.rooms.import.description")}
      maxWidth="xl"
    >
      <div className="space-y-4">
        {/* Source Tabs & Template Download */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => {
                setImportTab("file");
                handleReset();
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                importTab === "file"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <RiFileExcel2Line className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("b3.shared.import.excelTab")}</span>
            </button>

            <button
              onClick={() => {
                setImportTab("sheet");
                handleReset();
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                importTab === "sheet"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("b3.shared.import.sheetTab")}</span>
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
            leftIcon={<Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
            className="text-xs h-8 text-slate-700 border-slate-200 hover:bg-slate-50"
          >
            {t("b3.shared.import.downloadSample")}
          </Button>
        </div>

        {/* Tab 1: File Upload */}
        {importTab === "file" && (
          <div className="space-y-3">
            <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-emerald-400 bg-slate-50/60 hover:bg-emerald-50/20 transition-all cursor-pointer group text-center">
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-emerald-600 shadow-xs group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-800 mt-2.5">
                {t("b3.shared.import.dropPrompt")}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {t("b3.shared.import.supportedFormats")}
              </p>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {fileName && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-800 font-medium">
                <span className="flex items-center gap-2 truncate">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                  {fileName}
                </span>
                <button
                  onClick={handleReset}
                  className="p-1 hover:bg-emerald-200/50 rounded-lg text-emerald-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Google Sheets URL */}
        {importTab === "sheet" && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <span className="font-bold">{t("b3.shared.import.instructionsLabel")}</span>{" "}
              {t("b3.shared.import.sheetInstructions")}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  placeholder="https://docs.google.com/spreadsheets/d/.../edit?usp=sharing"
                  value={googleSheetUrl}
                  onChange={(e) => setGoogleSheetUrl(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-xs"
                />
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={handleFetchGoogleSheet}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 px-3.5"
              >
                {t("b3.shared.import.fetchSheet")}
              </Button>
            </div>
          </div>
        )}

        {/* Parsed Data Preview Table */}
        {parsedRows.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">
                {t("b3.shared.import.previewData", { count: parsedRows.length })}
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {t("b3.shared.import.validErrorSummary", {
                  valid: parsedRows.filter((r) => r.isValid).length,
                  errors: parsedRows.filter((r) => !r.isValid).length,
                })}
              </span>
            </div>

            <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase sticky top-0">
                  <tr>
                    <th className="p-2.5 pl-3">{t("common.status")}</th>
                    <th className="p-2.5">{t("b3.rooms.roomName")}</th>
                    <th className="p-2.5">{t("b3.rooms.location")}</th>
                    <th className="p-2.5">{t("b3.rooms.capacity")}</th>
                    <th className="p-2.5 pr-3">{t("b3.rooms.operational")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsedRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={row.isValid ? "hover:bg-slate-50" : "bg-rose-50/50"}
                    >
                      <td className="p-2.5 pl-3">
                        {row.isValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <div className="flex items-center gap-1 text-rose-600" title={row.error}>
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-[10px] font-semibold">{row.error}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 font-bold text-slate-800">{row.name || "—"}</td>
                      <td className="p-2.5 text-slate-600">{row.location || "—"}</td>
                      <td className="p-2.5 font-mono">{row.capacity} {t("b3.rooms.seatsLower")}</td>
                      <td className="p-2.5 pr-3">
                        <Badge
                          variant={row.status === "ACTIVE" ? "available" : "maintenance"}
                          size="sm"
                        >
                          {row.status === "ACTIVE"
                            ? t("status.ACTIVE")
                            : row.status === "UNDER_MAINTENANCE"
                            ? t("status.UNDER_MAINTENANCE")
                            : t("common.inactive")}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={handleClose}
            className="text-xs"
          >
            {t("common.cancel")}
          </Button>

          <Button
            variant="primary"
            size="sm"
            disabled={parsedRows.filter((r) => r.isValid).length === 0 || importing}
            isLoading={importing}
            onClick={handleConfirmImport}
            leftIcon={<Upload className="w-3.5 h-3.5 shrink-0" />}
          >
            {t("b3.rooms.import.importBtn", { count: parsedRows.filter((r) => r.isValid).length })}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
