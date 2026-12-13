"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useTour } from "./TourContext";
import { useLanguage } from "@/lib/i18n";
import {
  BookOpen,
  Search,
  Sparkles,
  X,
  ShieldCheck,
  Calendar,
  UserCheck,
  Boxes,
  BellRing,
  HelpCircle,
  ChevronDown,
  Layers,
  Send,
  Zap,
} from "lucide-react";

export function UserGuidelinesModal() {
  const { isGuidelinesOpen, closeGuidelines, startTour, guidelinesTab } = useTour();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<string>("handbooks");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (guidelinesTab) {
      setActiveTab(guidelinesTab);
    }
  }, [guidelinesTab]);

  // Handle Escape key to close
  useEffect(() => {
    if (!isGuidelinesOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeGuidelines();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isGuidelinesOpen, closeGuidelines]);

  // Knowledge items
  const handbooks = useMemo(
    () => [
      {
        id: "admin",
        role: t("role.ADMIN"),
        badge: t("b3.guide.hb.admin.badge"),
        icon: ShieldCheck,
        color: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800",
        summary: t("b3.guide.hb.admin.summary"),
        keyPoints: [
          t("b3.guide.hb.admin.p1"),
          t("b3.guide.hb.admin.p2"),
          t("b3.guide.hb.admin.p3"),
          t("b3.guide.hb.admin.p4"),
        ],
      },
      {
        id: "organizer",
        role: t("b3.guide.hb.organizer.role"),
        badge: t("b3.guide.hb.organizer.badge"),
        icon: Calendar,
        color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
        summary: t("b3.guide.hb.organizer.summary"),
        keyPoints: [
          t("b3.guide.hb.organizer.p1"),
          t("b3.guide.hb.organizer.p2"),
          t("b3.guide.hb.organizer.p3"),
          t("b3.guide.hb.organizer.p4"),
        ],
      },
      {
        id: "employee",
        role: t("b3.guide.hb.employee.role"),
        badge: t("b3.guide.hb.employee.badge"),
        icon: UserCheck,
        color: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800",
        summary: t("b3.guide.hb.employee.summary"),
        keyPoints: [
          t("b3.guide.hb.employee.p1"),
          t("b3.guide.hb.employee.p2"),
          t("b3.guide.hb.employee.p3"),
          t("b3.guide.hb.employee.p4"),
        ],
      },
    ],
    [t]
  );

  const systemRules = useMemo(
    () => [
      {
        title: t("b3.guide.rule.1.title"),
        icon: Zap,
        description: t("b3.guide.rule.1.desc"),
      },
      {
        title: t("b3.guide.rule.2.title"),
        icon: ShieldCheck,
        description: t("b3.guide.rule.2.desc"),
      },
      {
        title: t("b3.guide.rule.3.title"),
        icon: Boxes,
        description: t("b3.guide.rule.3.desc"),
      },
      {
        title: t("b3.guide.rule.4.title"),
        icon: Send,
        description: t("b3.guide.rule.4.desc"),
      },
    ],
    [t]
  );

  const faqs = useMemo(
    () => [
      {
        q: t("b3.guide.faq.1.q"),
        a: t("b3.guide.faq.1.a"),
      },
      {
        q: t("b3.guide.faq.2.q"),
        a: t("b3.guide.faq.2.a"),
      },
      {
        q: t("b3.guide.faq.3.q"),
        a: t("b3.guide.faq.3.a"),
      },
      {
        q: t("b3.guide.faq.4.q"),
        a: t("b3.guide.faq.4.a"),
      },
      {
        q: t("b3.guide.faq.5.q"),
        a: t("b3.guide.faq.5.a"),
      },
    ],
    [t]
  );

  // Filtered lists based on search
  const filteredHandbooks = useMemo(() => {
    if (!searchQuery.trim()) return handbooks;
    const q = searchQuery.toLowerCase();
    return handbooks.filter(
      (h) =>
        h.role.toLowerCase().includes(q) ||
        h.summary.toLowerCase().includes(q) ||
        h.keyPoints.some((p) => p.toLowerCase().includes(q))
    );
  }, [handbooks, searchQuery]);

  const filteredRules = useMemo(() => {
    if (!searchQuery.trim()) return systemRules;
    const q = searchQuery.toLowerCase();
    return systemRules.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [systemRules, searchQuery]);

  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return faqs;
    const q = searchQuery.toLowerCase();
    return faqs.filter(
      (f) =>
        f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    );
  }, [faqs, searchQuery]);

  if (!isGuidelinesOpen) return null;

  return (
    <div className="fixed inset-0 z-[9980] flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Top Header Bar */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {t("b3.guide.title")}
                </h2>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  v1.5.0
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("b3.guide.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                closeGuidelines();
                startTour();
              }}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("b3.guide.takeTourBtn")}</span>
            </button>

            <button
              type="button"
              onClick={closeGuidelines}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={t("b3.guide.closeManual")}
              aria-label={t("b3.guide.closeManual")}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar + Tabs Bar */}
        <div className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab("handbooks")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "handbooks"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t("b3.guide.tab.handbooks")}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("architecture")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "architecture"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{t("b3.guide.tab.systemRules")}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("faqs")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "faqs"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{t("b3.guide.tab.faqs")}</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("b3.guide.searchPlaceholder")}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: Role Handbooks */}
          {activeTab === "handbooks" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {filteredHandbooks.map((handbook) => {
                const Icon = handbook.icon;
                return (
                  <div
                    key={handbook.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center ${handbook.color}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {handbook.badge}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                        {handbook.role}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        {handbook.summary}
                      </p>

                      <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        {handbook.keyPoints.map((point, pIdx) => (
                          <div key={pIdx} className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                            <span>{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          closeGuidelines();
                          startTour(handbook.id.toUpperCase() as any);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800/80 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t("b3.guide.takeRoleTour", { role: handbook.role })}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: System Rules */}
          {activeTab === "architecture" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRules.map((rule, idx) => {
                const Icon = rule.icon;
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {rule.title}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-10.5">
                      {rule.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: FAQs */}
          {activeTab === "faqs" && (
            <div className="space-y-3">
              {filteredFaqs.map((faq, fIdx) => (
                <div
                  key={fIdx}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaqIndex(openFaqIndex === fIdx ? null : fIdx)
                    }
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-xs sm:text-sm text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span>{faq.q}</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        openFaqIndex === fIdx ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {openFaqIndex === fIdx && (
                    <div className="px-5 pb-4 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <BellRing className="w-3.5 h-3.5 text-indigo-500" />
            <span>{t("b3.guide.contactIt")} <strong>admin@meeting.com</strong></span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                closeGuidelines();
                startTour();
              }}
              className="inline-flex sm:hidden items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("b3.guide.tourShort")}</span>
            </button>
            <button
              type="button"
              onClick={closeGuidelines}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              {t("common.close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
