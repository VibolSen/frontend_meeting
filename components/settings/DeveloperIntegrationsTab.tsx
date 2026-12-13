"use client";

import React, { useState, useEffect, useCallback } from "react";
import { KeyRound, Webhook, Plus, Trash2, Send, Copy, Check } from "lucide-react";
import { api, ApiKeyItem, WebhookEndpoint } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";

export function DeveloperIntegrationsTab() {
  const toast = useToast();
  const { t } = useLanguage();
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [newKeyName, setNewKeyName] = useState("External HR Sync");
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const [whName, setWhName] = useState("Room Sensor / Slack Bridge");
  const [whUrl, setWhUrl] = useState("https://hooks.enterprise.internal/mms");
  const [whEvents, setWhEvents] = useState("meeting.created,meeting.cancelled,visitor.checked_in");

  const loadData = useCallback(async () => {
    try {
      const [keys, hooks] = await Promise.all([
        api.developer.getApiKeys().catch(() => []),
        api.developer.getWebhooks().catch(() => []),
      ]);
      setApiKeys(keys || []);
      setWebhooks(hooks || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    try {
      const res = await api.developer.createApiKey(newKeyName.trim());
      setCreatedSecret(res.rawSecret || null);
      setNewKeyName("");
      toast.success("API Key Generated", "Copy your raw key now — it is hashed on the server.");
      loadData();
    } catch {
      toast.error("Failed", "Could not generate API key.");
    }
  };

  const handleDeleteKey = async (id: number) => {
    try {
      await api.developer.deleteApiKey(id);
      toast.success("API Key Revoked");
      loadData();
    } catch {
      toast.error("Failed");
    }
  };

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whName.trim() || !whUrl.trim()) return;
    try {
      await api.developer.createWebhook({ name: whName.trim(), targetUrl: whUrl.trim(), eventsCsv: whEvents.trim() });
      toast.success("Webhook Registered");
      loadData();
    } catch {
      toast.error("Failed", "Could not register webhook.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{t("settings.dev.title")}</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {t("settings.dev.desc")}
        </p>
      </div>

      {/* API KEYS */}
      <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <KeyRound className="w-4 h-4 text-indigo-600" />
          <span>{t("settings.dev.publicKeys")}</span>
        </div>

        <form onSubmit={handleCreateKey} className="flex gap-2">
          <input
            type="text"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder={t("settings.dev.keyLabelPlaceholder")}
            className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs"
            required
          />
          <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
            {t("settings.dev.generateKey")}
          </Button>
        </form>

        {createdSecret && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-bold text-emerald-900 block">{t("settings.dev.newSecret")}</span>
              <code className="font-mono text-emerald-800 break-all">{createdSecret}</code>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(createdSecret);
                setCopiedSecret(true);
                setTimeout(() => setCopiedSecret(false), 2000);
              }}
              leftIcon={copiedSecret ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            >
              {copiedSecret ? t("settings.dev.copied") : t("settings.dev.copy")}
            </Button>
          </div>
        )}

        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {apiKeys.length === 0 ? (
            <p className="p-4 text-xs text-slate-500 text-center">{t("settings.dev.noKeys")}</p>
          ) : (
            apiKeys.map((k) => (
              <div key={k.keyId} className="p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{k.name}</span>
                  <code className="ml-2 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">{k.keyPrefix}</code>
                  <span className="ml-2 text-slate-500">{k.scopes}</span>
                </div>
                <Button size="sm" variant="danger" onClick={() => handleDeleteKey(k.keyId)} leftIcon={<Trash2 className="w-3 h-3" />}>
                  {t("settings.dev.revoke")}
                </Button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* WEBHOOKS */}
      <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <Webhook className="w-4 h-4 text-sky-600" />
          <span>{t("settings.dev.webhooksTitle")}</span>
        </div>

        <form onSubmit={handleCreateWebhook} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
          <input type="text" value={whName} onChange={(e) => setWhName(e.target.value)} placeholder={t("settings.dev.endpointPlaceholder")} className="h-9 rounded-xl border border-slate-200 px-3 text-xs" required />
          <input type="url" value={whUrl} onChange={(e) => setWhUrl(e.target.value)} placeholder="https://..." className="h-9 rounded-xl border border-slate-200 px-3 text-xs sm:col-span-2" required />
          <Button type="submit" size="sm" variant="primary" leftIcon={<Plus className="w-3.5 h-3.5" />}>
            {t("settings.dev.addWebhook")}
          </Button>
          <input type="text" value={whEvents} onChange={(e) => setWhEvents(e.target.value)} placeholder={t("settings.dev.eventsPlaceholder")} className="h-9 rounded-xl border border-slate-200 px-3 text-xs sm:col-span-4" />
        </form>

        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {webhooks.length === 0 ? (
            <p className="p-4 text-xs text-slate-500 text-center">{t("settings.dev.noWebhooks")}</p>
          ) : (
            webhooks.map((w) => (
              <div key={w.webhookId} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{w.name}</span>
                    <Badge variant="confirmed">{w.lastStatus || t("status.ACTIVE")}</Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">{w.targetUrl} • [{w.eventsCsv}]</p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => w.webhookId && api.developer.testWebhook(w.webhookId).then(loadData)}
                    leftIcon={<Send className="w-3 h-3" />}
                  >
                    {t("settings.dev.ping")}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => w.webhookId && api.developer.deleteWebhook(w.webhookId).then(loadData)}
                    leftIcon={<Trash2 className="w-3 h-3" />}
                  >
                    {t("common.remove")}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
