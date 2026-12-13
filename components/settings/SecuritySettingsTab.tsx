"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Lock,
  Smartphone,
  Laptop,
  KeyRound,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Download,
  UserPlus,
  Trash2,
  Database,
} from "lucide-react";
import { AppSettings } from "@/lib/settings";
import { api, BookingDelegateRecord, User } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

interface SecuritySettingsTabProps {
  settings: AppSettings;
  onChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  isAdmin?: boolean;
}

const TIMEOUT_OPTIONS = [
  { value: 15, label: "15 Minutes", note: "Maximum Security" },
  { value: 30, label: "30 Minutes", note: "Standard Financial/Healthcare" },
  { value: 60, label: "1 Hour", note: "Recommended Corporate" },
  { value: 120, label: "2 Hours", note: "Extended Workflow" },
  { value: 240, label: "4 Hours", note: "Full Working Half-Day" },
];

export function SecuritySettingsTab({
  settings,
  onChange,
  isAdmin = false,
}: SecuritySettingsTabProps) {
  const toast = useToast();
  const { t } = useLanguage();
  const { user } = useAuth();

  const timeoutOptions = [
    { value: 15, label: t("settings.sec.to15") },
    { value: 30, label: t("settings.sec.to30") },
    { value: 60, label: t("settings.sec.to60") },
    { value: 120, label: t("settings.sec.to120") },
    { value: 240, label: t("settings.sec.to240") },
  ];
  const effectiveIsAdmin = isAdmin || user?.role === "ADMIN";
  const [deviceInfo, setDeviceInfo] = useState({
    browser: "Web Browser",
    os: "Workstation",
    ip: "Internal Intranet (127.0.0.1)",
  });
  const [isRevoking, setIsRevoking] = useState(false);

  // 2FA TOTP state
  const [twoFaEnabled, setTwoFaEnabled] = useState(Boolean(user?.twoFactorEnabled));
  const [twoFaSecret, setTwoFaSecret] = useState<string | null>(null);
  const [twoFaCode, setTwoFaCode] = useState("");

  // SSO Admin config state
  const [ssoGoogle, setSsoGoogle] = useState(false);
  const [ssoMs, setSsoMs] = useState(false);
  const [ssoAd, setSsoAd] = useState(false);
  const [ssoDomain, setSsoDomain] = useState("corp.meetinghub.internal");

  // Delegates state
  const [delegates, setDelegates] = useState<BookingDelegateRecord[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedDelegateId, setSelectedDelegateId] = useState<string>("");
  const [delegateCanApprove, setDelegateCanApprove] = useState(false);
  const [retentionDays, setRetentionDays] = useState(365);

  useEffect(() => {
    setTwoFaEnabled(Boolean(user?.twoFactorEnabled));
    api.security.getDelegates().then((d) => setDelegates(d || [])).catch(() => {});
    api.users.getAll().then((u) => setAllUsers(u || [])).catch(() => {});
    api.security.getSsoConfig().then((cfg) => {
      setSsoGoogle(Boolean(cfg.googleEnabled));
      setSsoMs(Boolean(cfg.microsoftEnabled));
      setSsoAd(Boolean(cfg.activeDirectoryEnabled));
      if (cfg.adDomain) setSsoDomain(cfg.adDomain);
    }).catch(() => {});
  }, [user?.twoFactorEnabled]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ua = navigator.userAgent;
      let browserName = "Modern Browser";
      if (ua.includes("Chrome") && !ua.includes("Edg")) browserName = "Google Chrome";
      else if (ua.includes("Edg")) browserName = "Microsoft Edge";
      else if (ua.includes("Firefox")) browserName = "Mozilla Firefox";
      else if (ua.includes("Safari") && !ua.includes("Chrome")) browserName = "Apple Safari";

      let osName = "Workstation";
      if (ua.includes("Windows")) osName = "Windows NT Workstation";
      else if (ua.includes("Macintosh")) osName = "macOS Workstation";
      else if (ua.includes("Linux")) osName = "Linux Desktop";

      setDeviceInfo({
        browser: browserName,
        os: osName,
        ip: "Internal Secured Network",
      });
    }
  }, []);

  const handleRevokeOtherSessions = async () => {
    setIsRevoking(true);
    try {
      await api.auth.revokeOtherSessions();
      toast.success(
        "Sessions Revoked",
        "All other active web and mobile device sessions have been invalidated. Your current session remains active."
      );
    } catch (err: any) {
      toast.error(
        "Revocation Failed",
        err?.message || "Could not revoke other active sessions."
      );
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div>
        <h3 className="text-sm font-bold text-slate-900 tracking-tight">
          {t("settings.sec.title")}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {t("settings.sec.desc")}
        </p>
      </div>

      {/* Session Inactivity Timeout */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <Lock className="w-4 h-4 text-indigo-600" />
          <label htmlFor="settings-session-timeout" className="text-xs font-bold">
            {t("settings.sec.timeoutTitle")}
          </label>
        </div>
        <p className="text-[11px] text-slate-500">
          {t("settings.sec.timeoutDesc")}
        </p>

        <select
          id="settings-session-timeout"
          value={settings.sessionTimeoutMinutes}
          onChange={(e) =>
            onChange("sessionTimeoutMinutes", Number(e.target.value))
          }
          className="w-full max-w-md px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all cursor-pointer font-medium"
        >
          {timeoutOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Two-Factor Authentication (2FA) */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50/70 text-indigo-600 shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-900">
                  {t("settings.sec.twoFaTitle")}
                </h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${twoFaEnabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                  {twoFaEnabled ? t("common.enabled") : t("settings.sec.notEnabled")}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xl">
                {t("settings.sec.twoFaDesc")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!twoFaEnabled ? (
              <button
                type="button"
                onClick={() => api.security.setup2Fa().then((res) => setTwoFaSecret(res.secret)).catch(() => toast.error("Failed"))}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                {t("settings.sec.setupAuthApp")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => api.security.disable2Fa().then(() => { setTwoFaEnabled(false); setTwoFaSecret(null); toast.info("2FA Disabled"); })}
                className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
              >
                {t("settings.sec.disable2Fa")}
              </button>
            )}
          </div>
        </div>

        {twoFaSecret && !twoFaEnabled && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
            <p className="font-bold text-slate-800">{t("settings.sec.enterSecretPrompt")}</p>
            <code className="block px-3 py-2 rounded-lg bg-white border border-slate-200 font-mono text-indigo-700 font-bold tracking-wider">
              {twoFaSecret}
            </code>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={twoFaCode}
                onChange={(e) => setTwoFaCode(e.target.value)}
                placeholder={t("settings.sec.codePlaceholder")}
                className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  api.security.verify2Fa(twoFaCode)
                    .then(() => { setTwoFaEnabled(true); setTwoFaCode(""); toast.success("2FA Verified & Enabled"); })
                    .catch((e) => toast.error("Invalid Code", e instanceof Error ? e.message : "Enter 6 digits"))
                }
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                {t("settings.sec.verifyActivate")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enterprise SSO Configuration (Admin) */}
      {effectiveIsAdmin && (
        <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-slate-900">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold">{t("settings.sec.ssoTitle")}</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <label className="p-3 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
              <span className="font-semibold">Google Workspace OAuth</span>
              <input type="checkbox" checked={ssoGoogle} onChange={(e) => setSsoGoogle(e.target.checked)} />
            </label>
            <label className="p-3 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
              <span className="font-semibold">Microsoft Entra ID</span>
              <input type="checkbox" checked={ssoMs} onChange={(e) => setSsoMs(e.target.checked)} />
            </label>
            <label className="p-3 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
              <span className="font-semibold">Active Directory / LDAP</span>
              <input type="checkbox" checked={ssoAd} onChange={(e) => setSsoAd(e.target.checked)} />
            </label>
            <input
              type="text"
              value={ssoDomain}
              onChange={(e) => setSsoDomain(e.target.value)}
              placeholder={t("settings.sec.adDomainPlaceholder")}
              className="h-10 rounded-xl border border-slate-200 px-3 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              api.security.updateSsoConfig({
                googleEnabled: ssoGoogle,
                microsoftEnabled: ssoMs,
                activeDirectoryEnabled: ssoAd,
                adDomain: ssoDomain,
              }).then(() => toast.success("SSO Configuration Saved"))
            }
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            {t("settings.sec.saveSso")}
          </button>
        </div>
      )}

      {/* Delegated Booking & Approval Access */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <UserPlus className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold">{t("settings.sec.delegateTitle")}</h4>
        </div>
        <p className="text-[11px] text-slate-500">{t("settings.sec.delegateDesc")}</p>
        <div className="flex flex-wrap gap-2 items-center text-xs">
          <select
            value={selectedDelegateId}
            onChange={(e) => setSelectedDelegateId(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 px-3 text-xs min-w-[200px]"
          >
            <option value="">{t("settings.sec.selectDelegate")}</option>
            {allUsers.filter((u) => u.userId !== user?.userId).map((u) => (
              <option key={u.userId} value={u.userId}>{u.name} ({u.email})</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={delegateCanApprove} onChange={(e) => setDelegateCanApprove(e.target.checked)} />
            <span>{t("settings.sec.allowApprovals")}</span>
          </label>
          <button
            type="button"
            onClick={() => {
              if (!selectedDelegateId) return;
              api.security.addDelegate(Number(selectedDelegateId), true, delegateCanApprove)
                .then((d) => { setDelegates((p) => [d, ...p]); setSelectedDelegateId(""); toast.success("Delegate Added"); })
                .catch(() => toast.error("Failed"));
            }}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
          >
            {t("settings.sec.grantAccess")}
          </button>
        </div>
        {delegates.length > 0 && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {delegates.map((d) => (
              <div key={d.delegateId} className="p-2.5 flex items-center justify-between text-xs">
                <span><strong>{d.delegateName}</strong> ({d.delegateEmail}) {d.canApprove ? t("settings.sec.bookApprove") : t("settings.sec.bookOnly")}</span>
                <button
                  type="button"
                  onClick={() => api.security.removeDelegate(d.delegateId).then(() => setDelegates((p) => p.filter((x) => x.delegateId !== d.delegateId)))}
                  className="text-rose-600 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> {t("settings.sec.revoke")}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Data Retention & GDPR Compliance */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900">
          <Database className="w-4 h-4 text-emerald-600" />
          <h4 className="text-xs font-bold">{t("settings.sec.gdprTitle")}</h4>
        </div>
        <div className="flex flex-wrap gap-2 items-center text-xs">
          <button
            type="button"
            onClick={async () => {
              try {
                const payload = await api.privacy.exportGdpr();
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `gdpr_export_user_${user?.userId || "me"}.json`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success("GDPR Data Exported");
              } catch {
                toast.error("Export Failed");
              }
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t("settings.sec.downloadGdpr")}</span>
          </button>

          {effectiveIsAdmin && (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={30}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-20 h-8 rounded-lg border border-slate-200 px-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  api.privacy.purgeRetention(retentionDays)
                    .then((res) => toast.success("Retention Purge Complete", `Purged ${res.purgedNotifications} notifications & ${res.purgedAuditLogs} audit logs.`))
                    .catch(() => toast.error("Purge Failed"))
                }
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
              >
                {t("settings.sec.purgeOlderThan", { days: retentionDays })}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Active Session Audit Card */}
      <div className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900">
            <Laptop className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold">{t("settings.sec.activeDeviceTitle")}</h4>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t("settings.sec.authenticated")}</span>
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                {t("settings.sec.browserOnOs", { browser: deviceInfo.browser, os: deviceInfo.os })}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700">
                {t("settings.sec.currentSession")}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {t("settings.sec.sessionMeta", { ip: deviceInfo.ip })}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRevokeOtherSessions}
            disabled={isRevoking}
            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white hover:border-slate-300 text-xs font-medium text-slate-700 transition-all flex items-center gap-1.5 shadow-2xs self-start sm:self-center cursor-pointer disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-500" />
            <span>{isRevoking ? t("settings.sec.revoking") : t("settings.sec.revokeOthers")}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <KeyRound className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{t("settings.sec.hmacNote")}</span>
        </div>
      </div>
    </div>
  );
}
