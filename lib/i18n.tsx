"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api, getStoredToken } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { CORE_TRANSLATIONS } from "@/lib/i18n/core";
import { BATCH1_TRANSLATIONS } from "@/lib/i18n/batch1";
import { BATCH2_TRANSLATIONS } from "@/lib/i18n/batch2";
import { BATCH3_TRANSLATIONS } from "@/lib/i18n/batch3";

export type AppLanguage = "en" | "km";
export type TranslationVars = Record<string, string | number>;

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    ...CORE_TRANSLATIONS.en,
    ...BATCH1_TRANSLATIONS.en,
    ...BATCH2_TRANSLATIONS.en,
    ...BATCH3_TRANSLATIONS.en,
  },
  km: {
    ...CORE_TRANSLATIONS.km,
    ...BATCH1_TRANSLATIONS.km,
    ...BATCH2_TRANSLATIONS.km,
    ...BATCH3_TRANSLATIONS.km,
  },
};

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  t: (
    key: string,
    fallbackOrVars?: string | TranslationVars,
    vars?: TranslationVars
  ) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key, fallbackOrVars, vars) => {
    const fallback = typeof fallbackOrVars === "string" ? fallbackOrVars : key;
    const params = typeof fallbackOrVars === "object" ? fallbackOrVars : vars;
    return interpolate(fallback, params);
  },
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [lang, setLangState] = useState<AppLanguage>("en");

  // Load persisted language from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mms-lang");
      if (saved === "km" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore SSR / privacy restrictions
    }
  }, []);

  // Sync user's backend preferredLanguage on login if not explicitly overridden
  useEffect(() => {
    if (!user?.preferredLanguage) return;
    if (user.preferredLanguage !== "en" && user.preferredLanguage !== "km") return;
    try {
      const saved = localStorage.getItem("mms-lang");
      if (!saved) {
        setLangState(user.preferredLanguage);
        localStorage.setItem("mms-lang", user.preferredLanguage);
        document.documentElement.lang = user.preferredLanguage;
      }
    } catch {
      // ignore
    }
  }, [user?.preferredLanguage]);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem("mms-lang", next);
      document.documentElement.lang = next;
    } catch {
      // ignore
    }
    if (getStoredToken()) {
      api.auth.updateLanguage(next).catch(() => {});
    }
  }, []);

  const t = useCallback(
    (
      key: string,
      fallbackOrVars?: string | TranslationVars,
      vars?: TranslationVars
    ) => {
      const fallback = typeof fallbackOrVars === "string" ? fallbackOrVars : undefined;
      const params = typeof fallbackOrVars === "object" ? fallbackOrVars : vars;
      const raw = TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || fallback || key;
      return interpolate(raw, params);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
