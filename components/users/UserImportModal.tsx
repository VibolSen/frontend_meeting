"use client";

import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { api, User, Department, UserRole, UserStatus } from "@/lib/api";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";
import {
  Upload,
  ClipboardPaste,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  Loader2,
  FileText,
  RotateCcw,
} from "lucide-react";

interface ParsedImportRow {
  rowNum: number;
  name: string;
  email: string;
  role: UserRole;
  departmentName?: string;
  departmentId?: number;
  password?: string;
  status?: UserStatus;
  avatarUrl?: string;
  isValid: boolean;
  errors: string[];
}

interface UserImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  existingUsers: User[];
  onSuccess: () => void;
}

export function UserImportModal({
  isOpen,
  onClose,
  departments,
  existingUsers,
  onSuccess,
}: UserImportModalProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<"file" | "paste">("file");
  const [pasteContent, setPasteContent] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [parsedRows, setParsedRows] = useState<ParsedImportRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<{ current: number; total: number } | null>(null);

  // Generate strong random password
  const generateTempPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    let pwd = "";
    for (let i = 0; i < 10; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `Mms@${pwd}`;
  };

  // Download sample CSV template
  const handleDownloadTemplate = () => {
    const headers = "Name,Email,Role,Department,Password,Status,AvatarUrl\n";
    const sampleRows = [
      "John Doe,john.doe@company.com,EMPLOYEE,Information Technology,Pass12345!,ACTIVE,",
      "Alice Smith,alice.smith@company.com,ORGANIZER,Human Resources,Pass12345!,ACTIVE,",
      "Robert Brown,robert.brown@company.com,ADMIN,Finance & Operations,Pass12345!,ACTIVE,",
    ].join("\n");

    const blob = new Blob([headers + sampleRows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "user_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Process rows matrix (from CSV or XLSX)
  const processRawData = (rows: any[][]) => {
    if (rows.length < 2) {
      toast.error(t("b3.shared.import.emptyOrHeaderOnly"));
      return;
    }

    const header = rows[0].map((h: any) => String(h || "").trim().toLowerCase());

    const nameIdx = header.findIndex((h) => h === "name" || h === "full name" || h === "fullname" || h === "username");
    const emailIdx = header.findIndex((h) => h === "email" || h === "e-mail" || h === "email address");
    const roleIdx = header.findIndex((h) => h === "role" || h === "user role" || h === "access");
    const deptIdx = header.findIndex((h) => h === "department" || h === "dept" || h === "department name");
    const passIdx = header.findIndex((h) => h === "password" || h === "pass");
    const statusIdx = header.findIndex((h) => h === "status" || h === "account status" || h === "user status");
    const avatarIdx = header.findIndex((h) => h === "avatar" || h === "avatarurl" || h === "avatar url" || h === "image");

    if (nameIdx === -1 || emailIdx === -1) {
      toast.error(t("b3.users.import.missingRequiredCols"));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const seenEmails = new Set<string>();
    const results: ParsedImportRow[] = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.every((c) => c === undefined || c === null || String(c).trim() === "")) {
        continue; // Skip empty row
      }

      const name = String(row[nameIdx] || "").trim();
      const rawEmail = String(row[emailIdx] || "").trim().toLowerCase();
      const rawRole = (roleIdx !== -1 ? String(row[roleIdx] || "") : "").trim().toUpperCase();
      const rawDept = deptIdx !== -1 ? String(row[deptIdx] || "").trim() : "";
      const rawPass = passIdx !== -1 ? String(row[passIdx] || "").trim() : "";
      const rawStatus = (statusIdx !== -1 ? String(row[statusIdx] || "") : "").trim().toUpperCase();
      const rawAvatar = avatarIdx !== -1 ? String(row[avatarIdx] || "").trim() : "";

      const errors: string[] = [];

      if (!name) errors.push(t("b3.users.import.errMissingName"));
      if (!rawEmail) {
        errors.push(t("b3.users.import.errMissingEmail"));
      } else if (!emailRegex.test(rawEmail)) {
        errors.push(t("b3.users.import.errInvalidEmail"));
      } else if (seenEmails.has(rawEmail)) {
        errors.push(t("b3.users.import.errDupFile"));
      } else if (existingUsers.some((u) => u.email.toLowerCase() === rawEmail)) {
        errors.push(t("b3.users.import.errDupSystem"));
      }

      let role: UserRole = "EMPLOYEE";
      if (rawRole === "ADMIN" || rawRole === "ORGANIZER" || rawRole === "SUPPORT_STAFF" || rawRole === "EMPLOYEE") {
        role = rawRole as UserRole;
      } else if (rawRole !== "") {
        errors.push(t("b3.users.import.errInvalidRole", { value: rawRole }));
      }

      let status: UserStatus = "ACTIVE";
      if (rawStatus === "ACTIVE" || rawStatus === "SUSPENDED") {
        status = rawStatus as UserStatus;
      } else if (rawStatus !== "") {
        errors.push(t("b3.users.import.errInvalidStatus", { value: rawStatus }));
      }

      let matchedDeptId: number | undefined;
      if (rawDept) {
        const found = departments.find(
          (d) => d.name.toLowerCase() === rawDept.toLowerCase()
        );
        if (found) {
          matchedDeptId = found.departmentId;
        } else {
          errors.push(t("b3.users.import.errDeptNotFound", { dept: rawDept }));
        }
      }

      if (rawEmail && !seenEmails.has(rawEmail)) {
        seenEmails.add(rawEmail);
      }

      results.push({
        rowNum: i + 1,
        name,
        email: rawEmail,
        role,
        departmentName: rawDept || "Unassigned",
        departmentId: matchedDeptId,
        password: rawPass || generateTempPassword(),
        status,
        avatarUrl: rawAvatar || undefined,
        isValid: errors.length === 0,
        errors,
      });
    }

    if (results.length === 0) {
      toast.error(t("b3.shared.import.noValidDataRows"));
      return;
    }

    setParsedRows(results);
    const validCount = results.filter((r) => r.isValid).length;
    toast.success(t("b3.shared.import.processedRows", { total: results.length, valid: validCount }));
  };

  // Handle File Upload (.xlsx, .xls, .csv)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const data: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      processRawData(data);
    } catch {
      toast.error(t("b3.shared.import.parseFailedLong"));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Handle Drag & Drop
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const data: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      processRawData(data);
    } catch {
      toast.error(t("b3.shared.import.dropParseFailed"));
    }
  };

  // Handle Paste from Google Sheets or Excel
  const handleParsePaste = () => {
    if (!pasteContent.trim()) {
      toast.error(t("b3.shared.import.pasteFirst"));
      return;
    }

    const lines = pasteContent
      .trim()
      .split(/\r?\n/)
      .map((line) => {
        // Detect tab-separated (standard Google Sheets / Excel copy) or comma-separated
        return line.includes("\t") ? line.split("\t") : line.split(",");
      });

    processRawData(lines);
  };

  // Reset form
  const handleReset = () => {
    setParsedRows([]);
    setPasteContent("");
    setImportProgress(null);
  };

  // Execute Batch Import
  const handleExecuteImport = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      toast.error(t("b3.shared.import.noValidRowsToImport"));
      return;
    }

    setImporting(true);
    setImportProgress({ current: 0, total: validRows.length });

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < validRows.length; i++) {
      const item = validRows[i];
      try {
        await api.users.create({
          name: item.name,
          email: item.email,
          role: item.role,
          departmentId: item.departmentId,
          password: item.password,
          status: item.status,
          avatarUrl: item.avatarUrl,
        });
        successCount++;
      } catch {
        failCount++;
      }
      setImportProgress({ current: i + 1, total: validRows.length });
    }

    setImporting(false);

    if (successCount > 0) {
      toast.success(t("b3.users.import.successCount", { count: successCount }));
      onSuccess();
      onClose();
      handleReset();
    } else {
      toast.error(t("b3.shared.import.allFailed", { count: failCount }));
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !importing && onClose()}
      title={t("b3.users.import.title")}
    >
      <div className="space-y-4">
        {/* Template Download Banner */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-slate-600">
              {t("b3.shared.import.templateBanner")}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
            leftIcon={<Download className="w-3.5 h-3.5 text-indigo-600" />}
            className="text-xs h-7.5 px-2.5 shrink-0"
          >
            {t("b3.shared.import.templateBtn")}
          </Button>
        </div>

        {/* Tab Controls (Only when no parsed rows yet) */}
        {parsedRows.length === 0 && (
          <div>
            <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold mb-3">
              <button
                type="button"
                onClick={() => setActiveTab("file")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeTab === "file"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                {t("b3.shared.import.uploadFileTab")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("paste")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeTab === "paste"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                {t("b3.shared.import.pasteTab")}
              </button>
            </div>

            {/* Tab 1: File Upload */}
            {activeTab === "file" && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                  dragActive
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv, .xlsx, .xls, .tsv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="excel-file-upload"
                />
                <label
                  htmlFor="excel-file-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-1">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    {t("b3.shared.import.dropPrompt")}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {t("b3.users.import.supportedFormats")}
                  </p>
                </label>
              </div>
            )}

            {/* Tab 2: Direct Paste */}
            {activeTab === "paste" && (
              <div className="space-y-2">
                <textarea
                  rows={6}
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder={`Name\tEmail\tRole\tDepartment\nJohn Doe\tjohn@example.com\tEMPLOYEE\tInformation Technology\nAlice Wong\talice@example.com\tORGANIZER\tHuman Resources`}
                  className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white resize-y"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{t("b3.users.import.pasteHint")}</span>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleParsePaste}
                    className="h-7 text-xs"
                  >
                    {t("b3.users.import.parseDataBtn")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Validation & Live Preview Table */}
        {parsedRows.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-800">{t("b3.users.import.previewValidation")}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {t("b3.users.import.validCount", { count: validCount })}
                </span>
                {invalidCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    {t("b3.users.import.invalidCount", { count: invalidCount })}
                  </span>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                leftIcon={<RotateCcw className="w-3 h-3" />}
                className="h-7 text-xs px-2"
                disabled={importing}
              >
                {t("b3.users.import.chooseAnother")}
              </Button>
            </div>

            <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl text-xs">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
                  <tr>
                    <th className="py-2 px-2.5">{t("common.status")}</th>
                    <th className="py-2 px-2.5">{t("b3.shared.name")}</th>
                    <th className="py-2 px-2.5">{t("b3.users.email")}</th>
                    <th className="py-2 px-2.5">{t("b3.staff.role")}</th>
                    <th className="py-2 px-2.5">{t("b3.depts.department")}</th>
                    <th className="py-2 px-2.5">{t("b3.users.import.issuesCol")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {parsedRows.map((r, idx) => (
                    <tr
                      key={idx}
                      className={r.isValid ? "hover:bg-slate-50/70" : "bg-rose-50/30"}
                    >
                      <td className="py-2 px-2.5">
                        {r.isValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                        )}
                      </td>
                      <td className="py-2 px-2.5 text-slate-900 font-semibold">{r.name || "—"}</td>
                      <td className="py-2 px-2.5 text-slate-600 font-mono text-[11px]">
                        {r.email || "—"}
                      </td>
                      <td className="py-2 px-2.5">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {t(`role.${r.role}`, r.role)}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-slate-600">{r.departmentName || "—"}</td>
                      <td className="py-2 px-2.5">
                        {r.errors.length > 0 ? (
                          <span className="text-rose-600 text-[11px] leading-tight block">
                            {r.errors.join("; ")}
                          </span>
                        ) : (
                          <span className="text-emerald-600 text-[11px]">{t("b3.shared.import.ready")}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Progress indicator during import */}
            {importProgress && (
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                    {t("b3.users.import.importingProgress")}
                  </span>
                  <span>
                    {importProgress.current} / {importProgress.total}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-200"
                    style={{
                      width: `${(importProgress.current / importProgress.total) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={importing}
          >
            {t("common.cancel")}
          </Button>

          {parsedRows.length > 0 && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleExecuteImport}
              isLoading={importing}
              disabled={validCount === 0}
              leftIcon={<Upload className="w-3.5 h-3.5" />}
            >
              {t("b3.users.import.importBtn", { count: validCount })}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
